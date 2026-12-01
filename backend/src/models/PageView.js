const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * One row per page view of a published site (privacy-friendly: no IP is stored; the visitor id
 * is a daily-rotating hash). Old rows can be pruned with `npm run cleanup`.
 */
const schema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    site: { type: Schema.Types.ObjectId, ref: "Site", required: true },
    siteClientId: { type: String, required: true },
    path: { type: String, default: "/" },
    referrer: { type: String, default: "" }, // host only
    device: { type: String, enum: ["desktop", "mobile", "tablet"], default: "desktop" },
    visitor: { type: String, required: true },
    day: { type: String, required: true }, // YYYY-MM-DD
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

schema.index({ site: 1, day: 1 });
schema.index({ owner: 1, createdAt: -1 });

module.exports = mongoose.model("PageView", schema);