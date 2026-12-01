const asyncHandler = require("express-async-handler");
const Wishlist = require("../models/Wishlist");
const { getOrCreateGuestKey } = require("../utils/cookies");

function resolveOwner(req, res) {
  if (req.user && req.user._id) {
    return { ownerKey: `user:${req.user._id}`, user: req.user._id };
  }
  const guestId = getOrCreateGuestKey(req, res);
  return { ownerKey: `guest:${guestId}`, user: null };
}

// GET /api/wishlists/:siteId
const getWishlist = asyncHandler(async (req, res) => {
  const siteClientId = String(req.params.siteId || "default").trim();
  const { ownerKey } = resolveOwner(req, res);
  const doc = await Wishlist.findOne({ siteClientId, ownerKey }).lean();
  res.json({ success: true, siteId: siteClientId, items: doc ? doc.items : {} });
});

// PUT /api/wishlists/:siteId   { items }
const saveWishlist = asyncHandler(async (req, res) => {
  const siteClientId = String(req.params.siteId || "default").trim();
  const { ownerKey, user } = resolveOwner(req, res);
  const items = req.body?.items !== undefined ? req.body.items : {};
  const doc = await Wishlist.findOneAndUpdate(
    { siteClientId, ownerKey },
    { $set: { items, user } },
    { upsert: true, new: true }
  );
  res.json({ success: true, siteId: siteClientId, items: doc.items });
});

// POST /api/wishlists/:siteId/toggle   { itemId, item? }
const toggleWishlistItem = asyncHandler(async (req, res) => {
  const siteClientId = String(req.params.siteId || "default").trim();
  const itemId = String(req.body?.itemId || req.body?.id || "").trim();
  if (!itemId) {
    res.status(400);
    throw new Error("itemId is required");
  }
  const { ownerKey, user } = resolveOwner(req, res);
  const existing = await Wishlist.findOne({ siteClientId, ownerKey });
  const currentMap =
    existing && existing.items && typeof existing.items === "object" && !Array.isArray(existing.items)
      ? { ...existing.items }
      : {};

  let saved;
  if (currentMap[itemId]) {
    delete currentMap[itemId];
    saved = false;
  } else {
    currentMap[itemId] = req.body?.item || true;
    saved = true;
  }

  const doc = await Wishlist.findOneAndUpdate(
    { siteClientId, ownerKey },
    { $set: { items: currentMap, user } },
    { upsert: true, new: true }
  );
  res.json({ success: true, saved, siteId: siteClientId, items: doc.items });
});

module.exports = { getWishlist, saveWishlist, toggleWishlistItem };

