const mongoose = require("mongoose");
const { Schema } = mongoose;

/** Discount code. siteClientId "" means "valid on all of the owner's sites". */
const schema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    siteClientId: { type: String, default: "" },
    code: { type: String, required: true, uppercase: true, trim: true, maxlength: 40 },
    description: { type: String, default: "", maxlength: 200 },
    type: { type: String, enum: ["percent", "fixed", "free_delivery"], required: true },
    value: { type: Number, default: 0, min: 0 }, // percent (0-100) or amount; ignored for free_delivery
    minSubtotal: { type: Number, default: 0, min: 0 },
    maxDiscount: { type: Number, default: null, min: 0 }, // cap for percent coupons
    startsAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
    usageLimit: { type: Number, default: null, min: 1 }, // total redemptions
    perCustomerLimit: { type: Number, default: null, min: 1 },
    usedCount: { type: Number, default: 0, min: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

schema.index({ owner: 1, siteClientId: 1, code: 1 }, { unique: true });

module.exports = mongoose.model("Coupon", schema);