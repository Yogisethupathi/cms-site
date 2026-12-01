const mongoose = require("mongoose");
const { Schema } = mongoose;

/** The frozen copy of a site that visitors see (kept apart so Site documents stay small). */
const schema = new Schema(
  {
    site: { type: Schema.Types.ObjectId, ref: "Site", required: true, unique: true },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    subdomain: { type: String, required: true, unique: true, lowercase: true, trim: true },
    publicationStatus: { type: String, enum: ["published", "unpublished"], default: "published", index: true },
    version: { type: Number, default: 1 },
    snapshot: { type: Schema.Types.Mixed, default: {} },
    customDomain: { type: String, default: null },
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

schema.index({ subdomain: 1, publicationStatus: 1 });

module.exports = mongoose.model("PublishedSite", schema);
