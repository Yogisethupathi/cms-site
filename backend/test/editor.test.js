/**
 * Tests for the Home page + Editor page database: typed SiteTheme / Page / UserPreference storage
 * (through the sync layer AND the REST API), the template catalog, the Home overview and migration.
 */
require("dotenv").config();
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret-test-secret-test-secret-123";
process.env.AUTH_RATE_LIMIT = "1000";
process.env.AUTOSAVE_VERSION_MINUTES = "0";

const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

const app = require("../src/app");
const catalog = require("../src/data/templateCatalog.json");
const { ensureSeeded } = require("../src/services/templateCatalog");
const { migrateEditorData } = require("../src/utils/migrateEditorDb");

let server, base;
const DB = `cms_test_editor_${Date.now()}`;
const M = (n) => mongoose.model(n);

async function api(method, path, { token, body, raw } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (raw) return res;
  let json = null;
  try {
    json = await res.json();
  } catch (e) {}
  return { status: res.status, body: json };
}
const register = async (name, email) => (await api("POST", "/api/auth/register", { body: { name, email, password: "secret123" } })).body;
const sync = (token, changes) => api("POST", "/api/sync/changes", { token, body: { changes } });
const boot = async (token) => (await api("GET", "/api/sync/bootstrap", { token })).body.items;
const S = {};

test.before(async () => {
  await mongoose.connect(process.env.MONGO_URI, { dbName: DB });
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  await ensureSeeded();
  await new Promise((r) => (server = app.listen(0, r)));
  base = `http://127.0.0.1:${server.address().port}`;

  S.admin = await register("Admin", "admin@example.com"); // first user = super admin
  S.user = await register("Uma", "uma@example.com");
  S.carol = await register("Carol", "carol@example.com");
  S.dave = await register("Dave", "dave@example.com");
  S.erin = await register("Erin", "erin@example.com");
  let r = await api("POST", "/api/sites", { token: S.user.token, body: { title: "Spice Garden", clientId: "9001" } });
  S.site = r.body.site;
});

test.after(async () => {
  await mongoose.connection.dropDatabase().catch(() => {});
  await mongoose.disconnect();
  server.close();
});

// ------------------------------------------------------------------ typed theme
test("theme: editor settings are stored as typed fields in ONE document per site and round-trip exactly", async () => {
  const t = S.user.token;
  const header = { theme: "warm-cafe", layout: "standard", showCta: true, ctaText: "Order", isSticky: true };
  const hero = { theme: "sunset", height: "medium", overlayOpacity: 60, showBadge: true };
  const items = {
    sites_clone_theme_font_9001: "lora",
    sites_clone_title_size_9001: "64",
    sites_clone_font_weight_9001: "500",
    sites_clone_font_style_9001: "italic",
    sites_clone_body_size_9001: "text-lg",
    sites_clone_text_color_9001: "#2e190e",
    sites_clone_site_bg_9001: "linear-gradient(135deg,#fff,#eee)",
    sites_clone_show_hero_9001: "false",
    sites_clone_show_header_9001: "true",
    sites_clone_header_data_9001: JSON.stringify(header),
    sites_clone_hero_data_9001: JSON.stringify(hero),
    sites_clone_hero_title_pos_9001: JSON.stringify({ x: 5, y: 9 }),
    sites_clone_hero_spotlight_pos_9001: JSON.stringify({ x: 1, y: 2 }),
    sites_clone_cart_bg_9001: "#ffffff",
    sites_clone_cart_text_9001: "#0f172a",
    sites_clone_toast_bg_9001: "#0f172a",
    sites_clone_toast_text_9001: "#ffffff",
    sites_clone_mode_9001: "single",
    sites_clone_logo_9001: "https://cdn.example.com/logo.png",
    sites_clone_active_template_9001: "cafe",
  };
  let r = await sync(t, Object.entries(items).map(([key, value]) => ({ op: "set", key, value })));
  assert.equal(r.body.errors.length, 0, JSON.stringify(r.body.errors));

  const theme = await M("SiteTheme").findOne({ siteClientId: "9001" }).lean();
  assert.equal(await M("SiteTheme").countDocuments({ siteClientId: "9001" }), 1, "one document per site");
  assert.equal(theme.font, "lora");
  assert.equal(theme.titleSize, 64);
  assert.equal(typeof theme.titleSize, "number");
  assert.equal(theme.showHero, false);
  assert.equal(theme.showHeader, true);
  assert.deepEqual(theme.header, header);
  assert.deepEqual(theme.hero, hero);
  assert.deepEqual(theme.heroPositions.title, { x: 5, y: 9 });
  assert.deepEqual(theme.heroPositions.spotlight, { x: 1, y: 2 });
  assert.equal(theme.cart.bg, "#ffffff");
  assert.equal(theme.toast.text, "#ffffff");
  assert.equal(theme.mode, "single");
  assert.equal(theme.activeTemplateId, "cafe");
  assert.equal(await M("SiteSetting").countDocuments({ siteClientId: "9001", key: { $in: ["theme_font", "show_hero", "hero_data"] } }), 0, "no loose rows for typed settings");

  // the editor reads back exactly the strings it wrote
  const got = await boot(t);
  for (const [k, v] of Object.entries(items)) assert.equal(got[k], v, k);

  // domain / subdomain stay plain settings (validated when publishing)
  await sync(t, [{ op: "set", key: "sites_clone_custom_domain_9001", value: "spice.example.com" }]);
  assert.equal(await M("SiteSetting").countDocuments({ siteClientId: "9001", key: "custom_domain" }), 1);

  // removing a setting removes the field
  await sync(t, [{ op: "remove", key: "sites_clone_show_hero_9001" }, { op: "remove", key: "sites_clone_hero_title_pos_9001" }]);
  const after = await M("SiteTheme").findOne({ siteClientId: "9001" }).lean();
  assert.equal(after.showHero, undefined);
  assert.equal(after.heroPositions.title, undefined);
  const got2 = await boot(t);
  assert.equal(got2.sites_clone_show_hero_9001, undefined);
  assert.equal(got2.sites_clone_theme_font_9001, "lora");

  // bad values are rejected per change, the rest still saved
  r = await sync(t, [
    { op: "set", key: "sites_clone_title_size_9001", value: "huge" },
    { op: "set", key: "sites_clone_mode_9001", value: "weird" },
    { op: "set", key: "sites_clone_hero_data_9001", value: "not json" },
    { op: "set", key: "sites_clone_theme_font_9001", value: "playfair" },
  ]);
  assert.equal(r.body.errors.length, 3);
  const t3 = await M("SiteTheme").findOne({ siteClientId: "9001" }).lean();
  assert.equal(t3.titleSize, 64);
  assert.equal(t3.mode, "single");
  assert.equal(t3.font, "playfair");
});

// ------------------------------------------------------------------ pages
test("pages: one document per page (slug, order, seo, extra fields) and exact round-trip", async () => {
  const t = S.user.token;
  const pages = [
    { id: 1700000000111, name: "Home", pageTitle: "Welcome", blocks: [{ id: 1, type: "text", content: "hi" }], custom: "keep-me" },
    { id: 1700000000222, name: "About Us", blocks: [] },
    { id: 1700000000333, name: "Menu", pageTitle: "Our Menu", blocks: [{ id: 2, type: "menu", items: [{ n: 1 }, { n: 2 }] }] },
  ];
  let r = await sync(t, [{ op: "set", key: "sites_clone_pages_9001", value: JSON.stringify(pages) }]);
  assert.equal(r.body.errors.length, 0);

  const docs = await M("Page").find({ siteClientId: "9001" }).sort({ position: 1 }).lean();
  assert.equal(docs.length, 3);
  assert.deepEqual(docs.map((d) => d.slug), ["home", "about-us", "menu"]);
  assert.deepEqual(docs.map((d) => d.position), [0, 1, 2]);
  assert.equal(docs[0].extra.custom, "keep-me");
  assert.equal(docs[1].pageTitle, undefined, "a page without a headline stays without one");
  assert.equal(docs[2].blocks[0].items.length, 2);
  assert.equal(await M("SiteSetting").countDocuments({ siteClientId: "9001", key: "pages" }), 0);

  assert.deepEqual(JSON.parse((await boot(t)).sites_clone_pages_9001), pages);

  // reorder + delete one + edit
  const next = [{ ...pages[2], pageTitle: "Menu v2" }, pages[0]];
  await sync(t, [{ op: "set", key: "sites_clone_pages_9001", value: JSON.stringify(next) }]);
  const d2 = await M("Page").find({ siteClientId: "9001" }).sort({ position: 1 }).lean();
  assert.deepEqual(d2.map((d) => d.name), ["Menu", "Home"]);
  assert.equal(d2[0].pageTitle, "Menu v2");
  assert.deepEqual(JSON.parse((await boot(t)).sites_clone_pages_9001), next);

  r = await sync(t, [{ op: "set", key: "sites_clone_pages_9001", value: "{oops" }]);
  assert.equal(r.body.errors.length, 1);
  assert.equal(await M("Page").countDocuments({ siteClientId: "9001" }), 2, "bad payload changes nothing");

  // other users never see them
  assert.equal(Object.keys(await boot(S.erin.token)).filter((k) => k.includes("9001")).length, 0);
});

// ------------------------------------------------------------------ favourites
test("preferences: favourites are typed arrays and match what the editor reads", async () => {
  const t = S.user.token;
  await sync(t, [
    { op: "set", key: "sites_clone_favorite_sites", value: "[9001, 9002]" },
    { op: "set", key: "sites_clone_favorite_templates", value: JSON.stringify(["cafe", "punjab-grill"]) },
  ]);
  const p = await M("UserPreference").findOne({ user: S.user.user._id }).lean();
  assert.deepEqual(p.favoriteSiteIds, ["9001", "9002"]);
  assert.deepEqual(p.favoriteTemplateIds, ["cafe", "punjab-grill"]);
  const got = await boot(t);
  assert.equal(got.sites_clone_favorite_sites, "[9001,9002]", "ids come back as numbers");
  assert.equal(got.sites_clone_favorite_templates, '["cafe","punjab-grill"]');
  assert.equal(await M("UserData").countDocuments({ key: /favorite/ }), 0);

  let r = await api("GET", "/api/preferences", { token: t });
  assert.deepEqual(r.body.preferences.favoriteSiteIds, [9001, 9002]);
  assert.equal(r.body.preferences.home.view, "grid");

  r = await api("POST", "/api/preferences/favorites/templates/hotel", { token: t });
  assert.equal(r.body.favorite, true);
  r = await api("POST", "/api/preferences/favorites/templates/cafe", { token: t });
  assert.equal(r.body.favorite, false, "toggles");
  assert.deepEqual((await boot(t)).sites_clone_favorite_templates, '["punjab-grill","hotel"]');
  r = await api("POST", "/api/preferences/favorites/templates/hotel", { token: t, body: { favorite: true } });
  assert.deepEqual(r.body.preferences.favoriteTemplateIds, ["punjab-grill", "hotel"], "explicit favourite is idempotent");
  assert.equal((await api("POST", "/api/preferences/favorites/nothing/x", { token: t })).status, 404);

  r = await api("PATCH", "/api/preferences", { token: t, body: { home: { view: "list", sortBy: "name", category: "food" }, ui: { deviceMode: "mobile" } } });
  assert.equal(r.body.preferences.home.view, "list");
  assert.equal(r.body.preferences.ui.deviceMode, "mobile");
  assert.equal((await api("PATCH", "/api/preferences", { token: t, body: { home: { view: "tiles" } } })).status, 400);
  assert.equal((await api("PATCH", "/api/preferences", { token: t, body: { home: { sortBy: "random" } } })).status, 400);
  assert.equal((await api("PATCH", "/api/preferences", { token: t, body: { ui: "nope" } })).status, 400);
  r = await api("PATCH", "/api/preferences", { token: t, body: { ui: { lastTab: "themes" } } });
  assert.equal(r.body.preferences.ui.deviceMode, "mobile", "ui settings merge");
  assert.equal(r.body.preferences.ui.lastTab, "themes");
});

// ------------------------------------------------------------------ REST editor API
test("editor API: load everything in one call, typed theme patch with validation, page CRUD", async () => {
  const t = S.user.token;
  let r = await api("GET", "/api/editor/9001", { token: t });
  assert.equal(r.status, 200);
  assert.equal(r.body.role, "owner");
  assert.equal(r.body.site.owner, undefined);
  assert.equal(r.body.theme.font, "playfair");
  assert.equal(r.body.theme.cart.bg, "#ffffff");
  assert.equal(r.body.pages.length, 2);
  assert.equal(r.body.pages[0].slug, "menu");
  assert.equal(r.body.settings.custom_domain, "spice.example.com", "plain settings listed separately");
  assert.equal(r.body.settings.theme_font, undefined);
  assert.equal(r.body.counts.pages, 2);
  assert.equal((await api("GET", "/api/editor/9001", { token: S.erin.token })).status, 404);
  assert.equal((await api("GET", "/api/editor/9001")).status, 401);

  // typed patch
  r = await api("PUT", "/api/editor/9001/theme", { token: t, body: { font: "cinzel", titleSize: 70, showHero: true, cart: { text: "#111111" }, heroPositions: { title: { x: 3, y: 4 } }, hero: { theme: "ocean" } } });
  assert.equal(r.status, 200);
  assert.equal(r.body.theme.font, "cinzel");
  assert.equal(r.body.theme.cart.text, "#111111");
  assert.equal(r.body.theme.cart.bg, "#ffffff", "other fields untouched");
  const got = await boot(t);
  assert.equal(got.sites_clone_theme_font_9001, "cinzel");
  assert.equal(got.sites_clone_title_size_9001, "70");
  assert.equal(got.sites_clone_show_hero_9001, "true");
  assert.equal(got.sites_clone_cart_text_9001, "#111111");
  assert.deepEqual(JSON.parse(got.sites_clone_hero_title_pos_9001), { x: 3, y: 4 });
  assert.equal(JSON.parse(got.sites_clone_hero_data_9001).theme, "ocean");

  for (const bad of [{ titleSize: 5 }, { titleSize: "big" }, { mode: "triple" }, { showHero: "yes" }, { foo: 1 }, { heroPositions: { bogus: 1 } }, { font: 42 }, {}, "str"]) {
    assert.equal((await api("PUT", "/api/editor/9001/theme", { token: t, body: bad })).status, 400, JSON.stringify(bad));
  }
  r = await api("PUT", "/api/editor/9001/theme", { token: t, body: { fontStyle: null, mode: "multi" } });
  assert.equal(r.body.theme.fontStyle, undefined);
  assert.equal(r.body.theme.mode, "multi");

  // pages
  r = await api("POST", "/api/editor/9001/pages", { token: t, body: { name: "Contact Us", blocks: [{ id: 9, type: "hours" }], seo: { title: "Contact", description: "Reach us" } } });
  assert.equal(r.status, 201);
  const pid = r.body.page.id;
  assert.equal(r.body.page.pageTitle, "Contact Us");
  assert.equal(r.body.page.seo.description, "Reach us");
  assert.equal((await api("POST", "/api/editor/9001/pages", { token: t, body: { name: "" } })).status, 400);
  assert.equal((await api("POST", "/api/editor/9001/pages", { token: t, body: { name: "x", blocks: "no" } })).status, 400);

  r = await api("PATCH", `/api/editor/9001/pages/${pid}`, { token: t, body: { name: "Find Us", blocks: [{ id: 9, type: "hours" }, { id: 10, type: "map" }] } });
  assert.equal(r.body.page.name, "Find Us");
  assert.equal(r.body.page.blocks.length, 2);
  r = await api("GET", "/api/editor/9001/pages", { token: t });
  assert.equal(r.body.pages.find((p) => p.id === pid).slug, "find-us");
  assert.equal((await api("PATCH", "/api/editor/9001/pages/424242", { token: t, body: { name: "x" } })).status, 404);

  // what the REST API wrote is visible to the editor through sync (with seo kept on the page)
  const synced = JSON.parse((await boot(t)).sites_clone_pages_9001);
  assert.equal(synced.length, 3);
  assert.equal(synced.find((p) => p.id === pid).seo.title, "Contact");

  r = await api("PUT", "/api/editor/9001/pages/order", { token: t, body: { order: [pid, 1700000000333, 1700000000111] } });
  assert.deepEqual(r.body.order, [String(pid), "1700000000333", "1700000000111"]);
  assert.equal(JSON.parse((await boot(t)).sites_clone_pages_9001)[0].id, pid);

  // the editor's autosave (sync) keeps the seo that the REST API set
  const current = JSON.parse((await boot(t)).sites_clone_pages_9001).map((p) => (p.id === pid ? { ...p } : p));
  await sync(t, [{ op: "set", key: "sites_clone_pages_9001", value: JSON.stringify(current) }]);
  assert.equal((await M("Page").findOne({ pageId: String(pid) }).lean()).seo.title, "Contact");

  r = await api("DELETE", `/api/editor/9001/pages/${pid}`, { token: t });
  assert.equal(r.status, 200);
  assert.equal((await api("DELETE", `/api/editor/9001/pages/${pid}`, { token: t })).status, 404);
  r = await api("PUT", "/api/editor/9001/pages", { token: t, body: { pages: [{ id: 5, name: "Only", blocks: [] }] } });
  assert.equal(r.body.pages.length, 1);
  r = await api("DELETE", "/api/editor/9001/pages/5", { token: t });
  assert.equal(r.status, 400, "a site keeps at least one page");
  assert.equal((await api("PUT", "/api/editor/9001/pages", { token: t, body: { pages: [{ name: "no id" }] } })).status, 400);
  assert.equal((await api("PUT", "/api/editor/9001/pages", { token: t, body: { pages: [] } })).status, 400);

  // restore a rich page set for the next tests
  await api("PUT", "/api/editor/9001/pages", { token: t, body: { pages: [{ id: 11, name: "Home", pageTitle: "Welcome", blocks: [{ id: 1, type: "text" }] }, { id: 12, name: "Menu", blocks: [] }] } });
});

test("editor API: collaborators (Editor can change, Viewer can only read, strangers see nothing)", async () => {
  const t = S.user.token;
  await api("POST", `/api/share/${S.site._id}/collaborators`, { token: t, body: { email: "carol@example.com", role: "Editor" } });
  await api("POST", `/api/share/${S.site._id}/collaborators`, { token: t, body: { email: "dave@example.com", role: "Viewer" } });
  const sid = S.site._id;

  let r = await api("GET", `/api/editor/${sid}`, { token: S.carol.token });
  assert.equal(r.body.role, "Editor");
  r = await api("PUT", `/api/editor/${sid}/theme`, { token: S.carol.token, body: { font: "outfit" } });
  assert.equal(r.status, 200);
  assert.equal((await boot(t)).sites_clone_theme_font_9001, "outfit", "the OWNER's data changed");
  r = await api("POST", `/api/editor/${sid}/pages`, { token: S.carol.token, body: { name: "Carol's page" } });
  assert.equal(r.status, 201);
  await api("DELETE", `/api/editor/${sid}/pages/${r.body.page.id}`, { token: S.carol.token });

  r = await api("GET", `/api/editor/${sid}`, { token: S.dave.token });
  assert.equal(r.body.role, "Viewer");
  assert.equal(r.body.pages.length, 2);
  assert.equal((await api("PUT", `/api/editor/${sid}/theme`, { token: S.dave.token, body: { font: "x" } })).status, 403);
  assert.equal((await api("POST", `/api/editor/${sid}/pages`, { token: S.dave.token, body: { name: "n" } })).status, 403);
  assert.equal((await api("GET", `/api/editor/${sid}`, { token: S.erin.token })).status, 404);
  assert.equal((await api("PUT", `/api/editor/${sid}/theme`, { token: S.erin.token, body: { font: "x" } })).status, 404);
  assert.equal((await boot(t)).sites_clone_theme_font_9001, "outfit");
});

// ------------------------------------------------------------------ publish + versions use the typed data
test("publish snapshot and version restore include the typed theme and pages", async () => {
  const t = S.user.token;
  await sync(t, [{ op: "set", key: "sites_clone_theme_font_9001", value: "lora" }, { op: "set", key: "sites_clone_text_color_9001", value: "#123456" }]);
  let r = await api("POST", "/api/publish/9001", { token: t, body: { subdomain: "spice-garden" } });
  assert.equal(r.status, 200);
  r = await api("GET", "/api/public/sites/by-subdomain/spice-garden");
  assert.equal(r.body.site.settings.theme_font, "lora");
  assert.equal(r.body.site.settings.text_color, "#123456");
  assert.equal(JSON.parse(r.body.site.settings.pages).length, 2);
  assert.equal(r.body.site.settings.custom_domain, "spice.example.com");

  r = await api("POST", "/api/versions/9001", { token: t, body: { label: "Good state" } });
  const vid = r.body.version._id;
  await sync(t, [
    { op: "set", key: "sites_clone_theme_font_9001", value: "cinzel" },
    { op: "set", key: "sites_clone_cart_bg_9001", value: "#000000" },
    { op: "set", key: "sites_clone_pages_9001", value: JSON.stringify([{ id: 99, name: "Changed", blocks: [] }]) },
  ]);
  r = await api("POST", `/api/versions/9001/${vid}/restore`, { token: t });
  assert.equal(r.status, 200);
  const got = await boot(t);
  assert.equal(got.sites_clone_theme_font_9001, "lora");
  assert.equal(got.sites_clone_cart_bg_9001, "#ffffff");
  assert.deepEqual(JSON.parse(got.sites_clone_pages_9001).map((p) => p.name), ["Home", "Menu"]);
  const theme = await M("SiteTheme").findOne({ siteClientId: "9001" }).lean();
  assert.equal(theme.font, "lora");
  assert.equal(got.sites_clone_custom_domain_9001, "spice.example.com", "live domain survives a restore");
  assert.equal(got.sites_clone_subdomain_9001, "spice-garden");
});

// ------------------------------------------------------------------ template catalog
test("templates: catalog is seeded from the frontend's own constants and searchable", async () => {
  const t = S.user.token;
  let r = await api("GET", "/api/templates?kind=home", { token: t });
  assert.equal(r.body.count, catalog.homeTemplates.length);
  assert.ok(r.body.count >= 30);
  assert.equal(r.body.templates[0].data, undefined, "list is lightweight");
  r = await api("GET", "/api/templates?kind=website", { token: t });
  assert.equal(r.body.count, catalog.websiteTemplates.length);
  assert.equal((await api("GET", "/api/templates")).status, 401);

  r = await api("GET", "/api/templates?kind=home&q=cafe", { token: t });
  assert.ok(r.body.count >= 1);
  assert.ok(r.body.templates.every((x) => /cafe/i.test(`${x.title} ${x.tag} ${x.description} ${x.templateId} ${x.siteName}`)));
  r = await api("GET", "/api/templates/categories?kind=home", { token: t });
  assert.equal(r.body.categories.reduce((n, c) => n + c.count, 0), r.body.total);
  const firstCat = r.body.categories[0].id;
  r = await api("GET", `/api/templates?kind=home&category=${firstCat}`, { token: t });
  assert.ok(r.body.templates.every((x) => x.category === firstCat));

  r = await api("GET", "/api/templates/website/medical", { token: t });
  assert.equal(r.body.template.templateId, "medical");
  assert.ok(r.body.template.data.variants.length >= 3);
  assert.equal(r.body.template.data.headerTheme, "minimal");
  r = await api("GET", "/api/templates/home/hospital", { token: t });
  assert.deepEqual(r.body.template.data.websiteTemplateIds, ["medical"], "home type -> matching website look");
  assert.equal((await api("GET", "/api/templates/home/nope", { token: t })).status, 404);
});

test("templates: create a site from a Home template, apply a website look, admin management", async () => {
  const t = S.user.token;
  let r = await api("POST", "/api/templates/home/cafe/use", { token: t, body: { title: "Moon Cafe", blocks: [{ id: 1, type: "text" }] } });
  assert.equal(r.status, 201);
  assert.equal(r.body.site.title, "Moon Cafe");
  assert.equal(r.body.site.templateId, "cafe");
  assert.equal(typeof r.body.site.id, "number", "same shape the frontend uses");
  assert.equal(r.body.site.blocks.length, 1);
  const newId = r.body.site.id;
  assert.ok(JSON.parse((await boot(t)).sites_clone_recent_sites).some((s) => s.id === newId), "the new site is on the Home page");
  assert.equal((await M("Template").findOne({ kind: "home", templateId: "cafe" }).lean()).usageCount, 1);
  assert.equal((await api("POST", "/api/templates/home/cafe/use", { token: t, body: { blocks: "x" } })).status, 400);
  assert.equal((await api("POST", "/api/templates/home/nope/use", { token: t })).status, 404);
  assert.equal((await api("POST", "/api/templates/home/cafe/use", { token: S.dave.token, body: {} })).status, 201, "any signed-in editor can use templates");

  // website look
  r = await api("POST", "/api/templates/website/medical/apply", { token: t, body: { siteId: "9001", variantIndex: 1 } });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(r.body.theme.activeTemplateId, "medical");
  const med = catalog.websiteTemplates.find((x) => x.id === "medical");
  assert.equal(r.body.theme.font, med.font);
  assert.equal(r.body.theme.textColor, med.variants[1].textColor);
  assert.equal(r.body.theme.hero.theme, med.heroTheme);
  assert.equal(r.body.theme.header.theme, med.headerTheme);
  assert.equal(r.body.theme.hero.showBadge, true);
  assert.equal(r.body.theme.header.ctaText, "Order", "existing header settings are kept");
  assert.equal((await boot(t)).sites_clone_active_template_9001, "medical");
  assert.equal((await api("POST", "/api/templates/website/medical/apply", { token: t, body: { siteId: "9001", variantIndex: 99 } })).status, 400);
  assert.equal((await api("POST", "/api/templates/website/medical/apply", { token: S.erin.token, body: { siteId: "9001" } })).status, 404);
  assert.equal((await api("POST", "/api/templates/website/medical/apply", { token: S.dave.token, body: { siteId: String(S.site._id) } })).status, 403);

  // admin management
  assert.equal((await api("POST", "/api/templates", { token: t, body: { kind: "home", templateId: "my-tpl", title: "Mine" } })).status, 403);
  const a = S.admin.token;
  r = await api("POST", "/api/templates", { token: a, body: { kind: "home", templateId: "yoga-studio", title: "Yoga Studio", category: "wellness", description: "Calm classes", featured: true, siteName: "Zen Yoga" } });
  assert.equal(r.status, 201);
  assert.equal((await api("POST", "/api/templates", { token: a, body: { kind: "home", templateId: "yoga-studio", title: "dup" } })).status, 409);
  assert.equal((await api("POST", "/api/templates", { token: a, body: { kind: "home", templateId: "Bad Id!", title: "x" } })).status, 400);
  assert.equal((await api("POST", "/api/templates", { token: a, body: { kind: "other", templateId: "x1", title: "x" } })).status, 400);
  r = await api("PATCH", "/api/templates/home/yoga-studio", { token: a, body: { title: "Yoga & Pilates", active: false } });
  assert.equal(r.body.template.title, "Yoga & Pilates");
  assert.equal((await api("GET", "/api/templates?kind=home&q=yoga", { token: t })).body.count, 0, "hidden templates are not shown to users");
  assert.equal((await api("GET", "/api/templates?kind=home&q=yoga&inactive=true", { token: a })).body.count, 1);
  assert.equal((await api("GET", "/api/templates/home/yoga-studio", { token: t })).status, 404);
  assert.equal((await api("POST", "/api/templates/home/yoga-studio/use", { token: t })).status, 404);
  await api("PATCH", "/api/templates/home/yoga-studio", { token: a, body: { active: true } });
  assert.equal((await api("GET", "/api/templates?kind=home&featured=true", { token: t })).body.templates.some((x) => x.templateId === "yoga-studio"), true);

  // import the frontend's own array format
  r = await api("POST", "/api/templates/import", { token: a, body: { homeTemplates: [{ id: "bike-shop", title: "Bike Shop", category: "retail", desc: "Wheels", price: "Free" }], websiteTemplates: [{ id: "bike-look", name: "Bike Look", category: "Retail", desc: "Sporty", font: "outfit" }] } });
  assert.equal(r.body.imported, 2);
  assert.equal((await api("GET", "/api/templates/website/bike-look", { token: t })).body.template.data.font, "outfit");
  assert.equal((await api("POST", "/api/templates/import", { token: a, body: {} })).status, 400);

  // reseed keeps admin edits unless forced
  await api("PATCH", "/api/templates/home/cafe", { token: a, body: { title: "Edited Cafe" } });
  r = await api("POST", "/api/templates/reseed", { token: a, body: {} });
  assert.equal(r.body.added, 0);
  assert.equal((await M("Template").findOne({ kind: "home", templateId: "cafe" }).lean()).title, "Edited Cafe");
  await api("POST", "/api/templates/reseed", { token: a, body: { force: true } });
  assert.notEqual((await M("Template").findOne({ kind: "home", templateId: "cafe" }).lean()).title, "Edited Cafe");

  assert.equal((await api("DELETE", "/api/templates/home/bike-shop", { token: t })).status, 403);
  assert.equal((await api("DELETE", "/api/templates/home/bike-shop", { token: a })).status, 200);
  assert.equal((await api("DELETE", "/api/templates/home/bike-shop", { token: a })).status, 404);
});

// ------------------------------------------------------------------ Home page
test("home: one call returns stats, recent sites, favourites, templates and preferences; search works", async () => {
  const t = S.user.token;
  await api("POST", "/api/sites", { token: t, body: { title: "Sunrise Bakery", clientId: "9002" } });
  const Site = M("Site");
  await Site.updateOne({ clientId: "9002" }, { $set: { lastOpenedAt: new Date(Date.now() + 60000) } });
  await api("POST", "/api/preferences/favorites/sites/9001", { token: t, body: { favorite: true } });

  let r = await api("GET", "/api/home", { token: t });
  assert.equal(r.status, 200);
  assert.equal(r.body.user.email, "uma@example.com");
  assert.ok(r.body.stats.sites >= 3);
  assert.equal(r.body.stats.published, 1);
  assert.equal(r.body.stats.drafts, r.body.stats.sites - 1);
  assert.equal(r.body.recentSites[0].clientId, "9002", "most recently opened first");
  const spice = r.body.recentSites.find((s) => s.clientId === "9001");
  assert.equal(spice.isFavorite, true);
  assert.equal(spice.isPublished, true);
  assert.equal(spice.subdomain, "spice-garden");
  assert.equal(spice.pageCount, 2);
  assert.equal(typeof spice.id, "number");
  assert.equal(r.body.favoriteSites.length, 2, "9001 and 9002 are both favourites");
  assert.equal(r.body.templates.length, r.body.categories.reduce((n, c) => n + c.count, 0));
  assert.ok(r.body.templates.length >= 30);
  assert.equal(r.body.preferences.home.view, "list");
  assert.equal(r.body.stats.unreadNotifications >= 0, true);
  r = await api("GET", "/api/home?limit=1", { token: t });
  assert.equal(r.body.recentSites.length, 1);
  assert.equal((await api("GET", "/api/home")).status, 401);
  assert.equal((await api("GET", "/api/home", { token: S.erin.token })).body.stats.sites, 0, "isolation");

  // trashed sites leave the lists but are counted
  await api("DELETE", `/api/sites/${(await Site.findOne({ clientId: "9002" }))._id}`, { token: t });
  r = await api("GET", "/api/home", { token: t });
  assert.equal(r.body.stats.trashed, 1);
  assert.ok(!r.body.recentSites.some((s) => s.clientId === "9002"));

  // search
  r = await api("GET", "/api/home/search?q=spice", { token: t });
  assert.equal(r.body.sites.length, 1);
  assert.equal(r.body.sites[0].clientId, "9001");
  r = await api("GET", "/api/home/search?q=punjab", { token: t });
  assert.ok(r.body.templates.some((x) => x.templateId === "punjab-grill"));
  assert.equal((await api("GET", "/api/home/search?q=", { token: t })).body.sites.length, 0);
  await api("GET", "/api/home/search?q=bakery", { token: t });
  await api("GET", "/api/home/search?q=SPICE", { token: t });
  r = await api("GET", "/api/preferences", { token: t });
  assert.deepEqual(r.body.preferences.recentSearches.slice(0, 3), ["SPICE", "bakery", "punjab"], "recent searches, newest first, no duplicates");
  r = await api("DELETE", "/api/preferences/searches", { token: t });
  assert.equal(r.body.preferences.recentSearches.length, 0);
});

// ------------------------------------------------------------------ migration + cascade
test("migration: old key/value rows move into the typed tables without overwriting newer data", async () => {
  const t = S.user.token;
  const SiteSetting = M("SiteSetting");
  const owner = S.user.user._id;
  let r = await api("POST", "/api/sites", { token: t, body: { title: "Legacy Site", clientId: "9003" } });
  const legacyPages = [{ id: 1, name: "Home", blocks: [{ id: 1 }] }, { id: 2, name: "About", blocks: [] }];
  await SiteSetting.insertMany([
    { owner, siteClientId: "9003", key: "theme_font", value: "legacy-font" },
    { owner, siteClientId: "9003", key: "show_hero", value: "false" },
    { owner, siteClientId: "9003", key: "title_size", value: "52" },
    { owner, siteClientId: "9003", key: "pages", value: JSON.stringify(legacyPages) },
    { owner, siteClientId: "9003", key: "custom_domain", value: "legacy.example.com" }, // stays a plain setting
    { owner, siteClientId: "9001", key: "theme_font", value: "STALE-OLD-VALUE" }, // typed value is newer
    { owner, siteClientId: "9003", key: "hero_data", value: "not json" }, // can't be converted
  ]);

  // before migrating, the editor still gets the legacy data
  const before = await boot(t);
  assert.equal(before.sites_clone_theme_font_9003, "legacy-font");
  assert.equal(JSON.parse(before.sites_clone_pages_9003).length, 2);

  const res = await migrateEditorData();
  assert.equal(res.migrated, 4);
  assert.equal(res.skippedNewer, 1);
  assert.equal(res.failed.length, 1);
  assert.equal(res.failed[0].key, "hero_data");

  const theme = await M("SiteTheme").findOne({ siteClientId: "9003" }).lean();
  assert.equal(theme.font, "legacy-font");
  assert.equal(theme.showHero, false);
  assert.equal(theme.titleSize, 52);
  assert.equal(await M("Page").countDocuments({ siteClientId: "9003" }), 2);
  const left = await SiteSetting.find({ siteClientId: { $in: ["9001", "9003"] }, key: { $in: ["theme_font", "show_hero", "title_size", "pages", "hero_data"] } }).lean();
  assert.deepEqual(left.map((x) => x.key), ["hero_data"], "only the unconvertible row is left behind");
  const medFont = catalog.websiteTemplates.find((x) => x.id === "medical").font; // set by the earlier "apply" test
  assert.equal((await M("SiteTheme").findOne({ siteClientId: "9001" }).lean()).font, medFont, "stale legacy value did not win");

  const after = await boot(t);
  for (const k of ["sites_clone_theme_font_9003", "sites_clone_show_hero_9003", "sites_clone_title_size_9003", "sites_clone_pages_9003", "sites_clone_custom_domain_9003"]) assert.equal(after[k], before[k], k);

  const again = await migrateEditorData();
  assert.equal(again.migrated, 0, "running twice is harmless");
  assert.equal(again.failed.length, 1);
});

test("deleting a site for good removes its theme and pages", async () => {
  const t = S.user.token;
  const site = await M("Site").findOne({ clientId: "9003" });
  await api("DELETE", `/api/sites/${site._id}`, { token: t });
  assert.equal((await api("DELETE", `/api/sites/${site._id}/permanent`, { token: t })).status, 200);
  assert.equal(await M("SiteTheme").countDocuments({ siteClientId: "9003" }), 0);
  assert.equal(await M("Page").countDocuments({ siteClientId: "9003" }), 0);
  assert.equal(await M("SiteTheme").countDocuments({ siteClientId: "9001" }), 1, "other sites untouched");

  // deleting an account removes preferences, themes and pages too
  assert.equal((await api("DELETE", `/api/admin/users/${S.user.user._id}`, { token: S.admin.token })).status, 200);
  assert.equal(await M("SiteTheme").countDocuments({ owner: S.user.user._id }), 0);
  assert.equal(await M("Page").countDocuments({ owner: S.user.user._id }), 0);
  assert.equal(await M("UserPreference").countDocuments({ user: S.user.user._id }), 0);
});
