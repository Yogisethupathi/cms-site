const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * Storefront customer profile & portal account state (linked optionally to User and scoped by site).
 */
const customerSchema = new Schema(
  {
    customerId: { type: String, required: true, unique: true, trim: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: "User", default: null, index: true },
    siteClientId: { type: String, default: "global", trim: true, index: true },
    siteName: { type: String, default: "", trim: true },
    domain: { type: String, default: "", trim: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, index: true },
    phone: { type: String, default: "", trim: true, maxlength: 40 },
    company: { type: String, default: "", trim: true, maxlength: 140 },
    tier: { type: String, default: "Store Member", maxlength: 60 },
    initials: { type: String, default: "CU", maxlength: 8 },
    avatarBg: { type: String, default: "from-blue-600 to-indigo-700" },
    status: { type: String, enum: ["active", "inactive", "suspended"], default: "active", index: true },
    joinedDate: { type: String, default: "" },
    activeLocation: { type: Schema.Types.Mixed, default: null },
    addresses: { type: Schema.Types.Mixed, default: [] },
    assignedWebsites: { type: Schema.Types.Mixed, default: [] },
    totalSpend: { type: String, default: "₹0" },
    ordersCount: { type: Number, default: 0 },
    loyaltyPoints: { type: Number, default: 0, min: 0 },
    meta: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

customerSchema.index({ siteClientId: 1, email: 1 }, { unique: true });

customerSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model("Customer", customerSchema);
