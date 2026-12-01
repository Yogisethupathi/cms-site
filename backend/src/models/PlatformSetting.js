const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * Global Super Admin & CMS platform governance configuration
 * (replaces cms_super_admin_settings, cms_platform_lockdown, cms_site_availability_status).
 */
const platformSettingSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "global" },
    general: { type: Schema.Types.Mixed, default: {} },
    superAdmin: { type: Schema.Types.Mixed, default: {} },
    theme: { type: Schema.Types.Mixed, default: {} },
    security: { type: Schema.Types.Mixed, default: {} },
    platformLockdown: { type: Boolean, default: false, index: true },
    siteAvailability: { type: Schema.Types.Mixed, default: {} }, // { [siteId]: boolean }
    syncConfig: {
      syncInterval: { type: String, default: "15" },
      retryAttempts: { type: String, default: "3" },
      primaryApiKeyPreview: { type: String, default: "" },
    },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model("PlatformSetting", platformSettingSchema);
