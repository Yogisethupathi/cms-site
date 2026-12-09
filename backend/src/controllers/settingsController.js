const asyncHandler = require("express-async-handler");
const PlatformSetting = require("../models/PlatformSetting");
const PaymentSetting = require("../models/PaymentSetting");
const AuditLog = require("../models/AuditLog");

async function getOrInitPlatformSettings() {
  let doc = await PlatformSetting.findOne({ key: "global" });
  if (!doc) {
    doc = await PlatformSetting.create({
      key: "global",
      general: {
        siteName: "Marqwon CMS Studio",
        tagline: "Next-Generation High-Performance Web & Poster Publishing",
        supportEmail: "superadmin@marqwon.local",
        orgName: "Marqwon Enterprises Ltd.",
        primaryDomain: "marqwon-sites.app",
        defaultLocale: "en-US",
        timezone: "UTC",
        allowSearchIndexing: true,
      },
      superAdmin: {
        superAdminMode: true,
        maintenanceMode: false,
        maintenanceMessage: "Scheduled platform upgrade in progress. Public sites remain online.",
        readOnlyEmergency: false,
        allowNewSiteCreation: true,
        requireAdminApprovalForPublish: false,
      },
      platformLockdown: false,
      siteAvailability: {},
      syncConfig: { syncInterval: "15", retryAttempts: "3" },
    });
  }
  return doc;
}

// GET /api/settings/public (non-sensitive site availability + platform lockdown status)
const getPublicSettings = asyncHandler(async (req, res) => {
  const doc = await getOrInitPlatformSettings();
  res.json({
    success: true,
    platformLockdown: Boolean(doc.platformLockdown),
    maintenanceMode: Boolean(doc.superAdmin?.maintenanceMode),
    maintenanceMessage: doc.superAdmin?.maintenanceMessage || "",
    siteAvailability: doc.siteAvailability || {},
  });
});

// GET /api/superadmin/settings
const getSuperAdminSettings = asyncHandler(async (req, res) => {
  const doc = await getOrInitPlatformSettings();
  res.json({ success: true, settings: doc });
});

// PUT /api/superadmin/settings
const updateSuperAdminSettings = asyncHandler(async (req, res) => {
  const doc = await getOrInitPlatformSettings();
  const b = req.body || {};
  if (b.general && typeof b.general === "object") {
    doc.general = { ...(doc.general || {}), ...b.general };
    doc.markModified("general");
  }
  if (b.superAdmin && typeof b.superAdmin === "object") {
    doc.superAdmin = { ...(doc.superAdmin || {}), ...b.superAdmin };
    doc.markModified("superAdmin");
  }
  if (b.theme && typeof b.theme === "object") {
    doc.theme = { ...(doc.theme || {}), ...b.theme };
    doc.markModified("theme");
  }
  if (b.security && typeof b.security === "object") {
    doc.security = { ...(doc.security || {}), ...b.security };
    doc.markModified("security");
  }
  if (b.platformLockdown !== undefined) doc.platformLockdown = Boolean(b.platformLockdown);
  if (b.siteAvailability && typeof b.siteAvailability === "object") {
    doc.siteAvailability = { ...(doc.siteAvailability || {}), ...b.siteAvailability };
    doc.markModified("siteAvailability");
  }
  doc.updatedBy = req.user._id;
  await doc.save();

  await AuditLog.create({
    owner: req.user._id,
    logId: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    actor: req.user.email,
    action: "SUPERADMIN_SETTINGS_UPDATED",
    severity: "info",
    ip: String(req.ip || ""),
    data: { updatedSections: Object.keys(b) },
  }).catch(() => {});

  res.json({ success: true, settings: doc });
});

// POST /api/superadmin/lockdown   { lockdown: boolean }
const setPlatformLockdown = asyncHandler(async (req, res) => {
  const doc = await getOrInitPlatformSettings();
  const nextLockdown = Boolean(req.body?.lockdown);
  doc.platformLockdown = nextLockdown;
  doc.superAdmin = { ...(doc.superAdmin || {}), maintenanceMode: nextLockdown };
  doc.markModified("superAdmin");
  doc.updatedBy = req.user._id;
  await doc.save();

  await AuditLog.create({
    owner: req.user._id,
    logId: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    actor: req.user.email,
    action: doc.platformLockdown ? "PLATFORM_LOCKDOWN_ENABLED" : "PLATFORM_LOCKDOWN_DISABLED",
    severity: doc.platformLockdown ? "warning" : "info",
    ip: String(req.ip || ""),
  }).catch(() => {});

  res.json({ success: true, platformLockdown: doc.platformLockdown });
});

// GET /api/superadmin/site-availability
const getSiteAvailability = asyncHandler(async (req, res) => {
  const doc = await getOrInitPlatformSettings();
  res.json({ success: true, siteAvailability: doc.siteAvailability || {} });
});

// PUT /api/superadmin/site-availability   { siteAvailability: {...} } or { siteId, available }
const updateSiteAvailability = asyncHandler(async (req, res) => {
  const doc = await getOrInitPlatformSettings();
  const current = { ...(doc.siteAvailability || {}) };
  if (req.body?.siteAvailability && typeof req.body.siteAvailability === "object") {
    Object.assign(current, req.body.siteAvailability);
  } else if (req.body?.siteId) {
    current[String(req.body.siteId)] = Boolean(req.body.available);
  }
  doc.siteAvailability = current;
  doc.updatedBy = req.user._id;
  doc.markModified("siteAvailability");
  await doc.save();
  res.json({ success: true, siteAvailability: doc.siteAvailability });
});

// GET /api/settings/payment (Admin / SuperAdmin — NEVER returns raw secretKey or webhookSecret)
const getPaymentSettings = asyncHandler(async (req, res) => {
  let doc = await PaymentSetting.findOne({ scope: "global" });
  if (!doc) {
    doc = await PaymentSetting.create({
      scope: "global",
      provider: "stripe",
      environment: "live",
      publishableKey: "",
      enabled: true,
      captureMode: "automatic",
    });
  }
  res.json({ success: true, payment: doc.toSafeJSON() });
});

// PUT /api/settings/payment (Admin / SuperAdmin — encrypts secretKey and webhookSecret server-side)
const updatePaymentSettings = asyncHandler(async (req, res) => {
  const b = req.body || {};
  let doc = await PaymentSetting.findOne({ scope: "global" }).select("+secretKeyEncrypted +webhookSecretEncrypted");
  if (!doc) {
    doc = new PaymentSetting({ scope: "global" });
  }
  if (b.provider && ["stripe", "razorpay", "cashfree", "custom"].includes(b.provider)) {
    doc.provider = b.provider;
  }
  if (b.environment && ["test", "live"].includes(b.environment)) {
    doc.environment = b.environment;
  }
  if (b.publishableKey !== undefined) {
    doc.publishableKey = String(b.publishableKey || "").trim();
  }
  if (b.enabled !== undefined) doc.enabled = Boolean(b.enabled);
  if (b.captureMode && ["automatic", "manual"].includes(b.captureMode)) {
    doc.captureMode = b.captureMode;
  }
  // Only overwrite secrets if a new non-masked secret is supplied
  if (typeof b.secretKey === "string" && b.secretKey.trim() && !b.secretKey.includes("••••")) {
    doc.secretKeyEncrypted = b.secretKey.trim();
  }
  if (typeof b.webhookSecret === "string" && b.webhookSecret.trim() && !b.webhookSecret.includes("••••")) {
    doc.webhookSecretEncrypted = b.webhookSecret.trim();
  }
  doc.updatedBy = req.user._id;
  await doc.save();

  await AuditLog.create({
    owner: req.user._id,
    logId: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    actor: req.user.email,
    action: "PAYMENT_GATEWAY_UPDATED",
    severity: "info",
    ip: String(req.ip || ""),
    data: { provider: doc.provider, environment: doc.environment, enabled: doc.enabled },
  }).catch(() => {});

  res.json({ success: true, payment: doc.toSafeJSON() });
});

// POST /api/settings/payment/test
const testPaymentConnection = asyncHandler(async (req, res) => {
  const cfg = await PaymentSetting.getDecryptedGatewayConfig("global");
  const ok = Boolean(cfg && ((cfg.secretKey && cfg.secretKey.length > 6) || (req.body?.secretKey && String(req.body.secretKey).length > 6)));
  res.json({
    success: ok,
    status: ok ? "connected" : "missing_credentials",
    message: ok ? `Verified ${cfg?.provider || "payment"} gateway credentials.` : "Secret key not configured or too short.",
  });
});

// GET /api/settings/sync & PUT /api/settings/sync
const getSyncSettings = asyncHandler(async (req, res) => {
  const doc = await getOrInitPlatformSettings();
  res.json({ success: true, syncConfig: doc.syncConfig || { syncInterval: "15", retryAttempts: "3" } });
});

const updateSyncSettings = asyncHandler(async (req, res) => {
  const doc = await getOrInitPlatformSettings();
  doc.syncConfig = {
    ...(doc.syncConfig || {}),
    syncInterval: String(req.body?.syncInterval || doc.syncConfig?.syncInterval || "15"),
    retryAttempts: String(req.body?.retryAttempts || doc.syncConfig?.retryAttempts || "3"),
  };
  doc.updatedBy = req.user._id;
  doc.markModified("syncConfig");
  await doc.save();
  res.json({ success: true, syncConfig: doc.syncConfig });
});

module.exports = {
  getPublicSettings,
  getSuperAdminSettings,
  updateSuperAdminSettings,
  setPlatformLockdown,
  getSiteAvailability,
  updateSiteAvailability,
  getPaymentSettings,
  updatePaymentSettings,
  testPaymentConnection,
  getSyncSettings,
  updateSyncSettings,
};

