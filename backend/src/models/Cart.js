const mongoose = require("mongoose");
const { Schema } = mongoose;

const cartItemSchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true, maxlength: 240 },
    price: { type: Number, required: true, min: 0 },
    qty: { type: Number, required: true, min: 1, max: 999 },
    image: { type: String, default: "" },
    variant: { type: String, default: "" },
    category: { type: String, default: "" },
    sku: { type: String, default: "" },
    meta: { type: Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

/**
 * Persistent shopping cart per site + user/guest key (replaces sites_clone_cart_<siteId>).
 */
const cartSchema = new Schema(
  {
    siteClientId: { type: String, required: true, trim: true, index: true },
    ownerKey: { type: String, required: true, trim: true, index: true }, // user:<id> | guest:<guestId>
    user: { type: Schema.Types.ObjectId, ref: "User", default: null, index: true },
    items: { type: [cartItemSchema], default: [] },
    currency: { type: String, default: "INR" },
    expiresAt: { type: Date, default: null }, // Optional TTL only for guest carts
  },
  { timestamps: true }
);

cartSchema.index({ siteClientId: 1, ownerKey: 1 }, { unique: true });
cartSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0, partialFilterExpression: { expiresAt: { $type: "date" } } });

module.exports = mongoose.model("Cart", cartSchema);
