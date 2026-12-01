const asyncHandler = require("express-async-handler");
const Cart = require("../models/Cart");
const { getOrCreateGuestKey } = require("../utils/cookies");

function resolveCartOwner(req, res) {
  if (req.user && req.user._id) {
    return { ownerKey: `user:${req.user._id}`, user: req.user._id, expiresAt: null };
  }
  const guestId = getOrCreateGuestKey(req, res);
  return { ownerKey: `guest:${guestId}`, user: null, expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) };
}

function sanitizeItems(rawItems) {
  if (!Array.isArray(rawItems)) return [];
  return rawItems
    .slice(0, 100)
    .filter((i) => i && i.name !== undefined)
    .map((i, idx) => ({
      id: String(i.id || i._id || `item_${idx}`),
      name: String(i.name || "Item").slice(0, 240),
      price: Math.max(0, Number(i.price) || 0),
      qty: Math.min(999, Math.max(1, parseInt(i.qty || i.quantity || 1, 10) || 1)),
      image: String(i.image || "").slice(0, 600),
      variant: String(i.variant || "").slice(0, 120),
      category: String(i.category || "").slice(0, 100),
      sku: String(i.sku || "").slice(0, 80),
      meta: i.meta && typeof i.meta === "object" ? i.meta : {},
    }));
}

// GET /api/carts/:siteId
const getCart = asyncHandler(async (req, res) => {
  const siteClientId = String(req.params.siteId || "default").trim();
  const { ownerKey } = resolveCartOwner(req, res);
  const cart = await Cart.findOne({ siteClientId, ownerKey }).lean();
  res.json({ success: true, siteId: siteClientId, items: cart ? cart.items : [] });
});

// PUT /api/carts/:siteId   { items: [...] }
const saveCart = asyncHandler(async (req, res) => {
  const siteClientId = String(req.params.siteId || "default").trim();
  const { ownerKey, user, expiresAt } = resolveCartOwner(req, res);
  const items = sanitizeItems(req.body?.items);
  const currency = String(req.body?.currency || "INR").slice(0, 10);

  const cart = await Cart.findOneAndUpdate(
    { siteClientId, ownerKey },
    { $set: { items, user, currency, expiresAt } },
    { upsert: true, new: true }
  );
  res.json({ success: true, siteId: siteClientId, items: cart.items });
});

// DELETE /api/carts/:siteId
const clearCart = asyncHandler(async (req, res) => {
  const siteClientId = String(req.params.siteId || "default").trim();
  const { ownerKey } = resolveCartOwner(req, res);
  await Cart.deleteOne({ siteClientId, ownerKey });
  res.json({ success: true, siteId: siteClientId, items: [] });
});

// POST /api/carts/:siteId/merge-guest
const mergeGuestCart = asyncHandler(async (req, res) => {
  if (!req.user) {
    res.status(401);
    throw new Error("Authentication required to merge guest cart");
  }
  const siteClientId = String(req.params.siteId || "default").trim();
  const guestId = String(req.body?.guestId || "").replace(/[^A-Za-z0-9_-]/g, "");
  if (!guestId) {
    const existing = await Cart.findOne({ siteClientId, ownerKey: `user:${req.user._id}` }).lean();
    return res.json({ success: true, items: existing ? existing.items : [] });
  }

  const guestCart = await Cart.findOne({ siteClientId, ownerKey: `guest:${guestId}` });
  const userCart = await Cart.findOne({ siteClientId, ownerKey: `user:${req.user._id}` });
  if (!guestCart || guestCart.items.length === 0) {
    return res.json({ success: true, items: userCart ? userCart.items : [] });
  }

  const mergedMap = new Map();
  for (const item of (userCart?.items || [])) {
    mergedMap.set(`${item.id}::${item.variant || ""}`, { ...(item.toObject ? item.toObject() : item) });
  }
  for (const gItem of guestCart.items) {
    const k = `${gItem.id}::${gItem.variant || ""}`;
    if (mergedMap.has(k)) {
      mergedMap.get(k).qty = Math.min(999, mergedMap.get(k).qty + gItem.qty);
    } else {
      mergedMap.set(k, gItem.toObject ? gItem.toObject() : gItem);
    }
  }
  const items = Array.from(mergedMap.values());
  const saved = await Cart.findOneAndUpdate(
    { siteClientId, ownerKey: `user:${req.user._id}` },
    { $set: { items, user: req.user._id, expiresAt: null } },
    { upsert: true, new: true }
  );
  await Cart.deleteOne({ _id: guestCart._id });
  res.json({ success: true, items: saved.items });
});

module.exports = { getCart, saveCart, clearCart, mergeGuestCart };

