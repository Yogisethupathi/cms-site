const mongoose = require("mongoose");
const { Schema } = mongoose;

const orderItemSchema = new Schema(
  {
    name: { type: String, required: true },
    quantity: { type: Number, required: true, default: 1 },
    price: { type: Number, required: true, default: 0 },
    sku: { type: String, default: "" },
    category: { type: String, default: "" },
    image: { type: String, default: "" },
  },
  { _id: false }
);

const cmsOrderSchema = new Schema(
  {
    orderId: {
      type: String,
      required: true,
      index: true,
    },
    websiteId: {
      type: Schema.Types.ObjectId,
      ref: "CMSWebsite",
      required: false,
      index: true,
    },
    websiteExternalId: {
      type: String,
      default: "",
      index: true,
    },
    websiteName: {
      type: String,
      default: "",
    },
    customerName: {
      type: String,
      required: true,
    },
    customerEmail: {
      type: String,
      default: "",
    },
    customerPhone: {
      type: String,
      default: "",
    },
    totalAmount: {
      type: Number,
      required: true,
      default: 0,
    },
    currency: {
      type: String,
      default: "INR",
    },
    paymentMethod: {
      type: String,
      default: "Online Payment",
    },
    paymentStatus: {
      type: String,
      enum: ["paid", "pending", "failed", "refunded"],
      default: "paid",
      index: true,
    },
    fulfillmentStatus: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
        "refunded",
      ],
      default: "processing",
      index: true,
    },
    items: [orderItemSchema],
    deliveryAddress: {
      type: String,
      default: "",
    },
    trackingCarrier: {
      type: String,
      default: "",
    },
    trackingNumber: {
      type: String,
      default: "",
    },
    orderDate: {
      type: Date,
      default: Date.now,
      index: true,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

cmsOrderSchema.index({ websiteId: 1, orderDate: -1 });

module.exports = mongoose.model("CMSOrder", cmsOrderSchema);
