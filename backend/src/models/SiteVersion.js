const mongoose = require("mongoose");
const { Schema } = mongoose;

/** A restorable copy of a site (content + editor settings) — powers "Version history". */
const schema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    site: { type: Schema.Types.ObjectId, ref: "Site", required: true },
    siteClientId: { type: String, required: true },
    kind: { type: String, enum: ["auto", "manual", "publish", "restore-backup"], default: "manual" },
    label: { type: String, default: "" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    snapshot: { type: Schema.Types.Mixed, default: {} },
    blockCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

schema.index({ site: 1, createdAt: -1 });
schema.index({ site: 1, kind: 1, createdAt: -1 });

module.exports = mongoose.model("SiteVersion", schema);