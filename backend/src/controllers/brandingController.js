const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const Site = require("../models/Site");
const SiteTheme = require("../models/SiteTheme");
const PublishedSite = require("../models/PublishedSite");
const Asset = require("../models/Asset");
const Upload = require("../models/Upload");
const { HttpError } = require("../utils/validators");

const baseUrl = (req) =>
  (
    process.env.PUBLIC_API_URL ||
    process.env.PUBLIC_BASE_URL ||
    `${req.protocol}://${req.get("host")}`
  ).replace(/\/+$/, "");

function normalizeLogoUrl(req, logo) {
  if (!logo) return null;
  if (logo.startsWith("http") || logo.startsWith("data:")) return logo;
  return `${baseUrl(req)}/uploads/${path.basename(logo)}`;
}

/**
 * Find a non-trashed site owned strictly by req.user._id.
 * Accepts either a 24-char MongoDB _id or a frontend clientId / legacyId.
 */
async function findUserSite(req, selectFields = null) {
  const id = String(req.params.siteId || "").trim();
  if (!id) throw new HttpError(400, "Site ID is required");

  const isMongoId = mongoose.Types.ObjectId.isValid(id) && id.length === 24;
  const idFilter = isMongoId
    ? { _id: id }
    : { $or: [{ clientId: id }, { legacyId: id }] };

  let query = Site.findOne({
    owner: req.user._id,
    isTrashed: false,
    ...idFilter,
  });
  if (selectFields) query = query.select(selectFields);

  const site = await query;
  if (!site) throw new HttpError(404, "Site not found");
  return site;
}

/**
 * Propagate updated branding (businessName / logoUrl) to Site, SiteTheme,
 * clientData, and any active PublishedSite snapshot so all views stay in sync.
 */
async function syncBrandingAcrossRecords(site, { businessName, logoUrl }) {
  const hasName = businessName !== undefined;
  const hasLogo = logoUrl !== undefined;

  if (hasName) {
    site.title = businessName;
    site.headerData = { ...(site.headerData || {}), siteName: businessName };
    site.markModified("headerData");
  }

  if (hasLogo) {
    site.logo = logoUrl || null;
  }

  site.extra = { ...(site.extra || {}), brandingConfigured: true };
  site.markModified("extra");

  if (site.clientData && typeof site.clientData === "object") {
    const nextClientData = { ...site.clientData };
    if (hasName) {
      nextClientData.title = businessName;
      nextClientData.siteName = businessName;
      nextClientData.headerData = {
        ...(nextClientData.headerData || {}),
        siteName: businessName,
      };
    }
    if (hasLogo) {
      nextClientData.logo = logoUrl || null;
    }
    site.clientData = nextClientData;
    site.markModified("clientData");
  }

  await site.save();

  // Keep SiteTheme in sync if a theme record exists for this site
  if (site.clientId) {
    const theme = await SiteTheme.findOne({
      owner: site.owner,
      siteClientId: site.clientId,
    });
    if (theme) {
      if (hasName) {
        theme.header = { ...(theme.header || {}), siteName: businessName };
        theme.markModified("header");
      }
      if (hasLogo) {
        theme.logo = logoUrl || null;
      }
      await theme.save();
    }
  }

  // Keep PublishedSite snapshot in sync so the live published site updates immediately
  if (site.isPublished) {
    const published = await PublishedSite.findOne({
      site: site._id,
      owner: site.owner,
    });
    if (published && published.snapshot && typeof published.snapshot === "object") {
      const nextSnap = { ...published.snapshot };
      if (hasName) {
        nextSnap.title = businessName;
        nextSnap.siteName = businessName;
        nextSnap.headerData = {
          ...(nextSnap.headerData || {}),
          siteName: businessName,
        };
      }
      if (hasLogo) {
        nextSnap.logo = logoUrl || null;
      }
      published.snapshot = nextSnap;
      published.markModified("snapshot");
      await published.save();
    }
  }
}

/**
 * GET /api/branding/:siteId
 * Returns the branding info (businessName, logoUrl) for one of the caller's sites.
 */
const getBranding = asyncHandler(async (req, res) => {
  const site = await findUserSite(req, "title logo headerData clientId extra");

  const businessName =
    (site.headerData && site.headerData.siteName) || site.title || "";
  const logoUrl = normalizeLogoUrl(req, site.logo);

  res.json({
    success: true,
    branding: {
      siteId: String(site._id),
      businessName,
      logoUrl,
      siteTitle: site.title,
      brandingConfigured: Boolean(site.extra && site.extra.brandingConfigured),
    },
  });
});

/**
 * PUT /api/branding/:siteId
 * Update businessName (and optionally logo URL) for a site.
 * Body: { businessName?, logoUrl? }
 */
const updateBranding = asyncHandler(async (req, res) => {
  const site = await findUserSite(req);
  const { businessName, logoUrl } = req.body || {};

  const updates = {};
  if (businessName !== undefined) {
    const trimmed = String(businessName).trim().slice(0, 120);
    if (trimmed.length < 2) {
      throw new HttpError(400, "Business name must be at least 2 characters");
    }
    updates.businessName = trimmed;
  }

  if (logoUrl !== undefined) {
    updates.logoUrl = logoUrl ? String(logoUrl).trim() : null;
  }

  await syncBrandingAcrossRecords(site, updates);

  const finalLogoUrl = normalizeLogoUrl(req, site.logo);

  res.json({
    success: true,
    branding: {
      siteId: String(site._id),
      businessName: (site.headerData && site.headerData.siteName) || site.title || "",
      logoUrl: finalLogoUrl,
      siteTitle: site.title,
      brandingConfigured: true,
    },
  });
});

/**
 * POST /api/branding/:siteId/logo
 * Uploads a new logo file for the site (multipart/form-data, field "logo").
 * Also accepts businessName in the same form submission.
 */
const uploadLogo = asyncHandler(async (req, res) => {
  const site = await findUserSite(req);
  if (!req.file) throw new HttpError(400, "No logo file was uploaded");

  const filename = req.file.filename;
  const mimetype = req.file.mimetype;
  const size = req.file.size;
  const name = String(req.body.name || req.file.originalname || "logo").slice(0, 200);
  const url = `${baseUrl(req)}/uploads/${filename}`;
  const fileBuffer =
    req.file.buffer ||
    (req.file.path ? await fs.promises.readFile(req.file.path).catch(() => Buffer.alloc(0)) : Buffer.alloc(0));

  // Persist to Asset + Upload collections (same as the existing upload flow)
  await Promise.all([
    Asset.create({
      owner: req.user._id,
      kind: "logo",
      name,
      filename,
      url,
      mimetype,
      size,
    }),
    Upload.create({
      owner: req.user._id,
      filename,
      originalName: name,
      mimetype,
      size,
      data: fileBuffer,
    }).catch(() => null),
  ]);

  const updates = { logoUrl: url };
  if (req.body.businessName !== undefined) {
    const bname = String(req.body.businessName).trim().slice(0, 120);
    if (bname.length >= 2) {
      updates.businessName = bname;
    }
  }

  await syncBrandingAcrossRecords(site, updates);

  res.status(201).json({
    success: true,
    branding: {
      siteId: String(site._id),
      businessName: (site.headerData && site.headerData.siteName) || site.title || "",
      logoUrl: url,
      siteTitle: site.title,
      brandingConfigured: true,
    },
    file: { url, filename, size, mimetype },
  });
});

/**
 * DELETE /api/branding/:siteId/logo
 * Removes the site's logo (sets logo to null).
 */
const deleteLogo = asyncHandler(async (req, res) => {
  const site = await findUserSite(req);

  await syncBrandingAcrossRecords(site, { logoUrl: null });

  res.json({
    success: true,
    message: "Logo removed",
    branding: {
      siteId: String(site._id),
      businessName: (site.headerData && site.headerData.siteName) || site.title || "",
      logoUrl: null,
      siteTitle: site.title,
    },
  });
});

module.exports = { getBranding, updateBranding, uploadLogo, deleteLogo };
