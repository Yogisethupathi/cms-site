const mongoose = require("mongoose");
const { Schema } = mongoose;

/** A shop / food order placed by a visitor on any published site. */
const itemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", default: null },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    qty: { type: Number, required: true, min: 1, max: 99 },
    variant: { type: String, default: "" },
    image: { type: String, default: "" },
  },
  { _id: false }
);

const orderSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    site: { type: Schema.Types.ObjectId, ref: "Site", required: true },
    siteClientId: { type: String, required: true },
    orderNumber: { type: String, required: true, unique: true },
    customer: {
      name: { type: String, default: "" },
      email: { type: String, default: "", lowercase: true },
      phone: { type: String, default: "" },
      address: { type: String, default: "" },
    },
    items: { type: [itemSchema], validate: (v) => v.length > 0 },
    subtotal: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    couponCode: { type: String, default: "" },
    couponId: { type: Schema.Types.ObjectId, ref: "Coupon", default: null },
    tax: { type: Number, default: 0 },
    deliveryFee: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    currency: { type: String, default: "INR" },
    paymentMethod: { type: String, enum: ["cod", "online"], default: "cod" },
    paymentStatus: { type: String, enum: ["pending", "paid", "failed", "refunded"], default: "pending" },
    status: {
      type: String,
      enum: ["placed", "confirmed", "preparing", "shipped", "delivered", "cancelled"],
      default: "placed",
    },
    payment: {
      provider: { type: String, default: "" },
      providerOrderId: { type: String, default: "" },
      paymentId: { type: String, default: "" },
      paidAt: { type: Date, default: null },
    },
    released: { type: Boolean, default: false }, // stock + coupon already given back
    notes: { type: String, default: "" },
    ip: { type: String, default: "" },
  },
  { timestamps: true }
);

orderSchema.index({ owner: 1, siteClientId: 1, createdAt: -1 });
orderSchema.index({ owner: 1, status: 1, paymentStatus: 1 });
orderSchema.index({ "payment.providerOrderId": 1 });

module.exports = mongoose.model("Order", orderSchema);