const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const Site = require("../models/Site");

// Fields the client is allowed to write. Anything else in req.body is ignored,
// so a client can never overwrite `owner`, `_id`, `isTrashed`, etc directly.
const WRITABLE_FIELDS = [
  "title",
  "pageTitle",
  "thumb",
  "blocks",
  "heroColor",
  "heroImage",
  "siteBgColor",
  "themeFont",
  "titleSize",
  "fontWeight",
  "fontStyle",
  "bodySize",
  "textColor",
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
];

function pickWritableFields(body) {
  const out = {};
  for (const key of WRITABLE_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, key)) {
      out[key] = body[key];
    }
  }
  return out;
}

function assertValidId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const err = new Error("Invalid site id");
    err.statusCode = 400;
    throw err;
  }
}

// @route  GET /api/sites
// @desc   List the current user's non-trashed sites (most recently opened first)
// @access Private
const getSites = asyncHandler(async (req, res) => {
  const sites = await Site.find({ owner: req.user._id, isTrashed: false }).sort({
    lastOpenedAt: -1,
  });
  res.json({ success: true, count: sites.length, sites });
});

// @route  GET /api/sites/trash
// @desc   List the current user's trashed sites
// @access Private
const getTrashedSites = asyncHandler(async (req, res) => {
  const sites = await Site.find({ owner: req.user._id, isTrashed: true }).sort({
    trashedAt: -1,
  });
  res.json({ success: true, count: sites.length, sites });
});

// @route  POST /api/sites
// @desc   Create a new site (from a blank canvas or a template)
// @access Private
const createSite = asyncHandler(async (req, res) => {
  const data = pickWritableFields(req.body);
  const site = await Site.create({
    ...data,
    owner: req.user._id,
    lastOpenedAt: new Date(),
  });
  res.status(201).json({ success: true, site });
});

// @route  GET /api/sites/:id
// @access Private
const getSite = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);
  const site = await Site.findOne({ _id: req.params.id, owner: req.user._id });

  if (!site) {
    res.status(404);
    throw new Error("Site not found");
  }

  res.json({ success: true, site });
});

// @route  PUT /api/sites/:id
// @desc   Update any editor/page-builder fields (autosave target)
// @access Private
const updateSite = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);
  const data = pickWritableFields(req.body);

  const site = await Site.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id, isTrashed: false },
    { $set: data },
    { new: true, runValidators: true }
  );

  if (!site) {
    res.status(404);
    throw new Error("Site not found");
  }

  res.json({ success: true, site });
});

// @route  PATCH /api/sites/:id/open
// @desc   Mark a site as just-opened (bumps it to the top of "recent")
// @access Private
const markSiteOpened = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);

  const site = await Site.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id, isTrashed: false },
    { $set: { lastOpenedAt: new Date() } },
    { new: true }
  );

  if (!site) {
    res.status(404);
    throw new Error("Site not found");
  }

  res.json({ success: true, site });
});

// @route  PUT /api/sites/:id/domain
// @desc   Connect or disconnect a custom domain (empty string disconnects)
// @access Private
const updateSiteDomain = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);
  const { domain } = req.body;

  const cleaned = (domain || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/+$/, "");

  const site = await Site.findOne({ _id: req.params.id, owner: req.user._id });
  if (!site) {
    res.status(404);
    throw new Error("Site not found");
  }

  if (cleaned) {
    const taken = await Site.findOne({
      customDomain: cleaned,
      _id: { $ne: site._id },
    });
    if (taken) {
      res.status(400);
      throw new Error("That domain is already connected to another site");
    }
  }

  site.customDomain = cleaned;
  await site.save();

  res.json({ success: true, site });
});

// @route  DELETE /api/sites/:id
// @desc   Move a site to trash (soft delete)
// @access Private
const trashSite = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);

  const site = await Site.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id, isTrashed: false },
    { $set: { isTrashed: true, trashedAt: new Date() } },
    { new: true }
  );

  if (!site) {
    res.status(404);
    throw new Error("Site not found");
  }

  res.json({ success: true, message: "Site moved to trash", site });
});

// @route  POST /api/sites/:id/restore
// @desc   Restore a site out of trash
// @access Private
const restoreSite = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);

  const site = await Site.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id, isTrashed: true },
    { $set: { isTrashed: false, trashedAt: null, lastOpenedAt: new Date() } },
    { new: true }
  );

  if (!site) {
    res.status(404);
    throw new Error("Site not found in trash");
  }

  res.json({ success: true, message: "Site restored", site });
});

// @route  DELETE /api/sites/:id/permanent
// @desc   Permanently delete a site (must already be in trash)
// @access Private
const deleteSitePermanently = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);

  const site = await Site.findOneAndDelete({
    _id: req.params.id,
    owner: req.user._id,
    isTrashed: true,
  });

  if (!site) {
    res.status(404);
    throw new Error("Site not found in trash");
  }

  res.json({ success: true, message: "Site permanently deleted" });
});

// @route  GET /api/sites/public/by-domain/:domain
// @desc   Public lookup used to render a published site by its connected domain
// @access Public
const getSiteByDomain = asyncHandler(async (req, res) => {
  const domain = (req.params.domain || "").trim().toLowerCase();
  const site = await Site.findOne({ customDomain: domain, isTrashed: false });

  if (!site) {
    res.status(404);
    throw new Error("No site is connected to this domain");
  }

  res.json({ success: true, site });
});

module.exports = {
  getSites,
  getTrashedSites,
  createSite,
  getSite,
  updateSite,
  markSiteOpened,
  updateSiteDomain,
  trashSite,
  restoreSite,
  deleteSitePermanently,
  getSiteByDomain,
};
