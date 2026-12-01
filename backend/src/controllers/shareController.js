const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const Site = require("../models/Site");
const User = require("../models/User");
const SiteCollaborator = require("../models/SiteCollaborator");
const { findOwnedSite } = require("../services/publishService");
const { sendMail, escapeHtml } = require("../services/mailer");
const { EMAIL_RE } = require("../utils/validators");
const { resolvePublicOrigin } = require("../utils/portalUrls");

const ROLES = ["Editor", "Viewer"];
const VISIBILITY = ["restricted", "anyone_with_link", "public"];
const fail = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};
const appUrl = (req) => resolvePublicOrigin(req);

async function ownerSite(req, res) {
  const site = await findOwnedSite(req.user._id, req.params.siteId);
  if (!site || site.isTrashed) fail(res, 404, "Site not found");
  return site;
}

const collabJson = (c) => ({ id: c._id, email: c.email, role: c.role, status: c.status, invitedAt: c.createdAt });

// GET /api/share/:siteId
const getShare = asyncHandler(async (req, res) => {
  const site = await ownerSite(req, res);
  const collaborators = await SiteCollaborator.find({ site: site._id }).sort({ createdAt: 1 });
  res.json({ success: true, collaborators: collaborators.map(collabJson), access: site.generalAccess });
});

// POST /api/share/:siteId/collaborators   { email, role }
const invite = asyncHandler(async (req, res) => {
  const site = await ownerSite(req, res);
  const email = String(req.body.email || "").trim().toLowerCase();
  const role = req.body.role || "Viewer";
  if (!EMAIL_RE.test(email)) fail(res, 400, "A valid email is required");
  if (!ROLES.includes(role)) fail(res, 400, `role must be one of: ${ROLES.join(", ")}`);
  if (email === req.user.email) fail(res, 400, "You already own this site");
  if (await SiteCollaborator.exists({ site: site._id, email })) fail(res, 409, "That person already has access");
  if ((await SiteCollaborator.countDocuments({ site: site._id })) >= 50) fail(res, 400, "Collaborator limit reached (50)");

  const existing = await User.findOne({ email }).select("_id");
  const collab = await SiteCollaborator.create({
    site: site._id,
    owner: req.user._id,
    email,
    role,
    user: existing ? existing._id : null,
    status: existing ? "active" : "pending",
  });

  const shareBaseUrl = appUrl(req);
  sendMail({
    to: email,
    subject: `${req.user.name} invited you to "${site.title}"`,
    text: `${req.user.name} gave you ${role} access to the site "${site.title}".\n\nOpen ${shareBaseUrl} and sign in${existing ? "" : " (create an account with this email address first)"} to see it under "Shared with me".`,
    html: `<p><b>${escapeHtml(req.user.name)}</b> gave you <b>${role}</b> access to <b>${escapeHtml(site.title)}</b>.</p><p><a href="${shareBaseUrl}">Open the app</a>${existing ? "" : " and create an account with this email address"}.</p>`,
  });

  res.status(201).json({ success: true, collaborator: collabJson(collab) });
});

// PATCH /api/share/:siteId/collaborators/:id   { role }
const changeRole = asyncHandler(async (req, res) => {
  const site = await ownerSite(req, res);
  if (!ROLES.includes(req.body.role)) fail(res, 400, `role must be one of: ${ROLES.join(", ")}`);
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) fail(res, 404, "Collaborator not found");
  const c = await SiteCollaborator.findOne({ _id: req.params.id, site: site._id });
  if (!c) fail(res, 404, "Collaborator not found");
  c.role = req.body.role;
  await c.save();
  res.json({ success: true, collaborator: collabJson(c) });
});

// DELETE /api/share/:siteId/collaborators/:id
const removeCollaborator = asyncHandler(async (req, res) => {
  const site = await ownerSite(req, res);
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) fail(res, 404, "Collaborator not found");
  const out = await SiteCollaborator.deleteOne({ _id: req.params.id, site: site._id });
  if (!out.deletedCount) fail(res, 404, "Collaborator not found");
  res.json({ success: true, message: "Access removed" });
});

// PUT /api/share/:siteId/access   { visibility, linkRole }
const setAccess = asyncHandler(async (req, res) => {
  const site = await ownerSite(req, res);
  const v = String(req.body.visibility || "").toLowerCase().replace(/\s+/g, "_");
  const map = { restricted: "restricted", anyone_with_the_link: "anyone_with_link", anyone_with_link: "anyone_with_link", public_on_the_web: "public", public: "public" };
  const visibility = map[v];
  if (!visibility || !VISIBILITY.includes(visibility)) fail(res, 400, `visibility must be one of: ${VISIBILITY.join(", ")}`);
  const linkRole = req.body.linkRole || site.generalAccess?.linkRole || "Viewer";
  if (!ROLES.includes(linkRole)) fail(res, 400, `linkRole must be one of: ${ROLES.join(", ")}`);
  site.generalAccess = { visibility, linkRole };
  await site.save();
  res.json({ success: true, access: site.generalAccess });
});

// GET /api/share/shared-with-me — sites other people shared with the current user
const sharedWithMe = asyncHandler(async (req, res) => {
  const links = await SiteCollaborator.find({ $or: [{ user: req.user._id }, { email: req.user.email }] }).lean();
  const sites = await Site.find({ _id: { $in: links.map((l) => l.site) }, isTrashed: false })
    .select("title thumb pageTitle owner updatedAt isPublished subdomain")
    .populate("owner", "name email")
    .lean();
  const roleBySite = new Map(links.map((l) => [String(l.site), l.role]));
  res.json({ success: true, sites: sites.map((s) => ({ ...s, role: roleBySite.get(String(s._id)) })) });
});

async function sharedSite(req, res, needEdit) {
  if (!mongoose.Types.ObjectId.isValid(req.params.siteId)) fail(res, 404, "Site not found");
  const link = await SiteCollaborator.findOne({
    site: req.params.siteId,
    $or: [{ user: req.user._id }, { email: req.user.email }],
  });
  if (!link) fail(res, 404, "Site not found");
  if (needEdit && link.role !== "Editor") fail(res, 403, "You have view-only access to this site");
  const site = await Site.findOne({ _id: req.params.siteId, isTrashed: false });
  if (!site) fail(res, 404, "Site not found");
  return { site, role: link.role };
}

// GET /api/share/shared-with-me/:siteId
const openShared = asyncHandler(async (req, res) => {
  const { site, role } = await sharedSite(req, res, false);
  res.json({ success: true, role, site });
});

const EDITABLE = ["title", "pageTitle", "blocks", "heroColor", "heroImage", "heroVideo", "siteBgColor", "thumb"];

// PUT /api/share/shared-with-me/:siteId  (Editors only)
const editShared = asyncHandler(async (req, res) => {
  const { site } = await sharedSite(req, res, true);
  for (const k of EDITABLE) if (req.body[k] !== undefined) site[k] = req.body[k];
  await site.save();
  res.json({ success: true, site });
});

// GET /api/share/link/:siteId — open a site through "General access" (no login needed for `public`)
const openByLink = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.siteId)) fail(res, 404, "Site not found");
  const site = await Site.findOne({ _id: req.params.siteId, isTrashed: false });
  if (!site || !site.generalAccess || site.generalAccess.visibility === "restricted") fail(res, 404, "Site not found");
  const obj = site.toObject();
  delete obj.owner;
  delete obj.publishedSnapshot;
  res.json({ success: true, role: site.generalAccess.linkRole, site: obj });
});

module.exports = { getShare, invite, changeRole, removeCollaborator, setAccess, sharedWithMe, openShared, editShared, openByLink };