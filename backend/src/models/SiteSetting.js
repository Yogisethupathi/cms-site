const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * Per-site editor preference (one row per site + setting name).
 * e.g. { siteClientId: "1699", key: "theme_font", value: "playfair" }
 *
 * Values are the raw strings the frontend keeps in localStorage
 * (plain strings or JSON-encoded), so they round-trip exactly.
 */
const siteSettingSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    siteClientId: { type: String, required: true },
    key: { type: String, required: true },
    value: { type: String, default: "" },
  },
  { timestamps: true }
);

siteSettingSchema.index({ owner: 1, siteClientId: 1, key: 1 }, { unique: true });

module.exports = mongoose.model("SiteSetting", siteSettingSchema);