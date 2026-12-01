/**
 * Editor store
 * ------------
 * Typed storage for everything the editor page saves per site:
 *
 *   SiteTheme  one document per site: font, sizes, colours, header, hero, positions, cart/toast colours...
 *   Page       one document per page of a site, with its blocks and SEO fields
 *
 * The frontend still talks in its old localStorage keys (sites_clone_theme_font_<siteId> ...).
 * This module translates those keys to/from the typed fields, so the sync layer, the REST editor
 * API and the publish/version features all share one implementation.
 */
const SiteTheme = require("../models/SiteTheme");
const Page = require("../models/Page");
const SiteSetting = require("../models/SiteSetting");

// ---------------------------------------------------------------- theme field table

const bool = {
  parse: (raw) => raw === "true",
  format: (v) => (v ? "true" : "false"),
};
const str = { parse: (raw) => String(raw), format: (v) => String(v) };
const num = {
  parse: (raw) => {
    const n = Number(raw);
    if (!Number.isFinite(n)) throw new Error(`Not a number: ${String(raw).slice(0, 40)}`);
    return n;
  },
  format: (v) => String(v),
};
const json = {
  parse: (raw) => {
    const v = JSON.parse(raw);
    if (v === null || typeof v !== "object") throw new Error("Expected a JSON object");
    return v;
  },
  format: (v) => JSON.stringify(v),
};

/** localStorage suffix -> { path in SiteTheme, codec } */
const THEME_FIELDS = {
  logo: { path: "logo", ...str },
  site_bg: { path: "siteBgColor", ...str },
  header_data: { path: "header", ...json },
  show_header: { path: "showHeader", ...bool },
  hero_data: { path: "hero", ...json },
  active_template: { path: "activeTemplateId", ...str },
  theme_font: { path: "font", ...str },
  title_size: { path: "titleSize", ...num },
  font_weight: { path: "fontWeight", ...str },
  font_style: { path: "fontStyle", ...str },
  body_size: { path: "bodySize", ...str },
  text_color: { path: "textColor", ...str },
  show_hero: { path: "showHero", ...bool },
  hero_title_pos: { path: "heroPositions.title", ...json },
  hero_subtitle_pos: { path: "heroPositions.subtitle", ...json },
  hero_badge_pos: { path: "heroPositions.badge", ...json },
  hero_buttons_pos: { path: "heroPositions.buttons", ...json },
  hero_sitename_pos: { path: "heroPositions.siteName", ...json },
  hero_spotlight_pos: { path: "heroPositions.spotlight", ...json },
  mode: {
    path: "mode",
    parse: (raw) => {
      if (raw !== "single" && raw !== "multi") throw new Error("mode must be 'single' or 'multi'");
      return raw;
    },
    format: (v) => String(v),
  },
  cart_bg: { path: "cart.bg", ...str },
  cart_text: { path: "cart.text", ...str },
  toast_bg: { path: "toast.bg", ...str },
  toast_text: { path: "toast.text", ...str },
};

const getPath = (obj, path) => path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);

const isThemeSuffix = (suffix) => Object.prototype.hasOwnProperty.call(THEME_FIELDS, suffix);

// ---------------------------------------------------------------- pages

const asPageId = (id) => String(id);
const fromId = (s) => (/^\d{1,15}$/.test(String(s)) ? Number(s) : String(s));
const slugify = (name) =>
  String(name || "page")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-+|-+$)/g, "") || "page";

function pageToDoc(obj, position) {
  const { id, name, pageTitle, blocks, seo, ...rest } = obj;
  const doc = {
    pageId: asPageId(id),
    name: name === undefined || name === null ? "" : String(name),
    slug: slugify(name),
    position,
    blocks: Array.isArray(blocks) ? blocks : [],
    extra: rest,
  };
  if (pageTitle !== undefined && pageTitle !== null) doc.pageTitle = String(pageTitle);
  if (seo && typeof seo === "object") {
    doc.seo = {
      title: seo.title ? String(seo.title).slice(0, 200) : undefined,
      description: seo.description ? String(seo.description).slice(0, 500) : undefined,
      image: seo.image ? String(seo.image).slice(0, 1000) : undefined,
    };
  }
  return doc;
}

function docToPage(doc) {
  const out = { id: fromId(doc.pageId), name: doc.name };
  if (doc.pageTitle !== undefined && doc.pageTitle !== null) out.pageTitle = doc.pageTitle;
  out.blocks = doc.blocks || [];
  Object.assign(out, doc.extra || {});
  const seo = doc.seo || {};
  if (seo.title || seo.description || seo.image) {
    out.seo = {};
    if (seo.title) out.seo.title = seo.title;
    if (seo.description) out.seo.description = seo.description;
    if (seo.image) out.seo.image = seo.image;
  }
  return out;
}

/** Makes the stored pages of a site equal to `pages` (upsert + remove the ones that are gone). */
async function replacePages(owner, siteClientId, pages) {
  if (!Array.isArray(pages)) throw new Error("pages must be an array");
  const ops = [];
  const ids = [];
  pages.forEach((p, i) => {
    if (!p || p.id === undefined || p.id === null) return;
    const doc = pageToDoc(p, i);
    ids.push(doc.pageId);
    ops.push({
      updateOne: { filter: { owner, siteClientId, pageId: doc.pageId }, update: { $set: doc }, upsert: true },
    });
  });
  if (ops.length) await Page.bulkWrite(ops, { ordered: false });
  await Page.deleteMany({ owner, siteClientId, pageId: { $nin: ids } });
}

async function listPages(owner, siteClientId) {
  return Page.find({ owner, siteClientId }).sort({ position: 1, createdAt: 1 }).lean();
}

async function addPage(owner, siteClientId, { name, pageTitle, blocks, seo }) {
  const last = await Page.findOne({ owner, siteClientId }).sort({ position: -1 }).select("position").lean();
  const pageId = String(Date.now());
  const doc = pageToDoc({ id: pageId, name: name || "New page", pageTitle: pageTitle ?? name ?? "New page", blocks, seo }, last ? last.position + 1 : 0);
  await Page.create({ owner, siteClientId, ...doc });
  return docToPage(doc);
}

async function updatePage(owner, siteClientId, pageId, patch) {
  const page = await Page.findOne({ owner, siteClientId, pageId: String(pageId) });
  if (!page) return null;
  if (patch.name !== undefined) {
    page.name = String(patch.name).slice(0, 120);
    page.slug = slugify(patch.name);
  }
  if (patch.pageTitle !== undefined) page.pageTitle = String(patch.pageTitle).slice(0, 300);
  if (Array.isArray(patch.blocks)) {
    page.blocks = patch.blocks;
    page.markModified("blocks");
  }
  if (patch.seo && typeof patch.seo === "object") {
    page.seo = {
      title: patch.seo.title ? String(patch.seo.title).slice(0, 200) : undefined,
      description: patch.seo.description ? String(patch.seo.description).slice(0, 500) : undefined,
      image: patch.seo.image ? String(patch.seo.image).slice(0, 1000) : undefined,
    };
  }
  await page.save();
  return docToPage(page.toObject());
}

async function removePage(owner, siteClientId, pageId) {
  const total = await Page.countDocuments({ owner, siteClientId });
  if (total <= 1) return { ok: false, reason: "A site needs at least one page" };
  const out = await Page.deleteOne({ owner, siteClientId, pageId: String(pageId) });
  if (!out.deletedCount) return { ok: false, reason: "Page not found" };
  // keep positions tidy
  const rest = await Page.find({ owner, siteClientId }).sort({ position: 1 }).select("_id").lean();
  await Page.bulkWrite(rest.map((p, i) => ({ updateOne: { filter: { _id: p._id }, update: { $set: { position: i } } } })));
  return { ok: true };
}

async function reorderPages(owner, siteClientId, orderedIds) {
  const existing = await Page.find({ owner, siteClientId }).select("pageId").lean();
  const have = new Set(existing.map((p) => p.pageId));
  const wanted = orderedIds.map(String).filter((id) => have.has(id));
  const rest = existing.map((p) => p.pageId).filter((id) => !wanted.includes(id));
  const finalOrder = [...wanted, ...rest];
  await Page.bulkWrite(finalOrder.map((pageId, i) => ({ updateOne: { filter: { owner, siteClientId, pageId }, update: { $set: { position: i } } } })));
  return finalOrder;
}

// ---------------------------------------------------------------- theme

/** Writes ONE localStorage-style setting (sites_clone_<suffix>_<id>) into the typed tables. */
async function setThemeSuffix(owner, siteClientId, suffix, raw) {
  const f = THEME_FIELDS[suffix];
  const value = f.parse(raw);
  await SiteTheme.updateOne({ owner, siteClientId }, { $set: { [f.path]: value } }, { upsert: true });
  // a leftover row from before the typed tables existed would be stale now
  await SiteSetting.deleteOne({ owner, siteClientId, key: suffix });
}

async function removeThemeSuffix(owner, siteClientId, suffix) {
  const f = THEME_FIELDS[suffix];
  await SiteTheme.updateOne({ owner, siteClientId }, { $unset: { [f.path]: 1 } });
  await SiteSetting.deleteOne({ owner, siteClientId, key: suffix });
}

/** Typed theme -> { "sites_clone_<suffix>_<id>": "string" } exactly as the frontend stores them. */
function themeToItems(theme, siteClientId) {
  const items = {};
  for (const [suffix, f] of Object.entries(THEME_FIELDS)) {
    const v = getPath(theme, f.path);
    if (v !== undefined && v !== null) items[`sites_clone_${suffix}_${siteClientId}`] = f.format(v);
  }
  return items;
}

/** Same as themeToItems but keyed by suffix ({ theme_font: "lora" }) — used by publish & versions. */
function themeToSettings(theme) {
  const out = {};
  for (const [suffix, f] of Object.entries(THEME_FIELDS)) {
    const v = getPath(theme, f.path);
    if (v !== undefined && v !== null) out[suffix] = f.format(v);
  }
  return out;
}

/** Everything the site has, as { suffix: "string" } (typed tables + custom_domain/subdomain/legacy rows). */
async function settingsMap(owner, siteClientId) {
  const [theme, pages, rows] = await Promise.all([
    SiteTheme.findOne({ owner, siteClientId }).lean(),
    listPages(owner, siteClientId),
    SiteSetting.find({ owner, siteClientId }).lean(),
  ]);
  const map = {};
  for (const r of rows) map[r.key] = r.value; // legacy / plain settings first...
  if (theme) Object.assign(map, themeToSettings(theme)); // ...typed data wins
  if (pages.length) map.pages = JSON.stringify(pages.map(docToPage));
  return map;
}

/** Stores one { suffix: value } setting wherever it belongs. */
async function setSettingBySuffix(owner, siteClientId, suffix, raw) {
  if (suffix === "pages") {
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      throw new Error("pages is not valid JSON");
    }
    await replacePages(owner, siteClientId, parsed);
    await SiteSetting.deleteOne({ owner, siteClientId, key: "pages" });
  } else if (isThemeSuffix(suffix)) {
    await setThemeSuffix(owner, siteClientId, suffix, raw);
  } else {
    await SiteSetting.updateOne({ owner, siteClientId, key: suffix }, { $set: { value: String(raw) } }, { upsert: true });
  }
}

async function removeSettingBySuffix(owner, siteClientId, suffix) {
  if (suffix === "pages") {
    await Page.deleteMany({ owner, siteClientId });
    await SiteSetting.deleteOne({ owner, siteClientId, key: "pages" });
  } else if (isThemeSuffix(suffix)) await removeThemeSuffix(owner, siteClientId, suffix);
  else await SiteSetting.deleteOne({ owner, siteClientId, key: suffix });
}

/** Replaces ALL settings of a site with `map` (used when restoring a version). */
async function replaceAllSettings(owner, siteClientId, map) {
  await Promise.all([
    SiteTheme.deleteMany({ owner, siteClientId }),
    Page.deleteMany({ owner, siteClientId }),
    SiteSetting.deleteMany({ owner, siteClientId }),
  ]);
  for (const [suffix, raw] of Object.entries(map)) {
    try {
      await setSettingBySuffix(owner, siteClientId, suffix, raw);
    } catch (err) {
      console.error(`[editorStore] skipped setting ${suffix}: ${err.message}`);
    }
  }
}

// ---------------------------------------------------------------- typed REST patch for the theme

const STRING_PATHS = ["logo", "activeTemplateId", "font", "fontWeight", "fontStyle", "bodySize", "textColor", "siteBgColor", "cart.bg", "cart.text", "toast.bg", "toast.text"];
const BOOL_PATHS = ["showHeader", "showHero"];
const OBJECT_PATHS = ["header", "hero", "heroPositions.title", "heroPositions.subtitle", "heroPositions.badge", "heroPositions.buttons", "heroPositions.siteName", "heroPositions.spotlight"];

/**
 * Applies a partial, typed theme:  { font:"lora", titleSize:60, showHero:false, cart:{bg:"#fff"}, heroPositions:{title:{x:1,y:2}} }
 * Returns { theme } or { error }. `null` removes a value.
 */
async function patchTheme(owner, siteClientId, patch) {
  if (!patch || typeof patch !== "object") return { error: "Send an object with the theme fields to change" };
  const flat = {};
  const walk = (obj, prefix) => {
    for (const [k, v] of Object.entries(obj)) {
      const path = prefix ? `${prefix}.${k}` : k;
      if (OBJECT_PATHS.includes(path) || (v === null) || typeof v !== "object" || Array.isArray(v)) flat[path] = v;
      else walk(v, path);
    }
  };
  walk(patch, "");

  const $set = {};
  const $unset = {};
  for (const [path, v] of Object.entries(flat)) {
    if (path === "titleSize") {
      if (v === null) $unset[path] = 1;
      else if (!(Number(v) >= 8 && Number(v) <= 300)) return { error: "titleSize must be a number between 8 and 300" };
      else $set[path] = Number(v);
    } else if (path === "mode") {
      if (v === null) $unset[path] = 1;
      else if (!["single", "multi"].includes(v)) return { error: "mode must be 'single' or 'multi'" };
      else $set[path] = v;
    } else if (STRING_PATHS.includes(path)) {
      if (v === null) $unset[path] = 1;
      else if (typeof v !== "string" || v.length > 2000000) return { error: `${path} must be a string` };
      else $set[path] = v;
    } else if (BOOL_PATHS.includes(path)) {
      if (v === null) $unset[path] = 1;
      else if (typeof v !== "boolean") return { error: `${path} must be true or false` };
      else $set[path] = v;
    } else if (OBJECT_PATHS.includes(path)) {
      if (v === null) $unset[path] = 1;
      else if (typeof v !== "object" || Array.isArray(v) || JSON.stringify(v).length > 200000) return { error: `${path} must be an object` };
      else $set[path] = v;
    } else {
      return { error: `Unknown theme field: ${path}` };
    }
  }
  const update = {};
  if (Object.keys($set).length) update.$set = $set;
  if (Object.keys($unset).length) update.$unset = $unset;
  if (!Object.keys(update).length) return { error: "Nothing to change" };
  await SiteTheme.updateOne({ owner, siteClientId }, update, { upsert: true });
  const theme = await SiteTheme.findOne({ owner, siteClientId }).lean();
  return { theme };
}

module.exports = {
  THEME_FIELDS,
  isThemeSuffix,
  slugify,
  // pages
  docToPage,
  replacePages,
  listPages,
  addPage,
  updatePage,
  removePage,
  reorderPages,
  // theme
  themeToItems,
  themeToSettings,
  patchTheme,
  // generic
  settingsMap,
  setSettingBySuffix,
  removeSettingBySuffix,
  replaceAllSettings,
};
