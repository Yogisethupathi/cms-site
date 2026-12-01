const mongoose = require("mongoose");
const { Schema } = mongoose;

/** Order record of the Electronics-store CRM. */
const schema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    orderId: { type: String, required: true }, // e.g. ELX-99421
    customerId: { type: String, default: "", index: true },
    customerName: { type: String, default: "" },
    totalAmount: { type: Number, default: 0 },
    paymentStatus: { type: String, default: "Paid" },
    shippingStatus: { type: String, default: "Processing", index: true },
    placedAt: { type: Date, default: Date.now },
    seq: { type: Number, default: 0 },
    // Full original record (items, serials, tracking, invoice...)
    data: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

schema.index({ owner: 1, orderId: 1 }, { unique: true });
schema.index({ owner: 1, placedAt: -1 });
schema.index({ owner: 1, seq: -1 });

module.exports = mongoose.model("ElectroOrder", schema);