const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const Site = require("../models/Site");
const SiteSetting = require("../models/SiteSetting");
const FormResponse = require("../models/FormResponse");
const FormSubmission = require("../models/FormSubmission");
const Order = require("../models/Order");
const PublishedSite = require("../models/PublishedSite");
const SiteCollaborator = require("../models/SiteCollaborator");
const { deleteSiteDependents } = require("../services/cascade");
const {
  HttpError,
  assertValidId,
  cleanDomain,
  isValidDomain,
  cleanSubdomain,
  isValidSubdomain,
  pick,
} = require("../utils/validators");
const { buildLiveUrls, buildAdminUrl } = require("../utils/portalUrls");

// Fields the client may write. Anything else (owner, _id, isTrashed,
// isPublished, ...) is ignored so it can never be overwritten via autosave.
const WRITABLE_FIELDS = [
  "title",
  "pageTitle",
  "thumb",
  "templateId",
  "activeTemplate",
  "logo",
  "heroVideo",
  "blocks",
  "pages",
  "siteMode",
  "heroColor",
  "heroImage",
  "siteBgColor",
  "themeFont",
  "titleSize",
  "fontWeight",
  "fontStyle",
  "bodySize",
  "textColor",
  "cartBg",
  "cartText",
  "toastBg",
  "toastText",
  "showHeader",
  "headerData",
  "showHero",
  "heroData",
  "heroTitlePos",
  "heroSubtitlePos",
  "heroBadgePos",
  "heroButtonsPos",
  "heroSitenamePos",
  "heroSpotlightPos",
  "extra",
];

const pickWritableFields = (body) => pick(body, WRITABLE_FIELDS);

async function findOwnedSite(req, extra = {}) {
  const id = req.params.id;
  const isMongoId = mongoose.Types.ObjectId.isValid(id) && String(id).length === 24;
  const isPrivileged = req.user && (req.user.role === "superadmin" || req.user.role === "super_admin" || req.user.role === "developer");
  const idFilter = isMongoId ? { _id: id } : { $or: [{ clientId: id }, { legacyId: id }, { subdomain: String(id).toLowerCase() }] };
  
  let site;
  if (isPrivileged) {
    site = await Site.findOne({ ...idFilter, ...extra });
    if (!site && Object.keys(extra).length > 0) {
      site = await Site.findOne(idFilter);
    }
  } else {
    site = await Site.findOne({ owner: req.user._id, ...idFilter, ...extra });
  }

  if (!site) throw new HttpError(404, "Site not found");
  return site;
}

// GET /api/sites?favorites=true&all=true
const getSites = asyncHandler(async (req, res) => {
  const isPrivileged = req.user && (req.user.role === "superadmin" || req.user.role === "super_admin" || req.user.role === "developer");
  const filter = { isTrashed: false };
  if (!isPrivileged || req.query.all !== "true") {
    filter.owner = req.user._id;
  }
  if (req.query.favorites === "true") filter.isFavorite = true;
  if (req.query.published === "true") filter.isPublished = true;
  const sites = await Site.find(filter).populate("owner", "name email role company").sort({ lastOpenedAt: -1, createdAt: -1 });
  res.json({ success: true, count: sites.length, sites });
});

// GET /api/sites/trash
const getTrashedSites = asyncHandler(async (req, res) => {
  const sites = await Site.find({ owner: req.user._id, isTrashed: true }).sort({
    trashedAt: -1,
  });
  res.json({ success: true, count: sites.length, sites });
});

// POST /api/sites
const createSite = asyncHandler(async (req, res) => {
  const isPrivileged = req.user && (req.user.role === "superadmin" || req.user.role === "super_admin" || req.user.role === "developer");
  const maxSites = Number(process.env.MAX_SITES_PER_USER || 50);
  if (!isPrivileged) {
    const publishedAlready = await Site.findOne({ owner: req.user._id, isPublished: true, isTrashed: false }).select("_id");
    if (publishedAlready) {
      throw new HttpError(403, "The user has published the site and cannot publish more websites for this ID.");
    }
    const activeCount = await Site.countDocuments({ owner: req.user._id, isTrashed: false });
    if (activeCount >= maxSites) {
      throw new HttpError(403, `Account website limit reached (maximum ${maxSites} websites)`);
    }
  }
  const data = pickWritableFields(req.body);
  const clientId = String(req.body.clientId || req.body.id || Date.now());
  const clash = await Site.findOne({ clientId }).select("_id");
  if (clash) {
    res.status(409);
    throw new Error("A site with that id already exists");
  }

  let ownerId = req.user._id;
  let assignedUser = req.user;
  if (isPrivileged && req.body.ownerId && mongoose.Types.ObjectId.isValid(req.body.ownerId)) {
    const User = require("../models/User");
    const target = await User.findById(req.body.ownerId);
    if (target) {
      ownerId = target._id;
      assignedUser = target;
    }
  }

  const site = await Site.create({
    ...data,
    clientId,
    legacyId: clientId,
    owner: ownerId,
    subdomain: req.body.subdomain ? String(req.body.subdomain).trim().toLowerCase() : undefined,
    lastOpenedAt: new Date(),
  });

  // Only register in CMSWebsite if the site is actually published (never register drafts)
  if (site.isPublished === true) {
    const CMSWebsite = require("../models/CMSWebsite");
    await CMSWebsite.findOneAndUpdate(
      { externalId: clientId },
      {
        $set: {
          externalId: clientId,
          name: site.title || "Published Website",
          domain: site.subdomain ? `${site.subdomain}.localhost` : `${clientId}.localhost`,
          websiteType: site.templateId && (site.templateId.includes("restaurant") || site.templateId.includes("cafe")) ? "restaurant_cafe" : "ecommerce",
          cmsPlatform: site.templateId || "custom",
          assignedCustomer: ownerId,
          assignedCustomerEmail: assignedUser?.email || "",
          assignedCustomerName: assignedUser?.name || "",
          connectionStatus: "connected",
          isOperational: true,
          publishedAt: site.publishedAt || new Date(),
          lastSyncAt: site.publishedAt || new Date(),
          description: `Live published ${site.templateId || "website"} with connected Admin Panel.`,
        }
      },
      { upsert: true, new: true }
    ).catch(() => null);
  }

  res.status(201).json({ success: true, site });
});

// GET /api/sites/:id
const getSite = asyncHandler(async (req, res) => {
  const site = await findOwnedSite(req);
  res.json({ success: true, site });
});

// PUT /api/sites/:id
const updateSite = asyncHandler(async (req, res) => {
  const site = await findOwnedSite(req);
  const isPrivileged = req.user && (req.user.role === "superadmin" || req.user.role === "super_admin" || req.user.role === "developer");
  const data = pickWritableFields(req.body);

  if (isPrivileged && req.body.ownerId && mongoose.Types.ObjectId.isValid(req.body.ownerId)) {
    site.owner = req.body.ownerId;
  }
  if (req.body.subdomain) {
    site.subdomain = String(req.body.subdomain).trim().toLowerCase();
  }
  if (req.body.isPublished !== undefined) {
    site.isPublished = Boolean(req.body.isPublished);
    site.publicationStatus = site.isPublished ? "published" : "unpublished";
    if (site.isPublished && !site.publishedAt) {
      site.publishedAt = new Date();
    }
  }

  site.set(data);
  site.lastOpenedAt = new Date();
  await site.save();

  // Only sync CMSWebsite when site is published & not trashed; drafts must not appear in Admin Panel
  const CMSWebsite = require("../models/CMSWebsite");
  const extId = site.clientId || site._id.toString();
  if (site.isPublished === true && !site.isTrashed) {
    await CMSWebsite.findOneAndUpdate(
      { externalId: extId },
      {
        $set: {
          externalId: extId,
          name: site.title || "Published Website",
          domain: site.subdomain ? `${site.subdomain}.localhost` : `${extId}.localhost`,
          websiteType: site.templateId && (site.templateId.includes("restaurant") || site.templateId.includes("cafe")) ? "restaurant_cafe" : "ecommerce",
          cmsPlatform: site.templateId || "custom",
          assignedCustomer: site.owner,
          connectionStatus: "connected",
          isOperational: true,
          publishedAt: site.publishedAt || new Date(),
          lastSyncAt: site.publishedAt || new Date(),
        },
      },
      { upsert: true }
    ).catch(() => null);
  }

  res.json({ success: true, site });
});

// PUT /api/sites/:id/open
const markSiteOpened = asyncHandler(async (req, res) => {
  const site = await findOwnedSite(req, { isTrashed: false });
  site.lastOpenedAt = new Date();
  await site.save();
  res.json({ success: true, site });
});

// PUT /api/sites/:id/favorite { favorite: true|false } (omit to toggle)
const setFavorite = asyncHandler(async (req, res) => {
  const site = await findOwnedSite(req, { isTrashed: false });
  site.isFavorite = typeof req.body.favorite === "boolean" ? req.body.favorite : !site.isFavorite;
  await site.save();
  res.json({ success: true, site });
});

// POST /api/sites/:id/duplicate
const duplicateSite = asyncHandler(async (req, res) => {
  const maxSites = Number(process.env.MAX_SITES_PER_USER || 50);
  if (req.user.role !== "super_admin") {
    const activeCount = await Site.countDocuments({ owner: req.user._id, isTrashed: false });
    if (activeCount >= maxSites) {
      throw new HttpError(403, `Account website limit reached (maximum ${maxSites} websites)`);
    }
  }
  const src = await findOwnedSite(req, { isTrashed: false });
  const data = src.toObject();
  for (const k of [
    "_id",
    "__v",
    "createdAt",
    "updatedAt",
    "legacyId",
    "clientId",
    "subdomain",
    "customDomain",
    "isPublished",
    "publishedAt",
    "isFavorite",
    "isTrashed",
    "trashedAt",
  ]) {
    delete data[k];
  }
  const newClientId = String(Date.now());
  const copy = await Site.create({
    ...data,
    clientId: newClientId,
    legacyId: newClientId,
    title: `${src.title} (copy)`.slice(0, 200),
    owner: req.user._id,
    lastOpenedAt: new Date(),
  });
  res.status(201).json({ success: true, site: copy });
});

// PUT /api/sites/:id/domain { domain } ("" disconnects)
const updateSiteDomain = asyncHandler(async (req, res) => {
  const site = await findOwnedSite(req);
  const cleaned = cleanDomain(req.body.domain);

  if (cleaned) {
    if (!isValidDomain(cleaned)) throw new HttpError(400, "That doesn't look like a valid domain name");
    const taken = await Site.findOne({ customDomain: cleaned, _id: { $ne: site._id } });
    if (taken) throw new HttpError(400, "That domain is already connected to another site");
  }

  site.customDomain = cleaned;
  await site.save();
  res.json({ success: true, site });
});

// PUT /api/sites/:id/subdomain { subdomain }
const updateSiteSubdomain = asyncHandler(async (req, res) => {
  const site = await findOwnedSite(req);
  const cleaned = cleanSubdomain(req.body.subdomain);

  if (cleaned) {
    if (!isValidSubdomain(cleaned)) throw new HttpError(400, "That subdomain is not allowed");
    const taken = await Site.findOne({ subdomain: cleaned, _id: { $ne: site._id } });
    if (taken) throw new HttpError(400, "That subdomain is already taken");
  } else if (site.isPublished) {
    throw new HttpError(400, "A published site needs a subdomain — unpublish it first");
  }

  site.subdomain = cleaned;
  await site.save();
  res.json({ success: true, site });
});

// POST /api/sites/:id/publish { subdomain? }
const publishSite = asyncHandler(async (req, res) => {
  const site = await findOwnedSite(req, { isTrashed: false });
  const isPrivileged = req.user && (req.user.role === "superadmin" || req.user.role === "super_admin" || req.user.role === "developer");
  if (!isPrivileged) {
    const otherPublished = await Site.findOne({
      owner: site.owner,
      isPublished: true,
      isTrashed: false,
      _id: { $ne: site._id },
    }).select("_id");
    if (otherPublished) {
      throw new HttpError(403, "The user has published the site and cannot publish more websites for this ID.");
    }
  }

  if (req.body.subdomain !== undefined) {
    const cleaned = cleanSubdomain(req.body.subdomain);
    if (!isValidSubdomain(cleaned)) throw new HttpError(400, "That subdomain is not allowed");
    const taken = await Site.findOne({ subdomain: cleaned, _id: { $ne: site._id } });
    if (taken) throw new HttpError(400, "That subdomain is already taken");
    site.subdomain = cleaned;
  }
  if (!site.subdomain && !site.customDomain) {
    site.subdomain = `site-${site.clientId || Date.now().toString().slice(-4)}`;
  }

  site.isPublished = true;
  site.publishedAt = new Date();
  site.publishedVersion = (site.publishedVersion || 0) + 1;
  site.publicationStatus = "published";
  await site.save();

  // Create frozen snapshot in PublishedSite
  const PublishedSite = require("../models/PublishedSite");
  const CMSWebsite = require("../models/CMSWebsite");
  const { buildSnapshot } = require("../services/publishService");

  const snapshot = await buildSnapshot(site);
  await PublishedSite.updateOne(
    { site: site._id },
    {
      $set: {
        site: site._id,
        owner: site.owner,
        subdomain: site.subdomain,
        publicationStatus: "published",
        version: site.publishedVersion,
        publishedAt: site.publishedAt,
        snapshot: { ...snapshot, isPublished: true, publishedVersion: site.publishedVersion },
      },
    },
    { upsert: true }
  );

  const extId = site.clientId || site._id.toString();
  await CMSWebsite.findOneAndUpdate(
    { externalId: extId },
    {
      $set: {
        externalId: extId,
        name: site.title,
        domain: site.subdomain ? `${site.subdomain}.localhost` : `${extId}.localhost`,
        websiteType: site.templateId && site.templateId.includes("restaurant") ? "restaurant_cafe" : "ecommerce",
        cmsPlatform: site.templateId || "custom",
        assignedCustomer: site.owner,
        connectionStatus: "connected",
        isOperational: true,
        publishedAt: site.publishedAt,
        lastSyncAt: site.publishedAt || new Date(),
      },
    },
    { upsert: true }
  ).catch(() => null);

  const live = buildLiveUrls(req, site, extId);
  res.json({
    success: true,
    site,
    subdomainUrl: live.subdomainUrl,
    directUrl: live.directUrl,
    adminUrl: buildAdminUrl(req, extId),
  });
});

// POST /api/sites/:id/unpublish
const unpublishSite = asyncHandler(async (req, res) => {
  const site = await findOwnedSite(req);
  site.isPublished = false;
  site.publicationStatus = "unpublished";
  await site.save();

  const PublishedSite = require("../models/PublishedSite");
  const CMSWebsite = require("../models/CMSWebsite");
  await PublishedSite.updateOne({ site: site._id }, { $set: { publicationStatus: "unpublished" } }).catch(() => null);
  await CMSWebsite.updateOne({ externalId: site.clientId || site._id.toString() }, { $set: { connectionStatus: "disconnected" } }).catch(() => null);

  res.json({ success: true, message: "Site unpublished", site });
});

// DELETE /api/sites/:id — soft delete. Also unpublishes.
const trashSite = asyncHandler(async (req, res) => {
  const site = await findOwnedSite(req, { isTrashed: false });
  site.isTrashed = true;
  site.trashedAt = new Date();
  site.isPublished = false;
  site.publicationStatus = "draft";
  await site.save();

  const PublishedSite = require("../models/PublishedSite");
  const CMSWebsite = require("../models/CMSWebsite");
  await PublishedSite.updateOne({ site: site._id }, { $set: { publicationStatus: "draft" } }).catch(() => null);
  await CMSWebsite.updateOne({ externalId: site.clientId || site._id.toString() }, { $set: { connectionStatus: "disconnected" } }).catch(() => null);

  res.json({ success: true, message: "Site moved to trash", site });
});

// POST /api/sites/:id/restore
const restoreSite = asyncHandler(async (req, res) => {
  const site = await findOwnedSite(req, { isTrashed: true });
  site.isTrashed = false;
  site.trashedAt = null;
  site.lastOpenedAt = new Date();
  await site.save();
  res.json({ success: true, message: "Site restored", site });
});

// DELETE /api/sites/:id/permanent — also removes the site's responses and orders
const deleteSitePermanently = asyncHandler(async (req, res) => {
  const site = await findOwnedSite(req, { isTrashed: true });
  await deleteSiteDependents(req.user._id, [site]);
  await Promise.all([
    FormSubmission.deleteMany({ site: site._id }),
    Order.deleteMany({ site: site._id }),
    Site.deleteOne({ _id: site._id }),
  ]);
  res.json({ success: true, message: "Site permanently deleted" });
});

// DELETE /api/sites/trash — empty the trash
const emptyTrash = asyncHandler(async (req, res) => {
  const sites = await Site.find({ owner: req.user._id, isTrashed: true });
  if (!sites.length) return res.json({ success: true, deleted: 0 });
  const ids = sites.map((s) => s._id);
  await deleteSiteDependents(req.user._id, sites);
  await Promise.all([
    FormSubmission.deleteMany({ site: { $in: ids } }),
    Order.deleteMany({ site: { $in: ids } }),
    Site.deleteMany({ _id: { $in: ids } }),
  ]);
  res.json({ success: true, deleted: ids.length });
});

// POST /api/sites/import — one-time migration of the browser's localStorage data.
const importSites = asyncHandler(async (req, res) => {
  const { sites = [], trash = [], favoriteTemplates } = req.body;
  if (!Array.isArray(sites) || !Array.isArray(trash)) {
    throw new HttpError(400, "`sites` and `trash` must be arrays");
  }
  if (sites.length + trash.length > 200) throw new HttpError(400, "Too many sites in one import (max 200)");

  const favoriteIds = new Set((req.body.favoriteSites || []).map(String));
  const mapping = {};
  let created = 0;
  let skipped = 0;

  const run = async (list, trashed) => {
    for (const raw of list) {
      if (!raw || raw.id === undefined || raw.id === null) continue;
      const legacyId = String(raw.id);
      const exists = await Site.findOne({
        owner: req.user._id,
        $or: [{ legacyId }, { clientId: legacyId }],
      }).select("_id");
      if (exists) {
        mapping[legacyId] = exists._id;
        skipped++;
        continue;
      }
      const site = await Site.create({
        ...pickWritableFields(raw),
        owner: req.user._id,
        clientId: legacyId,
        legacyId,
        isFavorite: favoriteIds.has(legacyId) || raw.isFavorite === true,
        isTrashed: trashed,
        trashedAt: trashed ? new Date() : null,
        lastOpenedAt: new Date(),
      });
      mapping[legacyId] = site._id;
      created++;
    }
  };
  await run([...sites].reverse(), false);
  await run([...trash].reverse(), true);

  if (Array.isArray(favoriteTemplates)) {
    req.user.favoriteTemplates = [...new Set(favoriteTemplates.map(String))].slice(0, 200);
    await req.user.save();
  }

  res.status(201).json({ success: true, created, skipped, mapping });
});

// Public view of a site: never exposes the owner.
async function toPublicSite(site) {
  const settings = await SiteSetting.find({ owner: site.owner, siteClientId: site.clientId }).lean();
  const obj = site.toPublicJSON ? site.toPublicJSON() : site.toObject();
  delete obj.owner;
  delete obj.isTrashed;
  delete obj.__v;
  return { ...obj, settings: Object.fromEntries(settings.map((x) => [x.key, x.value])) };
}

// GET /api/public/sites/by-domain/:domain
const getSiteByDomain = asyncHandler(async (req, res) => {
  const domain = String(req.params.domain || "").trim().toLowerCase();
  const site = await Site.findOne({ customDomain: domain, isTrashed: false });
  if (!site) {
    res.status(404);
    throw new Error("No site is connected to this domain");
  }
  res.json({ success: true, site: await toPublicSite(site) });
});

// GET /api/public/sites/:id
const getPublicSite = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);
  const site = await Site.findOne({ _id: req.params.id, isTrashed: false });
  if (!site) {
    res.status(404);
    throw new Error("Site not found");
  }
  res.json({ success: true, site: await toPublicSite(site) });
});

module.exports = {
  WRITABLE_FIELDS,
  getSites,
  getTrashedSites,
  createSite,
  getSite,
  updateSite,
  markSiteOpened,
  setFavorite,
  duplicateSite,
  updateSiteDomain,
  updateSiteSubdomain,
  publishSite,
  unpublishSite,
  trashSite,
  restoreSite,
  deleteSitePermanently,
  emptyTrash,
  importSites,
  getSiteByDomain,
  getPublicSite,
};
