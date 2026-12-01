const mongoose = require("mongoose");
const { Schema } = mongoose;

/** Metadata for every uploaded image (replaces canva_user_uploaded_logos etc). */
const assetSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    kind: { type: String, enum: ["image", "logo"], default: "image" },
    name: { type: String, default: "", maxlength: 200 },
    filename: { type: String, required: true },
    url: { type: String, required: true },
    mimetype: { type: String, required: true },
    size: { type: Number, required: true },
  },
  { timestamps: true }
);

assetSchema.index({ owner: 1, kind: 1, createdAt: -1 });

module.exports = mongoose.model("Asset", assetSchema);
