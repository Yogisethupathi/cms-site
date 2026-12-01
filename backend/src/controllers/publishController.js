const dns = require("dns").promises;
const asyncHandler = require("express-async-handler");
const Site = require("../models/Site");
const SiteSetting = require("../models/SiteSetting");
const PublishedSite = require("../models/PublishedSite");
const { buildSnapshot, publicView, findOwnedSite } = require("../services/publishService");
const { DOMAIN_RE, cleanDomain, subdomainProblem } = require("../utils/validators");

const fail = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};

const platformBase = () => process.env.PLATFORM_DOMAIN || "localhost";
const frontendPort = () => process.env.FRONTEND_PORT || "5173";
const liveUrls = (site) => ({
  subdomainUrl: site.subdomain ? `http://${site.subdomain}.localhost:${frontendPort()}` : null,
  directUrl: site.subdomain ? `http://localhost:${frontendPort()}/?site=${site.subdomain}` : null,
  customDomainUrl: site.customDomain ? `https://${site.customDomain}` : null,
});

async function mirrorSetting(owner, siteClientId, key, value) {
  if (value) await SiteSetting.updateOne({ owner, siteClientId, key }, { $set: { value } }, { upsert: true });
  else await SiteSetting.deleteOne({ owner, siteClientId, key });
}

// POST /api/publish/generate-subdomain  { projectName, siteId? }
const generateSubdomain = asyncHandler(async (req, res) => {
  const name = String(req.body.projectName || "site").trim();
  let baseSlug = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (baseSlug.length < 3) baseSlug = `${baseSlug || "site"}-web`;
  if (baseSlug.length > 35) baseSlug = baseSlug.slice(0, 35).replace(/-+$/, "");

  let candidate = baseSlug;
  const siteId = req.body.siteId;
  const isAvailable = async (sub) => {
    if (subdomainProblem(sub)) return false;
    const q = { subdomain: sub };
    if (siteId && req.user?._id) {
      const mine = await findOwnedSite(req.user._id, String(siteId));
      if (mine) q._id = { $ne: mine._id };
    }
    const siteTaken = await Site.exists(q);
    const pubTaken = await PublishedSite.exists({ subdomain: sub });
    return !siteTaken && !pubTaken;
  };

  if (!(await isAvailable(candidate))) {
    for (let i = 2; i <= 99; i++) {
      const nextCandidate = `${baseSlug}-${i}`;
      if (await isAvailable(nextCandidate)) {
        candidate = nextCandidate;
        break;
      }
    }
    if (!(await isAvailable(candidate))) {
      candidate = `${baseSlug}-${Math.random().toString(36).substring(2, 6)}`;
    }
  }

  res.json({
    success: true,
    subdomain: candidate,
    available: true,
  });
});

// GET /api/publish/subdomain/:name/available?siteId=
const checkSubdomain = asyncHandler(async (req, res) => {
  const name = String(req.params.name || "").trim().toLowerCase();
  const problem = subdomainProblem(name);
  if (problem) return res.json({ success: true, available: false, reason: problem });

  const mongoose = require("mongoose");
  const siteId = req.query.siteId ? String(req.query.siteId).trim() : null;

  let excludeSiteIds = [];
  if (siteId) {
    let currentSite = null;
    if (req.user && req.user._id) {
      currentSite = await findOwnedSite(req.user._id, siteId);
    }
    if (!currentSite) {
      if (mongoose.Types.ObjectId.isValid(siteId) && siteId.length === 24) {
        currentSite = await Site.findById(siteId);
      } else {
        currentSite = await Site.findOne({ clientId: siteId });
      }
    }
    if (currentSite) {
      excludeSiteIds.push(currentSite._id);
    }
  }

  const siteQuery = { subdomain: name };
  if (excludeSiteIds.length > 0) {
    siteQuery._id = { $nin: excludeSiteIds };
  }
  const siteTaken = await Site.exists(siteQuery);

  const publishedQuery = { subdomain: name };
  if (excludeSiteIds.length > 0) {
    publishedQuery.site = { $nin: excludeSiteIds };
  }
  const publishedTaken = await PublishedSite.exists(publishedQuery);

  const taken = Boolean(siteTaken || publishedTaken);

  res.json({
    success: true,
    available: !taken,
    reason: taken ? `Subdomain "${name}" is already taken` : null,
  });
});

// POST /api/publish/:siteId   { subdomain, customDomain? }
// Freezes the site's current content so visitors see a stable copy until you publish again.
const publishSite = asyncHandler(async (req, res) => {
  const mongoose = require("mongoose");
  const siteId = String(req.params.siteId || "");
  const snap = req.body.snapshot || {};

  let subdomain = String(req.body.subdomain ?? snap.subdomain ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (!subdomain || subdomain.length < 3) {
    const isMongoId = mongoose.Types.ObjectId.isValid(siteId) && siteId.length === 24;
    const existing = await Site.findOne({
      $or: [
        { clientId: siteId },
        { legacyId: siteId },
        ...(isMongoId ? [{ _id: siteId }] : []),
      ],
    });
    if (existing?.subdomain) {
      subdomain = existing.subdomain;
    } else {
      const base = String(req.body.projectName || snap.siteName || snap.title || "site")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      subdomain = `${base || "site"}-${String(siteId).slice(-4).toLowerCase()}`;
      if (subdomain.length < 3) subdomain = `site-${Date.now().toString(36)}`;
    }
  }

  const problem = subdomainProblem(subdomain);
  if (problem) {
    // Self-heal rather than crashing client: append safe suffix if too short or reserved
    subdomain = `site-${Date.now().toString(36)}`;
  }

  // Look for site by owned site, clientId, legacyId, Mongo _id, or existing subdomain
  let site = null;
  if (req.user?._id) {
    site = await findOwnedSite(req.user._id, siteId);
  }
  if (!site) {
    const isMongoId = mongoose.Types.ObjectId.isValid(siteId) && siteId.length === 24;
    site = await Site.findOne({
      $or: [
        { clientId: siteId },
        { legacyId: siteId },
        ...(isMongoId ? [{ _id: siteId }] : []),
        ...(subdomain ? [{ subdomain: subdomain }] : []),
      ],
    });
  }

  // If site record does not exist in Mongo yet, create it on-the-fly
  if (!site) {
    site = new Site({
      owner: req.user?._id || new mongoose.Types.ObjectId(),
      clientId: siteId || String(Date.now()),
      legacyId: siteId || String(Date.now()),
      title: req.body.projectName || snap.siteName || snap.title || "Published Website",
      subdomain: subdomain,
    });
  }

  // Enforce 1 user = 1 published website (allow republishing the same site, deny publishing a second site)
  const effectiveOwner = site.owner || req.user?._id;
  const callerRole = String(req.user?.role || "").toLowerCase();
  const isSuper = callerRole === "superadmin" || callerRole === "super_admin";
  if (effectiveOwner && !isSuper) {
    const existingPublished = await Site.findOne({
      owner: effectiveOwner,
      isPublished: true,
      isTrashed: false,
      _id: { $ne: site._id },
    }).select("_id title subdomain");
    if (existingPublished) {
      fail(
        res,
        403,
        "The user has published the site and cannot publish more websites for this ID (1 user = 1 published site)."
      );
    }
  }

  // Ensure subdomain does not clash with an unrelated site
  if (subdomain && (await Site.exists({ subdomain, _id: { $ne: site._id } }))) {
    site.subdomain = `${subdomain}-${Math.floor(1000 + Math.random() * 9000)}`;
  } else if (subdomain) {
    site.subdomain = subdomain;
  }

  let customDomain;
  if (req.body.customDomain !== undefined) {
    customDomain = cleanDomain(req.body.customDomain);
    if (customDomain && !DOMAIN_RE.test(customDomain)) fail(res, 400, "That does not look like a valid domain name");
    if (customDomain && (await Site.exists({ customDomain, _id: { $ne: site._id } }))) {
      fail(res, 409, "That domain is already connected to another site");
    }
  }
  if (customDomain !== undefined) {
    if (customDomain !== (site.customDomain || "")) site.domainVerified = false;
    site.customDomain = customDomain || undefined;
  }

  // Save the full edited block content and meta directly into the Site document
  if (snap.blocks && Array.isArray(snap.blocks)) site.blocks = snap.blocks;
  if (snap.siteName || req.body.projectName) site.title = snap.siteName || req.body.projectName;
  if (snap.pageTitle) site.pageTitle = snap.pageTitle;
  if (snap.heroColor) site.heroColor = snap.heroColor;
  if (snap.heroImage) site.heroImage = snap.heroImage;
  if (snap.heroVideo) site.heroVideo = snap.heroVideo;
  if (snap.siteBgColor) site.siteBgColor = snap.siteBgColor;
  if (snap.cartBg || snap.cartBgColor || req.body.cartBg) {
    site.cartBg = snap.cartBg || snap.cartBgColor || req.body.cartBg;
  }
  if (snap.cartText || snap.cartTextColor || req.body.cartText) {
    site.cartText = snap.cartText || snap.cartTextColor || req.body.cartText;
  }
  if (snap.toastBg || snap.toastBgColor || req.body.toastBg) {
    site.toastBg = snap.toastBg || snap.toastBgColor || req.body.toastBg;
  }
  if (snap.toastText || snap.toastTextColor || req.body.toastText) {
    site.toastText = snap.toastText || snap.toastTextColor || req.body.toastText;
  }
  if (snap.templateId) site.templateId = snap.templateId;
  if (snap.activeTemplate !== undefined) site.activeTemplate = snap.activeTemplate;
  if (snap.logo !== undefined) site.logo = snap.logo;
  if (snap.themeFont) site.themeFont = snap.themeFont;
  if (snap.titleSize !== undefined) site.titleSize = Number(snap.titleSize);
  if (snap.fontWeight) site.fontWeight = snap.fontWeight;
  if (snap.fontStyle) site.fontStyle = snap.fontStyle;
  if (snap.bodySize) site.bodySize = snap.bodySize;
  if (snap.textColor) site.textColor = snap.textColor;
  if (snap.showHeader !== undefined) site.showHeader = Boolean(snap.showHeader);
  if (snap.headerData && typeof snap.headerData === "object") site.headerData = snap.headerData;
  if (snap.showHero !== undefined) site.showHero = Boolean(snap.showHero);
  if (snap.heroData && typeof snap.heroData === "object") site.heroData = snap.heroData;
  if (snap.pages) site.pages = snap.pages;
  if (snap.siteMode) site.siteMode = snap.siteMode;

  site.isPublished = true;
  site.publicationStatus = "published";
  site.publishedVersion = (site.publishedVersion || 0) + 1;
  site.publishedAt = new Date();
  try {
    await site.save();
  } catch (err) {
    if (err.name === "VersionError") {
      const updateData = site.toObject();
      delete updateData._id;
      delete updateData.__v;
      await Site.updateOne({ _id: site._id }, { $set: updateData });
    } else {
      throw err;
    }
  }

  // Create frozen snapshot for public delivery with all custom edited blocks
  const builtSnapshot = await buildSnapshot(site);
  const finalSnapshot = {
    ...builtSnapshot,
    ...snap,
    blocks: snap.blocks || site.blocks || [],
    siteName: snap.siteName || site.title,
    title: site.title,
    cartBg: site.cartBg || null,
    cartText: site.cartText || null,
    toastBg: site.toastBg || null,
    toastText: site.toastText || null,
    subdomain: site.subdomain,
    customDomain: site.customDomain || null,
    isPublished: true,
    publishedVersion: site.publishedVersion,
    publishedAt: site.publishedAt,
  };

  await PublishedSite.updateOne(
    { site: site._id },
    {
      $set: {
        site: site._id,
        owner: site.owner,
        subdomain: site.subdomain,
        publicationStatus: "published",
        version: site.publishedVersion,
        customDomain: site.customDomain || null,
        publishedAt: site.publishedAt,
        snapshot: finalSnapshot,
      },
    },
    { upsert: true }
  );

  if (req.user?._id) {
    await mirrorSetting(req.user._id, site.clientId, "subdomain", site.subdomain);
    if (customDomain !== undefined) await mirrorSetting(req.user._id, site.clientId, "custom_domain", customDomain);
  }

  // Also register/upsert in CMSWebsite so Admin Panel connects immediately to this published site
  const CMSWebsite = require("../models/CMSWebsite");
  const extId = site.clientId || site._id.toString();
  await CMSWebsite.findOneAndUpdate(
    { $or: [{ externalId: extId }, { domain: site.subdomain ? `${site.subdomain}.localhost` : `${extId}.localhost` }] },
    {
      $set: {
        externalId: extId,
        name: site.title || "Published Website",
        domain: site.subdomain ? `${site.subdomain}.localhost` : `${extId}.localhost`,
        websiteType: site.templateId && (site.templateId.includes("restaurant") || site.templateId.includes("cafe")) ? "restaurant_cafe" : "ecommerce",
        cmsPlatform: site.templateId || "custom",
        assignedCustomer: site.owner,
        assignedCustomerEmail: req.user?.email || "",
        assignedCustomerName: req.user?.name || "",
        connectionStatus: "connected",
        isOperational: true,
        publishedAt: site.publishedAt,
        lastSyncAt: site.publishedAt || new Date(),
        description: `Live published ${site.templateId || "website"} with connected Admin Panel.`
      }
    },
    { upsert: true, new: true }
  ).catch(() => null);

  res.json({
    success: true,
    site: {
      _id: site._id,
      clientId: site.clientId,
      isPublished: true,
      publishedAt: site.publishedAt,
      subdomain: site.subdomain,
      customDomain: site.customDomain || null,
      domainVerified: site.domainVerified,
      blocks: site.blocks,
      snapshot: finalSnapshot,
    },
    ...liveUrls(site),
    adminUrl: `http://localhost:5174/?websiteId=${extId}`,
  });
});

// POST /api/publish/:siteId/unpublish
const unpublishSite = asyncHandler(async (req, res) => {
  const site = await findOwnedSite(req.user._id, req.params.siteId);
  if (!site) fail(res, 404, "Site not found");
  site.isPublished = false;
  site.publicationStatus = "unpublished";
  await site.save(); // subdomain stays reserved for the owner
  await PublishedSite.updateOne({ site: site._id }, { $set: { publicationStatus: "unpublished" } });
  
  const CMSWebsite = require("../models/CMSWebsite");
  await CMSWebsite.updateOne(
    { externalId: site.clientId || site._id.toString() },
    { $set: { connectionStatus: "disconnected" } }
  ).catch(() => null);

  res.json({ success: true, message: "Site is no longer public", site: { _id: site._id, isPublished: false, publicationStatus: "unpublished" } });
});

// GET /api/publish/:siteId  — publish status
const publishStatus = asyncHandler(async (req, res) => {
  const site = await findOwnedSite(req.user._id, req.params.siteId);
  if (!site) fail(res, 404, "Site not found");
  res.json({
    success: true,
    isPublished: site.isPublished,
    publishedAt: site.publishedAt,
    subdomain: site.subdomain || null,
    customDomain: site.customDomain || null,
    domainVerified: site.domainVerified,
    ...liveUrls(site),
  });
});

// POST /api/publish/:siteId/verify-domain
// Checks that the custom domain's DNS points at this platform.
//   PLATFORM_CNAME_TARGET=sites.example.com   and/or   PLATFORM_IPS=1.2.3.4,5.6.7.8
const verifyDomain = asyncHandler(async (req, res) => {
  const site = await findOwnedSite(req.user._id, req.params.siteId);
  if (!site) fail(res, 404, "Site not found");
  if (!site.customDomain) fail(res, 400, "Connect a custom domain first");

  const target = (process.env.PLATFORM_CNAME_TARGET || "").toLowerCase();
  const ips = (process.env.PLATFORM_IPS || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!target && !ips.length) {
    return res.json({
      success: true,
      configured: false,
      verified: false,
      message: "DNS verification is not configured on this server (set PLATFORM_CNAME_TARGET or PLATFORM_IPS).",
    });
  }

  let verified = false;
  const found = { cname: [], a: [] };
  try {
    found.cname = (await dns.resolveCname(site.customDomain)).map((s) => s.toLowerCase().replace(/\.$/, ""));
  } catch (e) {}
  try {
    found.a = await dns.resolve4(site.customDomain);
  } catch (e) {}
  if (target && found.cname.includes(target)) verified = true;
  if (ips.length && found.a.some((ip) => ips.includes(ip))) verified = true;

  site.domainVerified = verified;
  site.domainVerifiedAt = verified ? new Date() : null;
  await site.save();

  res.json({
    success: true,
    configured: true,
    verified,
    found,
    expected: { cname: target || null, ips },
    message: verified ? "Domain is connected" : "DNS records don't point here yet. Changes can take up to 48 hours.",
  });
});

// ---------------------------------------------------------------- public side

async function sendPublished(res, site) {
  const pub = await PublishedSite.findOne({ site: site._id }).lean();
  res.set("Cache-Control", "no-store, must-revalidate");
  res.json({ success: true, site: publicView(site, pub && pub.snapshot) });
}

async function findPublished(query) {
  return Site.findOne({ ...query, isPublished: true, isTrashed: false });
}

// GET /api/public/sites/by-subdomain/:sub
const getBySubdomain = asyncHandler(async (req, res) => {
  const site = await findPublished({ subdomain: String(req.params.sub || "").toLowerCase() });
  if (!site) fail(res, 404, "No published site at this address");
  await sendPublished(res, site);
});

// GET /api/public/sites/by-domain/:domain
const getByDomain = asyncHandler(async (req, res) => {
  const site = await findPublished({ customDomain: cleanDomain(req.params.domain) });
  if (!site) fail(res, 404, "No published site is connected to this domain");
  await sendPublished(res, site);
});

// GET /api/public/sites/:id
const getPublishedById = asyncHandler(async (req, res) => {
  const mongoose = require("mongoose");
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) fail(res, 404, "Site not found");
  const site = await findPublished({ _id: req.params.id });
  if (!site) fail(res, 404, "Site not found");
  await sendPublished(res, site);
});

// POST /api/publish/:siteId/sync
// Only updates an ALREADY published, non-trashed site; never publishes a draft or adds drafts to Admin Panel.
const syncPublishedSite = asyncHandler(async (req, res, next) => {
  const mongoose = require("mongoose");
  const siteId = String(req.params.siteId || "");
  const isMongoId = mongoose.Types.ObjectId.isValid(siteId) && siteId.length === 24;
  let site = null;
  if (req.user?._id) {
    site = await findOwnedSite(req.user._id, siteId);
  }
  if (!site) {
    site = await Site.findOne({
      $or: [
        { clientId: siteId },
        { legacyId: siteId },
        ...(isMongoId ? [{ _id: siteId }] : []),
      ],
    });
  }
  if (!site || site.isPublished !== true || site.isTrashed === true) {
    return res.json({
      success: true,
      skipped: true,
      isPublished: false,
      message: "Draft site synced locally; not published.",
    });
  }
  return publishSite(req, res, next);
});

// POST /api/publish/:siteId/save-draft
// Saves draft edits on Site without publishing or adding to Admin Panel.
const saveDraft = asyncHandler(async (req, res) => {
  const mongoose = require("mongoose");
  const siteId = String(req.params.siteId || "");
  const snap = req.body.snapshot || {};
  const isMongoId = mongoose.Types.ObjectId.isValid(siteId) && siteId.length === 24;

  let site = null;
  if (req.user?._id) {
    site = await findOwnedSite(req.user._id, siteId);
  }
  if (!site) {
    site = await Site.findOne({
      $or: [
        { clientId: siteId },
        { legacyId: siteId },
        ...(isMongoId ? [{ _id: siteId }] : []),
      ],
    });
  }
  if (!site) {
    site = new Site({
      owner: req.user?._id || new mongoose.Types.ObjectId(),
      clientId: siteId || String(Date.now()),
      legacyId: siteId || String(Date.now()),
      title: req.body.projectName || snap.siteName || snap.title || "Untitled site",
      isPublished: false,
      publicationStatus: "draft",
    });
  }
  if (Array.isArray(snap.blocks)) site.blocks = snap.blocks;
  if (Array.isArray(snap.pages)) site.pages = snap.pages;
  if (snap.siteName || req.body.projectName) site.title = snap.siteName || req.body.projectName;
  if (snap.pageTitle !== undefined) site.pageTitle = snap.pageTitle;
  site.lastOpenedAt = new Date();
  await site.save();
  res.json({ success: true, isPublished: Boolean(site.isPublished), site });
});

module.exports = {
  generateSubdomain,
  checkSubdomain,
  publishSite,
  syncPublishedSite,
  saveDraft,
  unpublishSite,
  publishStatus,
  verifyDomain,
  getBySubdomain,
  getByDomain,
  getPublishedById,
};