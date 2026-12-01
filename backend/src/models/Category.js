const mongoose = require("mongoose");
const { Schema } = mongoose;

const subcategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { type: String, trim: true, lowercase: true, default: "" },
  },
  { _id: true }
);

const categorySchema = new Schema(
  {
    site: { type: Schema.Types.ObjectId, ref: "Site", required: true, index: true },
    siteClientId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { type: String, trim: true, lowercase: true, default: "" },
    image: { type: String, default: "" },
    displayOrder: { type: Number, default: 0 },
    isEnabled: { type: Boolean, default: true, index: true },
    showOnHome: { type: Boolean, default: true },
    subcategories: { type: [subcategorySchema], default: [] },
  },
  { timestamps: true }
);

categorySchema.pre("validate", function (next) {
  if (this.name && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
  if (Array.isArray(this.subcategories)) {
    this.subcategories.forEach((sub) => {
      if (sub.name && !sub.slug) {
        sub.slug = sub.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
      }
    });
  }
  if (typeof next === "function") next();
});

categorySchema.index({ site: 1, displayOrder: 1, createdAt: 1 });
categorySchema.index({ site: 1, slug: 1 }, { unique: true });
categorySchema.index({ siteClientId: 1, isEnabled: 1 });

module.exports = mongoose.model("Category", categorySchema);

