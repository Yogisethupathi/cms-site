const Site = require("../models/Site");
const SiteSetting = require("../models/SiteSetting");
const SiteVersion = require("../models/SiteVersion");
const { buildSnapshot } = require("./publishService");

const KEEP = { auto: 20, manual: 100, publish: 30, "restore-backup": 10 };
const RESTORABLE_FIELDS = ["title", "pageTitle", "thumb", "templateId", "blocks", "heroColor", "heroImage", "heroVideo", "siteBgColor", "extra"];

async function prune(siteId, kind) {
  const keep = KEEP[kind] || 20;
  const old = await SiteVersion.find({ site: siteId, kind }).sort({ createdAt: -1 }).skip(keep).select("_id").lean();
  if (old.length) await SiteVersion.deleteMany({ _id: { $in: old.map((o) => o._id) } });
}

/** Saves the CURRENT state of `site` (a Site document) as a version. */
async function createVersion(site, { kind = "manual", label = "", userId = null } = {}) {
  const snapshot = await buildSnapshot(site);
  const v = await SiteVersion.create({
    owner: site.owner,
    site: site._id,
    siteClientId: site.clientId,
    kind,
    label: String(label || "").slice(0, 120),
    createdBy: userId,
    snapshot,
    blockCount: Array.isArray(snapshot.blocks) ? snapshot.blocks.length : 0,
  });
  await prune(site._id, kind);
  return v;
}

/**
 * Called by the sync layer BEFORE it overwrites sites: keeps a copy of the previous state,
 * at most once per AUTOSAVE_VERSION_MINUTES per site (default 30). Never throws.
 */
async function autoVersionBeforeOverwrite(owner, clientIds) {
  try {
    const minutes = Number(process.env.AUTOSAVE_VERSION_MINUTES ?? 30);
    const sites = await Site.find({ owner, clientId: { $in: clientIds.map(String) }, isTrashed: false });
    for (const site of sites) {
      const last = await SiteVersion.findOne({ site: site._id, kind: "auto" }).sort({ createdAt: -1 }).select("createdAt").lean();
      if (last && Date.now() - new Date(last.createdAt).getTime() < minutes * 60 * 1000) continue;
      await createVersion(site, { kind: "auto", label: "Automatic backup" });
    }
  } catch (err) {
    console.error("[versions] auto version failed:", err.message);
  }
}

/** Puts a version's content and settings back on the site (after saving a safety backup). */
async function restoreVersion(site, version, userId) {
  await createVersion(site, { kind: "restore-backup", label: "Before restoring a version", userId });
  const snap = version.snapshot || {};
  for (const f of RESTORABLE_FIELDS) if (snap[f] !== undefined) site.set(f, snap[f]);
  site.markModified("blocks");
  site.markModified("extra");
  await site.save();

  // editor settings: replace them, but keep the live domain/subdomain values of the site itself
  await SiteSetting.deleteMany({ owner: site.owner, siteClientId: site.clientId });
  const entries = Object.entries(snap.settings || {}).filter(([k]) => k !== "custom_domain" && k !== "subdomain");
  if (site.customDomain) entries.push(["custom_domain", site.customDomain]);
  if (site.subdomain) entries.push(["subdomain", site.subdomain]);
  if (entries.length) {
    await SiteSetting.insertMany(entries.map(([key, value]) => ({ owner: site.owner, siteClientId: site.clientId, key, value: String(value) })));
  }
  return site;
}

module.exports = { createVersion, autoVersionBeforeOverwrite, restoreVersion };