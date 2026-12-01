const mongoose = require("mongoose");

const generatedReferralSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    code: { type: String, required: true, uppercase: true, trim: true },
    label: { type: String, default: "Campaign Referral" },
    targetPath: { type: String, default: "/" },
    discountType: { type: String, enum: ["percent", "fixed"], default: "percent" },
    discountValue: { type: Number, default: 15, min: 0 },
    minOrderAmount: { type: Number, default: 0, min: 0 },
    maxDiscountAmount: { type: Number, default: 2000, min: 0 },
    rewardPoints: { type: Number, default: 25, min: 0 },
    maxUses: { type: Number, default: 0, min: 0 },
    uses: { type: Number, default: 0, min: 0 },
    totalDiscountGiven: { type: Number, default: 0, min: 0 },
    active: { type: Boolean, default: true },
    createdAt: { type: String, default: () => new Date().toISOString() },
    lastUsedAt: { type: String, default: "" },
  },
  { _id: false }
);

const customCouponSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    code: { type: String, required: true, uppercase: true, trim: true },
    type: { type: String, enum: ["percent", "fixed"], default: "percent" },
    value: { type: Number, default: 10, min: 0 },
    minOrderAmount: { type: Number, default: 0, min: 0 },
    active: { type: Boolean, default: true },
  },
  { _id: false }
);

const referralTxSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    date: { type: String, required: true },
    type: { type: String, default: "Website Order" },
    code: { type: String, default: "" },
    siteName: { type: String, default: "Storefront" },
    subtotal: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    points: { type: Number, default: 0 },
    cashAmount: { type: Number, default: 0 },
    description: { type: String, default: "" },
  },
  { _id: false }
);

const referralProgramSchema = new mongoose.Schema(
  {
    key: { type: String, default: "global", unique: true, index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
    balance: { type: Number, default: 0 },
    points: { type: Number, default: 0 },
    referralPrefix: { type: String, default: "ZS-" },
    referralHandle: { type: String, default: "YOGI" },
    discountEnabled: { type: Boolean, default: true },
    discountType: { type: String, enum: ["percent", "fixed"], default: "percent" },
    discountValue: { type: Number, default: 15 },
    minOrderAmount: { type: Number, default: 0 },
    maxDiscountAmount: { type: Number, default: 2000 },
    referrerRewardPoints: { type: Number, default: 25 },
    referrerRewardCash: { type: Number, default: 25 },
    customCoupons: { type: [customCouponSchema], default: [] },
    generatedReferrals: { type: [generatedReferralSchema], default: [] },
    history: { type: [referralTxSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ReferralProgram", referralProgramSchema);

