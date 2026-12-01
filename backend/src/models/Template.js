const mongoose = require("mongoose");
const { Schema } = mongoose;
const { Mixed } = Schema.Types;

/**
 * The template catalog shown on the Home page and in the editor's Themes tab.
 *   kind "home"    = a starter site the user can create (Cafe, Hospital, Punjab Grill...)
 *   kind "website" = a full-look theme preset applied to an existing site (colours, fonts...)
 * Admins can add / edit / hide templates without touching the frontend code.
 */
const schema = new Schema(
  {
    kind: { type: String, enum: ["home", "website"], required: true },
    templateId: { type: String, required: true }, // e.g. "cafe", "punjab-grill", "medical"
    title: { type: String, required: true },
    category: { type: String, default: "all", index: true },
    tag: { type: String, default: "" },
    description: { type: String, default: "" },
    price: { type: String, default: "" },
    siteName: { type: String, default: "" },
    pageTitle: { type: String, default: "" },
    heroColor: { type: String, default: "" },
    heroImage: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
    data: { type: Mixed, default: {} }, // the complete original definition (variants, galleries, content...)
    active: { type: Boolean, default: true, index: true },
    featured: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
    usageCount: { type: Number, default: 0 },
  },
  { timestamps: true, minimize: false }
);

schema.index({ kind: 1, templateId: 1 }, { unique: true });
schema.index({ kind: 1, active: 1, sortOrder: 1 });

module.exports = mongoose.model("Template", schema);
