/**
 * Tests for: publishing, submissions inbox, sharing/collaborators, orders + payments,
 * e-mail and password reset.
 */
require("dotenv").config();
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret-test-secret-test-secret-123";
process.env.AUTH_RATE_LIMIT = "1000";
process.env.PUBLIC_FORM_RATE_LIMIT = "1000";
process.env.PUBLIC_ORDER_RATE_LIMIT = "1000";

const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("crypto");
const mongoose = require("mongoose");

const app = require("../src/app");
const { outbox } = require("../src/services/mailer");

let server, base;
const DB = `cms_test_extra_${Date.now()}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const realFetch = global.fetch;

async function api(method, path, { token, body, raw, headers = {} } = {}) {
  const res = await realFetch(base + path, {
    method,
    headers: { ...(body && typeof body === "object" ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
    body: body === undefined ? undefined : typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body),
  });
  if (raw) return res;
  let json = null;
  try {
    json = await res.json();
  } catch (e) {}
  return { status: res.status, body: json };
}

const register = async (name, email, password = "secret123") => (await api("POST", "/api/auth/register", { body: { name, email, password } })).body;
const mailTo = (email) => outbox.filter((m) => m.to === email);

const S = {};

test.before(async () => {
  await mongoose.connect(process.env.MONGO_URI, { dbName: DB });
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  await new Promise((r) => (server = app.listen(0, r)));
  base = `http://127.0.0.1:${server.address().port}`;

  S.alice = await register("Alice", "alice@example.com"); // first user = super admin, but acts as a normal site owner here
  S.bob = await register("Bob", "bob@example.com");
  let r = await api("POST", "/api/sites", { token: S.alice.token, body: { title: "Alice Cafe", clientId: "5001" } });
  S.site = r.body.site;
  r = await api("POST", "/api/sites", { token: S.bob.token, body: { title: "Bob Shop", clientId: "6001" } });
  S.bobSite = r.body.site;
});

test.after(async () => {
  await mongoose.connection.dropDatabase().catch(() => {});
  await mongoose.disconnect();
  server.close();
});

// ------------------------------------------------------------------ publishing
test("publish: subdomain rules, uniqueness, snapshot freezing, unpublish, trash", async () => {
  const t = S.alice.token;
  let r = await api("GET", "/api/publish/subdomain/www/available", { token: t });
  assert.equal(r.body.available, false, "reserved name");
  r = await api("GET", "/api/publish/subdomain/a/available", { token: t });
  assert.equal(r.body.available, false, "too short");
  r = await api("GET", "/api/publish/subdomain/-bad-/available", { token: t });
  assert.equal(r.body.available, false);
  r = await api("GET", "/api/publish/subdomain/alice-cafe/available", { token: t });
  assert.equal(r.body.available, true);

  r = await api("POST", `/api/publish/${S.site._id}`, { token: t, body: { subdomain: "UPPER_case" } });
  assert.equal(r.status, 400);

  // content + a per-site setting, then publish by clientId
  await api("PUT", `/api/sites/${S.site._id}`, { token: t, body: { pageTitle: "Welcome v1", blocks: [{ id: 1, type: "text", content: "v1" }] } });
  await api("POST", "/api/sync/changes", { token: t, body: { changes: [{ op: "set", key: "sites_clone_theme_font_5001", value: "lora" }] } });
  r = await api("POST", "/api/publish/5001", { token: t, body: { subdomain: "alice-cafe" } });
  assert.equal(r.status, 200);
  assert.equal(r.body.site.isPublished, true);
  assert.equal(r.body.subdomainUrl, "https://alice-cafe.sitesapp.io");

  // taken for others, still fine for the owner
  r = await api("GET", "/api/publish/subdomain/alice-cafe/available", { token: S.bob.token });
  assert.equal(r.body.available, false);
  r = await api("GET", `/api/publish/subdomain/alice-cafe/available?siteId=${S.site._id}`, { token: t });
  assert.equal(r.body.available, true);
  r = await api("POST", `/api/publish/${S.bobSite._id}`, { token: S.bob.token, body: { subdomain: "alice-cafe" } });
  assert.equal(r.status, 409);

  // public view
  r = await api("GET", "/api/public/sites/by-subdomain/alice-cafe");
  assert.equal(r.status, 200);
  assert.equal(r.body.site.pageTitle, "Welcome v1");
  assert.equal(r.body.site.settings.theme_font, "lora");
  assert.equal(r.body.site.owner, undefined);
  r = await api("GET", `/api/public/sites/${S.site._id}`);
  assert.equal(r.status, 200);

  // edits after publishing are NOT public until republished
  await api("PUT", `/api/sites/${S.site._id}`, { token: t, body: { pageTitle: "Welcome v2 (draft)" } });
  r = await api("GET", "/api/public/sites/by-subdomain/alice-cafe");
  assert.equal(r.body.site.pageTitle, "Welcome v1");
  await api("POST", `/api/publish/${S.site._id}`, { token: t, body: {} }); // subdomain is remembered
  r = await api("GET", "/api/public/sites/by-subdomain/alice-cafe");
  assert.equal(r.body.site.pageTitle, "Welcome v2 (draft)");

  r = await api("GET", `/api/publish/${S.site._id}`, { token: t });
  assert.equal(r.body.isPublished, true);

  // other users can't publish my site
  r = await api("POST", `/api/publish/${S.site._id}`, { token: S.bob.token, body: { subdomain: "stolen-site" } });
  assert.equal(r.status, 404);

  // unpublish
  await api("POST", `/api/publish/${S.site._id}/unpublish`, { token: t });
  assert.equal((await api("GET", "/api/public/sites/by-subdomain/alice-cafe")).status, 404);
  await api("POST", `/api/publish/${S.site._id}`, { token: t, body: {} });
  assert.equal((await api("GET", "/api/public/sites/by-subdomain/alice-cafe")).status, 200);

  // trashing hides it
  await api("DELETE", `/api/sites/${S.site._id}`, { token: t });
  assert.equal((await api("GET", "/api/public/sites/by-subdomain/alice-cafe")).status, 404);
  await api("POST", `/api/sites/${S.site._id}/restore`, { token: t });
  assert.equal((await api("GET", "/api/public/sites/by-subdomain/alice-cafe")).status, 200);
});

test("publish: custom domain + DNS verification endpoint", async () => {
  const t = S.alice.token;
  let r = await api("POST", `/api/publish/${S.site._id}`, { token: t, body: { subdomain: "alice-cafe", customDomain: "https://Alice-Cafe.com/" } });
  assert.equal(r.body.site.customDomain, "alice-cafe.com");
  assert.equal(r.body.site.domainVerified, false);
  r = await api("GET", "/api/public/sites/by-domain/alice-cafe.com");
  assert.equal(r.status, 200);

  r = await api("POST", `/api/publish/${S.bobSite._id}`, { token: S.bob.token, body: { subdomain: "bob-shop", customDomain: "alice-cafe.com" } });
  assert.equal(r.status, 409);

  delete process.env.PLATFORM_CNAME_TARGET;
  delete process.env.PLATFORM_IPS;
  r = await api("POST", `/api/publish/${S.site._id}/verify-domain`, { token: t });
  assert.equal(r.body.configured, false);

  process.env.PLATFORM_CNAME_TARGET = "sites.example.test";
  r = await api("POST", `/api/publish/${S.site._id}/verify-domain`, { token: t });
  assert.equal(r.body.configured, true);
  assert.equal(r.body.verified, false, "a domain that doesn't resolve is not verified");
  delete process.env.PLATFORM_CNAME_TARGET;

  // a site without a custom domain can't be verified
  r = await api("POST", `/api/publish/${S.bobSite._id}/verify-domain`, { token: S.bob.token });
  assert.equal(r.status, 400);
});

// ------------------------------------------------------------------ submissions
test("submissions: public intake, spam protection, owner inbox", async () => {
  const sid = S.site._id;
  outbox.length = 0;
  let r = await api("POST", `/api/public/submissions/${sid}`, {
    body: { type: "reservation", name: "Ravi", phone: "9999900000", email: "ravi@x.in", data: { guests: 4, date: "2026-12-24", $bad: 1, "a.b": 2 } },
  });
  assert.equal(r.status, 201);
  await sleep(80);
  const note = mailTo("alice@example.com").find((m) => /New reservation/.test(m.subject));
  assert.ok(note, "owner is notified by e-mail");
  assert.match(note.text, /guests: 4/);

  r = await api("POST", `/api/public/submissions/${sid}`, { body: { type: "reservation", name: "Bot", website: "http://spam" } });
  assert.equal(r.status, 201, "honeypot looks successful to bots");
  r = await api("POST", `/api/public/submissions/${sid}`, { body: { type: "contact", email: "not-an-email", message: "x" } });
  assert.equal(r.status, 400);
  r = await api("POST", `/api/public/submissions/${sid}`, { body: {} });
  assert.equal(r.status, 400, "empty");
  r = await api("POST", `/api/public/submissions/64b000000000000000000000`, { body: { name: "x" } });
  assert.equal(r.status, 404);

  r = await api("POST", `/api/public/submissions/${sid}`, { body: { type: "newsletter", email: "Fan@X.in" } });
  assert.equal(r.status, 201);
  r = await api("POST", `/api/public/submissions/${sid}`, { body: { type: "newsletter", email: "fan@x.in" } });
  assert.equal(r.body.id, "existing", "newsletter de-duplicates");
  r = await api("POST", `/api/public/submissions/${sid}`, { body: { type: "newsletter" } });
  assert.equal(r.status, 400, "newsletter needs an email");
  await api("POST", `/api/public/submissions/${sid}`, { body: { type: "franchise", name: "Mehta", message: "Interested in Pune" } });

  const t = S.alice.token;
  r = await api("GET", "/api/submissions", { token: t });
  assert.equal(r.body.total, 3);
  const res1 = r.body.submissions.find((x) => x.type === "reservation");
  assert.equal(res1.data.guests, 4);
  assert.equal(res1.data.$bad, undefined, "$ keys stripped");
  assert.equal(res1.status, "new");

  r = await api("GET", "/api/submissions?type=franchise", { token: t });
  assert.equal(r.body.total, 1);
  r = await api("GET", "/api/submissions?q=ravi", { token: t });
  assert.equal(r.body.total, 1);
  r = await api("GET", `/api/submissions?siteId=${sid}`, { token: t });
  assert.equal(r.body.total, 3);
  r = await api("GET", "/api/submissions/stats", { token: t });
  assert.equal(r.body.unread, 3);
  assert.equal(r.body.byType.newsletter, 1);

  r = await api("PATCH", `/api/submissions/${res1._id}`, { token: t, body: { status: "confirmed", note: "Table 7" } });
  assert.equal(r.body.submission.status, "confirmed");
  r = await api("PATCH", `/api/submissions/${res1._id}`, { token: t, body: { status: "weird" } });
  assert.equal(r.status, 400);

  r = await api("GET", "/api/submissions/export.csv?type=reservation", { token: t, raw: true });
  const csv = await r.text();
  assert.match(csv, /Ravi/);
  assert.doesNotMatch(csv, /Mehta/);

  // isolation + permissions
  r = await api("GET", "/api/submissions", { token: S.bob.token });
  assert.equal(r.body.total, 0);
  r = await api("PATCH", `/api/submissions/${res1._id}`, { token: S.bob.token, body: { status: "done" } });
  assert.equal(r.status, 404);
  r = await api("DELETE", `/api/submissions/${res1._id}`, { token: t });
  assert.equal(r.status, 200);
  r = await api("GET", "/api/submissions/stats", { token: t });
  assert.equal(r.body.total, 2);
});

// ------------------------------------------------------------------ sharing
test("share: invites, pending->active on sign-up, roles, shared-with-me, general access", async () => {
  const t = S.alice.token;
  outbox.length = 0;
  let r = await api("POST", `/api/share/${S.site._id}/collaborators`, { token: t, body: { email: "bob@example.com", role: "Editor" } });
  assert.equal(r.status, 201);
  assert.equal(r.body.collaborator.status, "active", "existing user is linked at once");
  const bobCollab = r.body.collaborator;
  await sleep(60);
  assert.ok(mailTo("bob@example.com").some((m) => /invited you/.test(m.subject)));

  r = await api("POST", `/api/share/${S.site._id}/collaborators`, { token: t, body: { email: "carol@example.com", role: "Viewer" } });
  assert.equal(r.body.collaborator.status, "pending");
  const carolCollab = r.body.collaborator;

  r = await api("POST", `/api/share/${S.site._id}/collaborators`, { token: t, body: { email: "bob@example.com", role: "Viewer" } });
  assert.equal(r.status, 409);
  r = await api("POST", `/api/share/${S.site._id}/collaborators`, { token: t, body: { email: "alice@example.com" } });
  assert.equal(r.status, 400, "can't invite yourself");
  r = await api("POST", `/api/share/${S.site._id}/collaborators`, { token: t, body: { email: "nope", role: "Viewer" } });
  assert.equal(r.status, 400);
  r = await api("POST", `/api/share/${S.site._id}/collaborators`, { token: t, body: { email: "x@y.com", role: "Boss" } });
  assert.equal(r.status, 400);

  r = await api("GET", `/api/share/${S.site._id}`, { token: t });
  assert.equal(r.body.collaborators.length, 2);
  r = await api("GET", `/api/share/${S.site._id}`, { token: S.bob.token });
  assert.equal(r.status, 404, "only the owner manages sharing");

  // Bob (Editor) sees and edits Alice's site
  r = await api("GET", "/api/share/shared-with-me", { token: S.bob.token });
  assert.equal(r.body.sites.length, 1);
  assert.equal(r.body.sites[0].role, "Editor");
  r = await api("PUT", `/api/share/shared-with-me/${S.site._id}`, { token: S.bob.token, body: { pageTitle: "Edited by Bob", owner: "hack" } });
  assert.equal(r.status, 200);
  r = await api("GET", `/api/sites/${S.site._id}`, { token: t });
  assert.equal(r.body.site.pageTitle, "Edited by Bob");
  assert.equal(String(r.body.site.owner), String(S.alice.user._id), "owner can't be changed");

  // Carol signs up later -> pending invite becomes active, role Viewer = read only
  S.carol = await register("Carol", "carol@example.com");
  r = await api("GET", "/api/share/shared-with-me", { token: S.carol.token });
  assert.equal(r.body.sites.length, 1);
  r = await api("GET", `/api/share/shared-with-me/${S.site._id}`, { token: S.carol.token });
  assert.equal(r.body.role, "Viewer");
  r = await api("PUT", `/api/share/shared-with-me/${S.site._id}`, { token: S.carol.token, body: { pageTitle: "no" } });
  assert.equal(r.status, 403);
  // people without access
  r = await api("GET", `/api/share/shared-with-me/${S.bobSite._id}`, { token: S.carol.token });
  assert.equal(r.status, 404);

  // role changes + removal
  r = await api("PATCH", `/api/share/${S.site._id}/collaborators/${carolCollab.id}`, { token: t, body: { role: "Editor" } });
  assert.equal(r.body.collaborator.role, "Editor");
  r = await api("PUT", `/api/share/shared-with-me/${S.site._id}`, { token: S.carol.token, body: { pageTitle: "Carol now edits" } });
  assert.equal(r.status, 200);
  r = await api("DELETE", `/api/share/${S.site._id}/collaborators/${bobCollab.id}`, { token: t });
  assert.equal(r.status, 200);
  r = await api("GET", `/api/share/shared-with-me/${S.site._id}`, { token: S.bob.token });
  assert.equal(r.status, 404, "access revoked");

  // general access
  r = await api("GET", `/api/share/link/${S.site._id}`);
  assert.equal(r.status, 404, "restricted by default");
  r = await api("PUT", `/api/share/${S.site._id}/access`, { token: t, body: { visibility: "Anyone with the link", linkRole: "Viewer" } });
  assert.equal(r.body.access.visibility, "anyone_with_link");
  r = await api("GET", `/api/share/link/${S.site._id}`);
  assert.equal(r.status, 200);
  assert.equal(r.body.role, "Viewer");
  assert.equal(r.body.site.owner, undefined);
  r = await api("PUT", `/api/share/${S.site._id}/access`, { token: t, body: { visibility: "Restricted" } });
  assert.equal((await api("GET", `/api/share/link/${S.site._id}`)).status, 404);
  r = await api("PUT", `/api/share/${S.site._id}/access`, { token: t, body: { visibility: "galaxy" } });
  assert.equal(r.status, 400);
});

// ------------------------------------------------------------------ orders
test("orders: COD flow, totals computed on the server, owner dashboard", async () => {
  const sid = S.site._id;
  outbox.length = 0;
  const good = { items: [{ name: "Masala Dosa", price: 120, qty: 2 }, { name: "Filter Coffee", price: 60.5, qty: 1, variant: "Large" }], customer: { name: "Ravi", phone: "9999900000", email: "ravi@x.in", address: "12 MG Road" }, paymentMethod: "cod", taxRate: 0.05, deliveryFee: 30 };
  let r = await api("POST", `/api/public/orders/${sid}`, { body: good });
  assert.equal(r.status, 201);
  assert.equal(r.body.total, 300.5 + 15.03 + 30 > 0 ? 345.53 : 0);
  assert.match(r.body.orderNumber, /^ORD-/);
  assert.equal(r.body.checkout, null);
  await sleep(80);
  assert.ok(mailTo("ravi@x.in").some((m) => /Your order/.test(m.subject)), "customer confirmation");
  assert.ok(mailTo("alice@example.com").some((m) => /New order/.test(m.subject)), "owner notification");

  // validation
  r = await api("POST", `/api/public/orders/${sid}`, { body: { ...good, items: [] } });
  assert.equal(r.status, 400);
  r = await api("POST", `/api/public/orders/${sid}`, { body: { ...good, items: [{ name: "x", price: -5, qty: 1 }] } });
  assert.equal(r.status, 400);
  r = await api("POST", `/api/public/orders/${sid}`, { body: { ...good, items: [{ name: "x", price: 5, qty: 500 }] } });
  assert.equal(r.status, 400);
  r = await api("POST", `/api/public/orders/${sid}`, { body: { ...good, customer: { name: "" } } });
  assert.equal(r.status, 400);
  r = await api("POST", `/api/public/orders/${sid}`, { body: { ...good, paymentMethod: "online" } });
  assert.equal(r.status, 400, "online payment unavailable without Razorpay keys");

  const t = S.alice.token;
  r = await api("GET", "/api/orders", { token: t });
  assert.equal(r.body.total, 1);
  const order = r.body.orders[0];
  assert.equal(order.paymentStatus, "pending");
  assert.equal(order.items[1].variant, "Large");

  r = await api("GET", `/api/orders/${order._id}`, { token: S.bob.token });
  assert.equal(r.status, 404, "other owners can't read it");

  r = await api("PATCH", `/api/orders/${order._id}/status`, { token: t, body: { status: "preparing" } });
  assert.equal(r.body.order.status, "preparing");
  r = await api("PATCH", `/api/orders/${order._id}/status`, { token: t, body: { status: "flying" } });
  assert.equal(r.status, 400);
  r = await api("PATCH", `/api/orders/${order._id}/status`, { token: t, body: { status: "delivered" } });
  assert.equal(r.body.order.paymentStatus, "paid", "COD becomes paid on delivery");

  r = await api("GET", "/api/orders/stats", { token: t });
  assert.equal(r.body.stats.totalOrders, 1);
  assert.equal(r.body.stats.revenue, 345.53);
  r = await api("GET", "/api/orders?status=delivered&q=ravi", { token: t });
  assert.equal(r.body.total, 1);
  r = await api("GET", "/api/orders/export.csv", { token: t, raw: true });
  assert.match(await r.text(), /ORD-/);
});

test("orders: Razorpay checkout, signature verification and webhook", async () => {
  process.env.RAZORPAY_KEY_ID = "rzp_test_key";
  process.env.RAZORPAY_KEY_SECRET = "secret_for_tests";
  process.env.RAZORPAY_WEBHOOK_SECRET = "webhook_secret_for_tests";
  // Fake the Razorpay API; everything else goes to the real fetch
  let rpCounter = 0;
  global.fetch = (url, opts) =>
    String(url).includes("api.razorpay.com")
      ? Promise.resolve(new Response(JSON.stringify({ id: `order_RP${++rpCounter}`, amount: JSON.parse(opts.body).amount, currency: "INR" }), { status: 200 }))
      : realFetch(url, opts);

  try {
    const sid = S.site._id;
    const body = { items: [{ name: "Thali", price: 250, qty: 2 }], customer: { name: "Asha", phone: "8888800000", email: "asha@x.in" }, paymentMethod: "online" };
    let r = await api("POST", `/api/public/orders/${sid}`, { body });
    assert.equal(r.status, 201);
    assert.equal(r.body.checkout.razorpayOrderId, "order_RP1");
    const rp1 = r.body.checkout.razorpayOrderId;
    assert.equal(r.body.checkout.amount, 50000, "amount in paise");
    assert.equal(r.body.checkout.keyId, "rzp_test_key");
    const num = r.body.orderNumber;

    // wrong signature
    r = await api("POST", `/api/public/orders/${sid}/${num}/verify-payment`, { body: { razorpay_order_id: rp1, razorpay_payment_id: "pay_1", razorpay_signature: "deadbeef" } });
    assert.equal(r.status, 400);
    r = await api("GET", "/api/orders?paymentStatus=failed", { token: S.alice.token });
    assert.equal(r.body.total, 1);

    // a new order, correct signature
    r = await api("POST", `/api/public/orders/${sid}`, { body });
    const num2 = r.body.orderNumber;
    const rp2 = r.body.checkout.razorpayOrderId;
    const sig = crypto.createHmac("sha256", "secret_for_tests").update(`${rp2}|pay_77`).digest("hex");
    r = await api("POST", `/api/public/orders/${sid}/${num2}/verify-payment`, { body: { razorpay_order_id: rp2, razorpay_payment_id: "pay_77", razorpay_signature: sig } });
    assert.equal(r.status, 200);
    assert.equal(r.body.paymentStatus, "paid");
    // someone else's payment id can't be replayed on another order
    r = await api("POST", `/api/public/orders/${sid}/${num}/verify-payment`, { body: { razorpay_order_id: "order_OTHER", razorpay_payment_id: "pay_77", razorpay_signature: sig } });
    assert.equal(r.status, 400);

    // webhook: raw body signature
    r = await api("POST", `/api/public/orders/${sid}`, { body });
    const num3 = r.body.orderNumber;
    const ownerView = await api("GET", `/api/orders?q=${num3}`, { token: S.alice.token });
    const pendingOrder = ownerView.body.orders[0];
    assert.equal(pendingOrder.paymentStatus, "pending");

    const event = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { id: "pay_wh1", order_id: pendingOrder.payment.providerOrderId } } } });
    const bad = await api("POST", "/api/webhooks/razorpay", { body: event, headers: { "Content-Type": "application/json", "x-razorpay-signature": "nope" } });
    assert.equal(bad.status, 400);
    const goodSig = crypto.createHmac("sha256", "webhook_secret_for_tests").update(event).digest("hex");
    const ok = await api("POST", "/api/webhooks/razorpay", { body: event, headers: { "Content-Type": "application/json", "x-razorpay-signature": goodSig } });
    assert.equal(ok.status, 200);
    r = await api("GET", `/api/orders/${pendingOrder._id}`, { token: S.alice.token });
    assert.equal(r.body.order.paymentStatus, "paid");
    assert.equal(r.body.order.payment.paymentId, "pay_wh1");
  } finally {
    global.fetch = realFetch;
    delete process.env.RAZORPAY_KEY_ID;
    delete process.env.RAZORPAY_KEY_SECRET;
    delete process.env.RAZORPAY_WEBHOOK_SECRET;
  }
});

// ------------------------------------------------------------------ password reset
test("password reset: e-mailed link, one-time token, expiry and session invalidation", async () => {
  outbox.length = 0;
  let r = await api("POST", "/api/auth/forgot-password", { body: { email: "ghost@nowhere.io" } });
  assert.equal(r.status, 200, "same answer for unknown e-mails");
  await sleep(50);
  assert.equal(outbox.length, 0);

  const oldToken = (await api("POST", "/api/auth/login", { body: { email: "bob@example.com", password: "secret123" } })).body.token;
  r = await api("POST", "/api/auth/forgot-password", { body: { email: "BOB@example.com" } });
  assert.equal(r.status, 200);
  await sleep(80);
  const mail = mailTo("bob@example.com").find((m) => /Reset your password/.test(m.subject));
  assert.ok(mail, "reset mail sent");
  const token = /token=([0-9a-f]{64})/.exec(mail.text)[1];

  r = await api("POST", "/api/auth/reset-password", { body: { email: "bob@example.com", token: "f".repeat(64), password: "brandnew1" } });
  assert.equal(r.status, 400);
  r = await api("POST", "/api/auth/reset-password", { body: { email: "bob@example.com", token, password: "123" } });
  assert.equal(r.status, 400, "weak password");
  r = await api("POST", "/api/auth/reset-password", { body: { email: "carol@example.com", token, password: "brandnew1" } });
  assert.equal(r.status, 400, "token is tied to the e-mail");

  r = await api("POST", "/api/auth/reset-password", { body: { email: "bob@example.com", token, password: "brandnew1" } });
  assert.equal(r.status, 200);
  assert.ok(r.body.token);
  assert.equal((await api("GET", "/api/auth/me", { token: oldToken })).status, 401, "old sessions end");
  assert.equal((await api("POST", "/api/auth/login", { body: { email: "bob@example.com", password: "secret123" } })).status, 401);
  assert.equal((await api("POST", "/api/auth/login", { body: { email: "bob@example.com", password: "brandnew1" } })).status, 200);

  r = await api("POST", "/api/auth/reset-password", { body: { email: "bob@example.com", token, password: "another123" } });
  assert.equal(r.status, 400, "token works only once");

  // expired token
  await api("POST", "/api/auth/forgot-password", { body: { email: "bob@example.com" } });
  await sleep(80);
  const t2 = /token=([0-9a-f]{64})/.exec(mailTo("bob@example.com").filter((m) => /Reset your password/.test(m.subject)).pop().text)[1];
  await mongoose.model("User").updateOne({ email: "bob@example.com" }, { $set: { passwordResetExpires: new Date(Date.now() - 1000) } });
  r = await api("POST", "/api/auth/reset-password", { body: { email: "bob@example.com", token: t2, password: "another123" } });
  assert.equal(r.status, 400, "expired");
});
