const mongoose = require("mongoose");
const { Schema } = mongoose;

const productPackageTransactionSchema = new Schema(
  {
    site: { type: Schema.Types.ObjectId, ref: "Site", required: true, index: true },
    siteClientId: { type: String, required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    transactionId: { type: String, required: true, unique: true },
    targetTier: { type: String, required: true }, // "tier_50", "tier_100", etc.
    targetLimit: { type: Number, required: true }, // 50, 100, etc.
    previousLimit: { type: Number, default: 49 },
    packagePrice: { type: Number, required: true }, // Total price of target package e.g. 1000 or 1500
    creditApplied: { type: Number, default: 0 }, // Previously paid credit e.g. 1000
    amountCharged: { type: Number, required: true }, // Differential price charged e.g. 500
    currency: { type: String, default: "INR" },
    paymentStatus: {
      type: String,
      enum: ["pending", "verified", "failed", "cancelled"],
      default: "pending",
      index: true,
    },
    paymentMethod: { type: String, default: "mock_gateway" },
    gatewayReference: { type: String, default: "" },
    failureReason: { type: String, default: "" },
    verifiedAt: { type: Date, default: null },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

productPackageTransactionSchema.index({ site: 1, createdAt: -1 });

module.exports = mongoose.model("ProductPackageTransaction", productPackageTransactionSchema);

