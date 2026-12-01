const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * One localStorage key of one user, stored verbatim (key -> string value).
 * Used by the frontend sync layer (frontend/src/api/sync.js) for every synced key
 * that is not the site list: per-site settings, pages, cart, favorites, logos, ...
 */
const syncItemSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    key: { type: String, required: true, maxlength: 300 },
    value: { type: String, default: "" },
  },
  { timestamps: true }
);

syncItemSchema.index({ owner: 1, key: 1 }, { unique: true });

module.exports = mongoose.model("SyncItem", syncItemSchema);
