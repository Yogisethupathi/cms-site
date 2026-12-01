const mongoose = require("mongoose");
const { Schema } = mongoose;

/** Customer record of the Electronics-store CRM. */
const schema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    customerId: { type: String, required: true }, // e.g. CUST-ELX-101
    name: { type: String, default: "" },
    email: { type: String, default: "", lowercase: true, trim: true },
    phone: { type: String, default: "" },
    tier: { type: String, default: "New Customer" },
    status: { type: String, default: "Active" },
    loyaltyPoints: { type: Number, default: 0 },
    seq: { type: Number, default: 0 }, // display order (higher = first)
    // Full original record (address, notes, devicesRegistered, recentViews...)
    data: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

schema.index({ owner: 1, customerId: 1 }, { unique: true });
schema.index({ owner: 1, email: 1 });
schema.index({ owner: 1, seq: -1 });

module.exports = mongoose.model("ElectroCustomer", schema);