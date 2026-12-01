const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * Persistent multi-store product & stock registry (replaces marqwon_cms_products_registry).
 */
const inventorySchema = new Schema(
  {
    externalId: { type: String, required: true, unique: true, trim: true, index: true },
    sku: { type: String, required: true, trim: true, maxlength: 80 },
    name: { type: String, required: true, trim: true, maxlength: 220 },
    category: { type: String, default: "General", trim: true, maxlength: 100 },
    websiteId: { type: String, required: true, trim: true, index: true },
    websiteName: { type: String, default: "", trim: true, maxlength: 160 },
    site: { type: Schema.Types.ObjectId, ref: "Site", default: null, index: true },
    owner: { type: Schema.Types.ObjectId, ref: "User", default: null, index: true },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "INR", trim: true, maxlength: 10 },
    stock: { type: Number, required: true, default: 0, min: 0 },
    minStock: { type: Number, default: 5, min: 0 },
    status: {
      type: String,
      enum: ["in_stock", "low_stock", "out_of_stock"],
      default: "in_stock",
      index: true,
    },
    image: { type: String, default: "" },
    description: { type: String, default: "", maxlength: 2000 },
    lastRestocked: { type: String, default: "" },
    restockedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

inventorySchema.index({ websiteId: 1, sku: 1 }, { unique: true });
inventorySchema.index({ websiteId: 1, status: 1 });

inventorySchema.pre("save", function computeStatus(next) {
  const s = Number(this.stock) || 0;
  const min = Number(this.minStock) || 0;
  this.status = s <= 0 ? "out_of_stock" : s <= min ? "low_stock" : "in_stock";
  next();
});

module.exports = mongoose.model("Inventory", inventorySchema);
