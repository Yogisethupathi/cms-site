const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const SiteVersion = require("../models/SiteVersion");
const { findOwnedSite } = require("../services/publishService");
const { createVersion, restoreVersion } = require("../services/versionService");

const fail = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};

async function ownerSite(req, res) {
  const site = await findOwnedSite(req.user._id, req.params.siteId);
  if (!site) fail(res, 404, "Site not found");
  return site;
}

async function ownerVersion(req, res, site) {
  if (!mongoose.Types.ObjectId.isValid(req.params.versionId)) fail(res, 404, "Version not found");
  const v = await SiteVersion.findOne({ _id: req.params.versionId, site: site._id });
  if (!v) fail(res, 404, "Version not found");
  return v;
}

// GET /api/versions/:siteId  — list (without the heavy snapshot)
const list = asyncHandler(async (req, res) => {
  const site = await ownerSite(req, res);
  const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 50));
  const versions = await SiteVersion.find({ site: site._id }).select("-snapshot").sort({ createdAt: -1 }).limit(limit).lean();
  res.json({ success: true, count: versions.length, versions });
});

// POST /api/versions/:siteId   { label }  — "Save a version now"
const create = asyncHandler(async (req, res) => {
  const site = await ownerSite(req, res);
  const v = await createVersion(site, { kind: "manual", label: req.body.label || "Saved version", userId: req.user._id });
  const { snapshot, ...meta } = v.toObject();
  res.status(201).json({ success: true, version: meta });
});

// GET /api/versions/:siteId/:versionId  — full snapshot (to preview)
const getOne = asyncHandler(async (req, res) => {
  const site = await ownerSite(req, res);
  const v = await ownerVersion(req, res, site);
  res.json({ success: true, version: v });
});

// POST /api/versions/:siteId/:versionId/restore
const restore = asyncHandler(async (req, res) => {
  const site = await ownerSite(req, res);
  const v = await ownerVersion(req, res, site);
  await restoreVersion(site, v, req.user._id);
  res.json({
    success: true,
    message: "Version restored. Reload the editor to see it (a backup of the previous state was saved).",
    site,
  });
});

// PATCH /api/versions/:siteId/:versionId  { label }
const rename = asyncHandler(async (req, res) => {
  const site = await ownerSite(req, res);
  const v = await ownerVersion(req, res, site);
  v.label = String(req.body.label || "").slice(0, 120);
  await v.save();
  res.json({ success: true, version: { _id: v._id, label: v.label } });
});

// DELETE /api/versions/:siteId/:versionId
const remove = asyncHandler(async (req, res) => {
  const site = await ownerSite(req, res);
  const v = await ownerVersion(req, res, site);
  await v.deleteOne();
  res.json({ success: true, message: "Version deleted" });
});

module.exports = { list, create, getOne, restore, rename, remove };