const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * Persistent customer / storefront wishlists per site + user/guest key
 * (replaces princess_jewels_wishlist and storefront wishlists).
 */
const wishlistSchema = new Schema(
  {
    siteClientId: { type: String, required: true, trim: true, index: true },
    ownerKey: { type: String, required: true, trim: true, index: true }, // user:<id> | guest:<guestId>
    user: { type: Schema.Types.ObjectId, ref: "User", default: null, index: true },
    items: { type: Schema.Types.Mixed, default: {} }, // supports { [itemId]: itemObj } or array
  },
  { timestamps: true, minimize: false }
);

wishlistSchema.index({ siteClientId: 1, ownerKey: 1 }, { unique: true });

module.exports = mongoose.model("Wishlist", wishlistSchema);
