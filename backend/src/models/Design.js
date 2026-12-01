const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * A Canva-style flyer/poster design (CanvaEditor). The editor's element tree
 * is arbitrary JSON, so it lives in `data`.
 */
const designSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, trim: true, default: "Untitled design", maxlength: 200 },
    templateId: { type: String, default: null },
    width: { type: Number, default: 1080 },
    height: { type: Number, default: 1350 },
    background: { type: Schema.Types.Mixed, default: null },
    data: { type: Schema.Types.Mixed, default: {} },
    thumbnail: { type: String, default: null }, // URL of an uploaded preview image
    isFavorite: { type: Boolean, default: false },
    isTrashed: { type: Boolean, default: false },
    trashedAt: { type: Date, default: null },
    lastOpenedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

designSchema.index({ owner: 1, isTrashed: 1, lastOpenedAt: -1 });

module.exports = mongoose.model("Design", designSchema);
