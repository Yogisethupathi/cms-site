const mongoose = require("mongoose");
const { Schema } = mongoose;

/** A sellable item (dish, cake, jewellery piece, gadget...) of one site. */
const variantSchema = new Schema({ name: { type: String, required: true }, price: { type: Number, required: true, min: 0 } }, { _id: false });

const schema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    site: { type: Schema.Types.ObjectId, ref: "Site", required: true },
    siteClientId: { type: String, required: true },
    name: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "", maxlength: 2000 },
    category: { type: String, default: "", maxlength: 100 },
    subcategory: { type: String, default: "", maxlength: 100 },
    brand: { type: String, default: "", maxlength: 100 },
    price: { type: Number, required: true, min: 0, max: 10000000 },
    mrp: { type: Number, default: null, min: 0 },
    discountPercent: { type: Number, default: 0, min: 0, max: 100 },
    compareAtPrice: { type: Number, default: null, min: 0 }, // strike-through "was" price
    image: { type: String, default: "" },
    images: { type: [String], default: [] },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    sku: { type: String, default: "", maxlength: 60 },
    status: { type: String, enum: ["active", "draft"], default: "active", index: true },
    tags: { type: [String], default: [] },
    variants: { type: [variantSchema], default: [] },
    trackStock: { type: Boolean, default: false },
    stock: { type: Number, default: 0, min: 0 },
    available: { type: Boolean, default: true },
    position: { type: Number, default: 0 },

    // Promotional & Deal Visibility Placements
    promotions: {
      dealOfTheDay: { type: Boolean, default: false, index: true },
      whatsHot: { type: Boolean, default: false, index: true },
      latestLaunches: { type: Boolean, default: false, index: true },
      regularProduct: { type: Boolean, default: true },
    },
    dealDetails: {
      discountPercentage: { type: Number, default: 0, min: 0, max: 100 },
      dealPrice: { type: Number, default: 0, min: 0 },
      startDate: { type: Date, default: null },
      expiryDate: { type: Date, default: null },
      dealBadge: { type: String, default: "", maxlength: 100 },
    },
    promotionalBadge: { type: String, default: "", maxlength: 100 },
    displayPriority: { type: Number, default: 0 },
  },
  { timestamps: true }
);

schema.pre("save", function (next) {
  if (this.mrp && this.price && this.mrp > this.price) {
    this.discountPercent = Math.round(((this.mrp - this.price) / this.mrp) * 100);
    if (!this.compareAtPrice) this.compareAtPrice = this.mrp;
  } else if (this.compareAtPrice && this.price && this.compareAtPrice > this.price) {
    if (!this.mrp) this.mrp = this.compareAtPrice;
    this.discountPercent = Math.round(((this.compareAtPrice - this.price) / this.compareAtPrice) * 100);
  }
  if (typeof next === "function") next();
});

schema.index({ site: 1, position: 1, createdAt: 1 });
schema.index({ owner: 1, siteClientId: 1, sku: 1 });

module.exports = mongoose.model("Product", schema);