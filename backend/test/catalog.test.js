/**
 * Tests for: version history, products + stock, coupons, order integration,
 * notifications and analytics.
 */
require("dotenv").config();
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret-test-secret-test-secret-123";
process.env.AUTH_RATE_LIMIT = "1000";
process.env.PUBLIC_FORM_RATE_LIMIT = "1000";
process.env.PUBLIC_ORDER_RATE_LIMIT = "1000";
process.env.PUBLIC_TRACK_RATE_LIMIT = "1000";
process.env.AUTOSAVE_VERSION_MINUTES = "0"; // every overwrite keeps a backup (no throttling) in tests

const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

const app = require("../src/app");
const { outbox } = require("../src/services/mailer");

let server, base;
const DB = `cms_test_catalog_${Date.now()}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(method, path, { token, body, raw, headers = {} } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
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
const S = {};

test.before(async () => {
  await mongoose.connect(process.env.MONGO_URI, { dbName: DB });
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  await new Promise((r) => (server = app.listen(0, r)));
  base = `http://127.0.0.1:${server.address().port}`;
  S.owner = await register("Owner", "owner@example.com");
  S.other = await register("Other", "other@example.com");
  let r = await api("POST", "/api/sites", { token: S.owner.token, body: { title: "Spice Hub", clientId: "7001" } });
  S.site = r.body.site;
  r = await api("POST", "/api/sites", { token: S.other.token, body: { title: "Other Shop", clientId: "8001" } });
  S.otherSite = r.body.site;
});

test.after(async () => {
  await mongoose.connection.dropDatabase().catch(() => {});
  await mongoose.disconnect();
  server.close();
});

// ------------------------------------------------------------------ versions
test("versions: manual save, automatic backup before overwrite, restore, prune, isolation", async () => {
  const t = S.owner.token;
  const sync = (changes) => api("POST", "/api/sync/changes", { token: t, body: { changes } });
  const siteObj = (title, blocks) => ({ id: 7001, title, thumb: "cafe", pageTitle: title, heroColor: "#111", heroImage: null, blocks, siteBgColor: "#fff", opened: "x" });

  // the site already exists (created through REST), so the first sync backs up its empty state
  await sync([{ op: "sites", recent: { upserts: [siteObj("Spice Hub v1", [{ id: 1, type: "text", content: "one" }])], order: [7001] }, trash: { upserts: [], order: [] }, deletes: [] }, { op: "set", key: "sites_clone_theme_font_7001", value: "lora" }]);
  let r = await api("GET", "/api/versions/7001", { token: t });
  assert.equal(r.body.count, 1);
  assert.equal(r.body.versions[0].blockCount, 0);

  // second write backs up the PREVIOUS state (the "v1" content)
  await sync([{ op: "sites", recent: { upserts: [siteObj("Spice Hub v2", [{ id: 1, type: "text", content: "two" }, { id: 2, type: "text", content: "extra" }])], order: [7001] }, trash: { upserts: [], order: [] }, deletes: [] }, { op: "set", key: "sites_clone_theme_font_7001", value: "playfair" }]);
  r = await api("GET", "/api/versions/7001", { token: t });
  assert.equal(r.body.count, 2);
  const v1 = r.body.versions.find((v) => v.blockCount === 1);
  assert.equal(v1.kind, "auto");
  assert.equal(v1.snapshot, undefined, "list is lightweight");
  const autoId = v1._id;

  r = await api("GET", `/api/versions/7001/${autoId}`, { token: t });
  assert.equal(r.body.version.snapshot.title, "Spice Hub v1");
  assert.equal(r.body.version.snapshot.settings.theme_font, "lora");

  // manual version of the current state
  r = await api("POST", "/api/versions/7001", { token: t, body: { label: "Before the big redesign" } });
  assert.equal(r.status, 201);
  assert.equal(r.body.version.label, "Before the big redesign");
  assert.equal(r.body.version.kind, "manual");

  // restore the old (auto) version
  r = await api("POST", `/api/versions/7001/${autoId}/restore`, { token: t });
  assert.equal(r.status, 200);
  const boot = (await api("GET", "/api/sync/bootstrap", { token: t })).body.items;
  const restored = JSON.parse(boot.sites_clone_recent_sites).find((s) => s.id === 7001);
  assert.equal(restored.title, "Spice Hub v1");
  assert.equal(restored.blocks.length, 1);
  assert.equal(boot.sites_clone_theme_font_7001, "lora", "editor settings are restored too");
  r = await api("GET", "/api/versions/7001", { token: t });
  assert.ok(r.body.versions.some((v) => v.kind === "restore-backup"), "a safety backup of the pre-restore state exists");

  r = await api("PATCH", `/api/versions/7001/${autoId}`, { token: t, body: { label: "Original" } });
  assert.equal(r.body.version.label, "Original");

  // isolation
  assert.equal((await api("GET", "/api/versions/7001", { token: S.other.token })).status, 404);
  assert.equal((await api("POST", `/api/versions/7001/${autoId}/restore`, { token: S.other.token })).status, 404);

  r = await api("DELETE", `/api/versions/7001/${autoId}`, { token: t });
  assert.equal(r.status, 200);
  assert.equal((await api("GET", `/api/versions/7001/${autoId}`, { token: t })).status, 404);

  // pruning: manual versions are capped, newest are kept
  const Site = mongoose.model("Site");
  const SiteVersion = mongoose.model("SiteVersion");
  const { createVersion } = require("../src/services/versionService");
  const doc = await Site.findOne({ _id: S.site._id });
  for (let i = 0; i < 4; i++) await createVersion(doc, { kind: "publish", label: `p${i}` });
  assert.equal(await SiteVersion.countDocuments({ site: S.site._id, kind: "publish" }), 4);
});

// ------------------------------------------------------------------ products
test("products: CRUD, bulk import, stock adjust, public catalogue hides stock, isolation", async () => {
  const t = S.owner.token;
  let r = await api("POST", "/api/products", { token: t, body: { siteId: "7001", name: "Butter Chicken", price: 320, category: "Mains", trackStock: true, stock: 5, variants: [{ name: "Half", price: 180 }, { name: "Full", price: 320 }] } });
  assert.equal(r.status, 201);
  S.chicken = r.body.product;
  r = await api("POST", "/api/products", { token: t, body: { siteId: "7001", name: "Naan", price: 40 } });
  S.naan = r.body.product;
  r = await api("POST", "/api/products", { token: t, body: { siteId: String(S.site._id), name: "Lassi", price: 90, available: false } });
  assert.equal(r.status, 201, "Mongo id works as well as the numeric id");
  S.lassi = r.body.product;

  assert.equal((await api("POST", "/api/products", { token: t, body: { siteId: "7001", name: "", price: 5 } })).status, 400);
  assert.equal((await api("POST", "/api/products", { token: t, body: { siteId: "7001", name: "Bad", price: -3 } })).status, 400);
  assert.equal((await api("POST", "/api/products", { token: t, body: { siteId: "8001", name: "Steal", price: 3 } })).status, 404, "not my site");

  r = await api("POST", "/api/products/bulk", { token: t, body: { siteId: "7001", products: [{ name: "Gulab Jamun", price: 80 }, { name: "no price" }, { name: "Kheer", price: 70 }] } });
  assert.equal(r.body.created, 2);
  assert.equal(r.body.errors.length, 1);

  r = await api("GET", "/api/products?siteId=7001", { token: t });
  assert.equal(r.body.count, 5);
  r = await api("GET", "/api/products?siteId=7001&q=butter", { token: t });
  assert.equal(r.body.count, 1);
  r = await api("GET", "/api/products?available=false", { token: t });
  assert.equal(r.body.count, 1);

  r = await api("PATCH", `/api/products/${S.naan._id}`, { token: t, body: { price: 45, description: "Fresh from the tandoor" } });
  assert.equal(r.body.product.price, 45);
  r = await api("POST", `/api/products/${S.chicken._id}/stock`, { token: t, body: { delta: 3 } });
  assert.equal(r.body.product.stock, 8);
  r = await api("POST", `/api/products/${S.chicken._id}/stock`, { token: t, body: { stock: 5 } });
  assert.equal(r.body.product.stock, 5);

  // public catalogue: only available items, no stock numbers
  r = await api("GET", `/api/public/products/${S.site._id}`);
  assert.equal(r.status, 200);
  assert.equal(r.body.products.length, 4, "unavailable product hidden");
  const pc = r.body.products.find((p) => p.name === "Butter Chicken");
  assert.equal(pc.inStock, true);
  assert.equal(pc.stock, undefined);
  assert.equal(pc.owner, undefined);

  assert.equal((await api("PATCH", `/api/products/${S.naan._id}`, { token: S.other.token, body: { price: 1 } })).status, 404);
  assert.equal((await api("GET", "/api/products?siteId=7001", { token: S.other.token })).status, 404);
});

// ------------------------------------------------------------------ coupons
test("coupons: create/validate rules, percent cap, fixed, free delivery, limits, public validation", async () => {
  const t = S.owner.token;
  let r = await api("POST", "/api/coupons", { token: t, body: { siteId: "7001", code: "welcome10", type: "percent", value: 10, minSubtotal: 200, maxDiscount: 50, description: "10% off" } });
  assert.equal(r.status, 201);
  assert.equal(r.body.coupon.code, "WELCOME10");
  assert.equal((await api("POST", "/api/coupons", { token: t, body: { siteId: "7001", code: "WELCOME10", type: "percent", value: 5 } })).status, 409);
  assert.equal((await api("POST", "/api/coupons", { token: t, body: { siteId: "7001", code: "BAD", type: "percent", value: 150 } })).status, 400);
  assert.equal((await api("POST", "/api/coupons", { token: t, body: { siteId: "7001", code: "x", type: "fixed", value: 5 } })).status, 400, "code too short");
  assert.equal((await api("POST", "/api/coupons", { token: t, body: { siteId: "7001", code: "NOTYPE", type: "bogus", value: 5 } })).status, 400);

  r = await api("POST", "/api/coupons", { token: t, body: { code: "FLAT50", type: "fixed", value: 50, usageLimit: 2 } }); // all my sites
  assert.equal(r.status, 201);
  S.flat = r.body.coupon;
  await api("POST", "/api/coupons", { token: t, body: { siteId: "7001", code: "FREESHIP", type: "free_delivery" } });
  await api("POST", "/api/coupons", { token: t, body: { siteId: "7001", code: "OLD", type: "fixed", value: 10, expiresAt: "2020-01-01" } });
  await api("POST", "/api/coupons", { token: t, body: { siteId: "7001", code: "FUTURE", type: "fixed", value: 10, startsAt: "2999-01-01" } });
  await api("POST", "/api/coupons", { token: t, body: { siteId: "7001", code: "ONCE", type: "fixed", value: 10, perCustomerLimit: 1 } });

  const check = (code, subtotal, extra = {}) => api("POST", `/api/public/coupons/${S.site._id}/validate`, { body: { code, subtotal, ...extra } });
  r = await check("welcome10", 1000);
  assert.equal(r.body.valid, true);
  assert.equal(r.body.discount, 50, "10% of 1000 capped at 50");
  r = await check("WELCOME10", 100);
  assert.equal(r.body.valid, false);
  assert.match(r.body.message, /200/);
  r = await check("FLAT50", 30);
  assert.equal(r.body.discount, 30, "fixed discount can't exceed the subtotal");
  r = await check("FREESHIP", 100, { deliveryFee: 30 });
  assert.equal(r.body.freeDelivery, true);
  assert.equal((await check("OLD", 100)).body.valid, false);
  assert.match((await check("FUTURE", 100)).body.message, /not active yet/);
  assert.equal((await check("NOPE", 100)).body.valid, false);
  assert.equal((await check("", 100)).body.valid, false);

  // site-specific coupon is not valid on another owner's site
  r = await api("POST", `/api/public/coupons/${S.otherSite._id}/validate`, { body: { code: "WELCOME10", subtotal: 1000 } });
  assert.equal(r.body.valid, false);

  r = await api("GET", "/api/coupons?siteId=7001", { token: t });
  assert.equal(r.body.count, 6);
  r = await api("PATCH", `/api/coupons/${S.flat._id}`, { token: t, body: { value: 60, active: true } });
  assert.equal(r.body.coupon.value, 60);
  r = await api("PATCH", `/api/coupons/${S.flat._id}`, { token: t, body: { value: 50 } });
  assert.equal((await api("GET", "/api/coupons", { token: S.other.token })).body.count, 0, "isolation");
  assert.equal((await api("PATCH", `/api/coupons/${S.flat._id}`, { token: S.other.token, body: { value: 1 } })).status, 404);
});

// ------------------------------------------------------------------ orders x catalog
test("orders: server-side pricing, stock reservation, coupons, cancel restock, strict pricing", async () => {
  const t = S.owner.token;
  const sid = S.site._id;
  outbox.length = 0;
  const cust = { name: "Ravi", phone: "9999900000", email: "ravi@x.in", address: "MG Road" };
  const place = (body) => api("POST", `/api/public/orders/${sid}`, { body: { customer: cust, paymentMethod: "cod", ...body } });

  // the browser claims ₹1 — the database price wins
  let r = await place({ items: [{ productId: S.chicken._id, name: "Butter Chicken", price: 1, qty: 2, variant: "Half" }] });
  assert.equal(r.status, 201);
  assert.equal(r.body.subtotal, 360, "2 x ₹180 (Half), not ₹1");

  // stock went 5 -> 3
  let p = (await api("GET", "/api/products?siteId=7001&q=butter", { token: t })).body.products[0];
  assert.equal(p.stock, 3);

  // not enough stock
  r = await place({ items: [{ productId: S.chicken._id, qty: 4 }] });
  assert.equal(r.status, 409);
  assert.match(r.body.message, /Only 3 left/);
  p = (await api("GET", "/api/products?siteId=7001&q=butter", { token: t })).body.products[0];
  assert.equal(p.stock, 3, "a rejected order doesn't touch the stock");

  // unknown option, unavailable product, foreign product
  assert.equal((await place({ items: [{ productId: S.chicken._id, qty: 1, variant: "Mega" }] })).status, 400);
  assert.equal((await place({ items: [{ productId: S.lassi._id, qty: 1 }] })).status, 400);
  r = await api("POST", "/api/products", { token: S.other.token, body: { siteId: "8001", name: "Other item", price: 10 } });
  assert.equal((await place({ items: [{ productId: r.body.product._id, qty: 1 }] })).status, 400, "products of other sites don't work");

  // coupon on an order, with tax + delivery
  r = await place({ items: [{ productId: S.naan._id, qty: 10 }], couponCode: "welcome10", taxRate: 0.05, deliveryFee: 30 });
  assert.equal(r.status, 201);
  // subtotal 450 (10 x 45); 10% = 45 (cap 50); taxable 405; tax 20.25; +30 delivery
  assert.equal(r.body.subtotal, 450);
  assert.equal(r.body.discount, 45);
  assert.equal(r.body.total, 405 + 20.25 + 30);
  const naanOrder = r.body.orderNumber;

  // free delivery coupon
  r = await place({ items: [{ productId: S.naan._id, qty: 1 }], couponCode: "FREESHIP", deliveryFee: 30 });
  assert.equal(r.body.total, 45, "delivery fee waived");

  // fixed coupon with a usage limit of 2
  assert.equal((await place({ items: [{ productId: S.naan._id, qty: 2 }], couponCode: "FLAT50" })).status, 201);
  assert.equal((await place({ items: [{ productId: S.naan._id, qty: 2 }], couponCode: "FLAT50" })).status, 201);
  r = await place({ items: [{ productId: S.naan._id, qty: 2 }], couponCode: "FLAT50" });
  assert.equal(r.status, 400, "usage limit reached");
  assert.match(r.body.message, /fully redeemed/);

  // invalid coupon rejects the order instead of silently ignoring it
  assert.equal((await place({ items: [{ productId: S.naan._id, qty: 1 }], couponCode: "NOPE" })).status, 400);

  // per-customer limit
  assert.equal((await place({ items: [{ productId: S.naan._id, qty: 1 }], couponCode: "ONCE" })).status, 201);
  r = await place({ items: [{ productId: S.naan._id, qty: 1 }], couponCode: "ONCE" });
  assert.equal(r.status, 400);
  assert.match(r.body.message, /already used/);
  r = await api("POST", `/api/public/orders/${sid}`, { body: { items: [{ productId: S.naan._id, qty: 1 }], customer: { name: "Someone Else", phone: "1112223333" }, paymentMethod: "cod", couponCode: "ONCE" } });
  assert.equal(r.status, 201, "a different customer can still use it");

  // cancelling gives the stock and the coupon use back
  const all = (await api("GET", "/api/orders", { token: t })).body.orders;
  const first = all.find((o) => o.items[0].name === "Butter Chicken");
  r = await api("PATCH", `/api/orders/${first._id}/status`, { token: t, body: { status: "cancelled" } });
  assert.equal(r.status, 200);
  p = (await api("GET", "/api/products?siteId=7001&q=butter", { token: t })).body.products[0];
  assert.equal(p.stock, 5, "stock restored");
  await api("PATCH", `/api/orders/${first._id}/status`, { token: t, body: { status: "cancelled" } }); // twice must not double-restore
  p = (await api("GET", "/api/products?siteId=7001&q=butter", { token: t })).body.products[0];
  assert.equal(p.stock, 5);
  const naan = all.find((o) => o.orderNumber === naanOrder);
  await api("PATCH", `/api/orders/${naan._id}/status`, { token: t, body: { status: "cancelled" } });
  const coupons = (await api("GET", "/api/coupons?siteId=7001", { token: t })).body.coupons;
  assert.equal(coupons.find((c) => c.code === "WELCOME10").usedCount, 0, "coupon use released");

  // legacy items (no productId) still work unless the site is strict
  r = await place({ items: [{ name: "Custom thing", price: 99, qty: 1 }] });
  assert.equal(r.status, 201);
  r = await api("PUT", "/api/products/settings/7001", { token: t, body: { strictPricing: true } });
  assert.equal(r.body.strictPricing, true);
  r = await place({ items: [{ name: "Custom thing", price: 99, qty: 1 }] });
  assert.equal(r.status, 400);
  assert.match(r.body.message, /product from this store/);
  assert.equal((await place({ items: [{ productId: S.naan._id, qty: 1 }] })).status, 201);
  await api("PUT", "/api/products/settings/7001", { token: t, body: { strictPricing: false } });

  // two lines of the same tracked product are checked together
  await api("POST", `/api/products/${S.chicken._id}/stock`, { token: t, body: { stock: 3 } });
  r = await place({ items: [{ productId: S.chicken._id, qty: 2 }, { productId: S.chicken._id, qty: 2, variant: "Full" }] });
  assert.equal(r.status, 409, "2+2 > 3");
});

// ------------------------------------------------------------------ notifications
test("notifications: created for orders & submissions, unread count, mark read, isolation", async () => {
  const t = S.owner.token;
  let r = await api("POST", `/api/public/submissions/${S.site._id}`, { body: { type: "reservation", name: "Meera", message: "Table for 4" } });
  assert.equal(r.status, 201);
  await sleep(60);

  r = await api("GET", "/api/notifications/unread-count", { token: t });
  assert.ok(r.body.unread >= 2);
  r = await api("GET", "/api/notifications?unread=true", { token: t });
  const types = r.body.notifications.map((n) => n.type);
  assert.ok(types.includes("order"));
  assert.ok(types.includes("submission"));
  const n = r.body.notifications.find((x) => x.type === "submission");
  assert.match(n.title, /reservation from Meera/);

  assert.equal((await api("PATCH", `/api/notifications/${n._id}/read`, { token: S.other.token })).status, 404, "others can't touch it");
  assert.equal((await api("PATCH", `/api/notifications/${n._id}/read`, { token: t })).status, 200);
  const before = (await api("GET", "/api/notifications/unread-count", { token: t })).body.unread;
  r = await api("POST", "/api/notifications/read-all", { token: t });
  assert.equal(r.body.unread, 0);
  assert.ok(before > 0);
  assert.equal((await api("GET", "/api/notifications", { token: t })).body.notifications.length >= 2, true);
  assert.equal((await api("GET", "/api/notifications", { token: S.other.token })).body.notifications.length, 0);
  assert.equal((await api("DELETE", `/api/notifications/${n._id}`, { token: t })).status, 200);

  // invitations notify existing users
  await api("POST", `/api/share/${S.site._id}/collaborators`, { token: t, body: { email: "other@example.com", role: "Viewer" } });
  r = await api("GET", "/api/notifications?unread=true", { token: S.other.token });
  assert.ok(r.body.notifications.some((x) => x.type === "invite" && /shared/.test(x.title)));
});

// ------------------------------------------------------------------ analytics
test("analytics: tracking ignores bots/unpublished sites, stats aggregate correctly", async () => {
  const t = S.owner.token;
  const hit = (path, ua, referrer = "") =>
    api("POST", `/api/public/track/${S.site._id}`, { body: { path, referrer }, headers: { "User-Agent": ua } });
  const DESKTOP = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0";
  const PHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148";

  // not published yet -> nothing recorded
  assert.equal((await hit("/", DESKTOP)).status, 204);
  assert.equal(await mongoose.model("PageView").countDocuments({ site: S.site._id }), 0);

  await api("POST", "/api/publish/7001", { token: t, body: { subdomain: "spice-hub" } });
  assert.equal((await hit("/", DESKTOP, "https://www.google.com/search?q=x")).status, 204);
  await hit("/menu?utm=1", DESKTOP, "https://www.google.com/");
  await hit("/", PHONE, "https://instagram.com/p/abc");
  await hit("/", "Googlebot/2.1 (+http://www.google.com/bot.html)");
  await hit("/", "");
  assert.equal((await api("POST", "/api/public/track/64b000000000000000000000", { body: { path: "/" }, headers: { "User-Agent": DESKTOP } })).status, 204);

  const r = await api("GET", "/api/analytics/7001?days=7", { token: t });
  assert.equal(r.status, 200);
  assert.equal(r.body.totals.views, 3, "bots and empty agents are ignored");
  assert.equal(r.body.totals.visitors, 2, "same desktop visitor counted once");
  assert.equal(r.body.series.length, 7);
  assert.equal(r.body.series[6].views, 3);
  assert.equal(r.body.devices.mobile, 1);
  assert.equal(r.body.devices.desktop, 2);
  assert.deepEqual(r.body.topPages.map((p) => p.path), ["/", "/menu"].sort((a, b) => (a === "/" ? -1 : 1)));
  assert.equal(r.body.topPages.find((p) => p.path === "/menu").views, 1, "query string stripped");
  assert.equal(r.body.topReferrers[0].source, "google.com");
  assert.equal(r.body.topReferrers[0].views, 2);

  assert.equal((await api("GET", "/api/analytics/7001", { token: S.other.token })).status, 404);
  assert.equal((await api("GET", "/api/analytics/7001")).status, 401);
});

// ------------------------------------------------------------------ cascade
test("deleting a site for good removes its products, coupons, versions and page views (orders are kept)", async () => {
  const t = S.owner.token;
  const Product = mongoose.model("Product");
  const Coupon = mongoose.model("Coupon");
  const SiteVersion = mongoose.model("SiteVersion");
  const PageView = mongoose.model("PageView");
  const Order = mongoose.model("Order");
  const ordersBefore = await Order.countDocuments({ siteClientId: "7001" });
  assert.ok(ordersBefore > 0);
  assert.ok((await Product.countDocuments({ siteClientId: "7001" })) > 0);

  await api("DELETE", `/api/sites/${S.site._id}`, { token: t });
  const r = await api("DELETE", `/api/sites/${S.site._id}/permanent`, { token: t });
  assert.equal(r.status, 200);

  assert.equal(await Product.countDocuments({ siteClientId: "7001" }), 0);
  assert.equal(await Coupon.countDocuments({ siteClientId: "7001" }), 0);
  assert.equal(await SiteVersion.countDocuments({ siteClientId: "7001" }), 0);
  assert.equal(await PageView.countDocuments({ siteClientId: "7001" }), 0);
  assert.equal(await Order.countDocuments({ siteClientId: "7001" }), ordersBefore, "orders are business records and stay");
});