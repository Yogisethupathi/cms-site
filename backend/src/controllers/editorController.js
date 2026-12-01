const asyncHandler = require("express-async-handler");
const SiteTheme = require("../models/SiteTheme");
const SiteVersion = require("../models/SiteVersion");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");
const editorStore = require("../services/editorStore");
const { resolveSite, canEdit } = require("../services/access");

const fail = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};

async function open(req, res, needEdit) {
  const access = await resolveSite(req.user, req.params.siteId);
  if (!access) fail(res, 404, "Site not found");
  if (needEdit && !canEdit(access.role)) fail(res, 403, "You have view-only access to this site");
  return access;
}

const pageJson = (p) => ({ ...editorStore.docToPage(p), slug: p.slug, position: p.position });

// GET /api/editor/:siteId[?open=true]
// Everything the editor page needs for one site, in one call.
const load = asyncHandler(async (req, res) => {
  const { site, role } = await open(req, res, false);
  if (req.query.open === "true" && canEdit(role)) {
    site.lastOpenedAt = new Date();
    await site.save();
  }
  const owner = site.owner;
  const [theme, pages, settings, versions, products, coupons] = await Promise.all([
    SiteTheme.findOne({ owner, siteClientId: site.clientId }).lean(),
    editorStore.listPages(owner, site.clientId),
    editorStore.settingsMap(owner, site.clientId),
    SiteVersion.countDocuments({ site: site._id }),
    Product.countDocuments({ site: site._id }),
    Coupon.countDocuments({ owner, siteClientId: { $in: ["", site.clientId] } }),
  ]);
  // plain settings = everything that is not typed theme / pages
  const typed = new Set([...Object.keys(editorStore.THEME_FIELDS), "pages"]);
  const plain = Object.fromEntries(Object.entries(settings).filter(([k]) => !typed.has(k)));

  const siteObj = site.toObject();
  delete siteObj.owner;
  res.json({
    success: true,
    role,
    site: siteObj,
    theme: theme ? (({ _id, owner: o, siteClientId, __v, createdAt, updatedAt, ...rest }) => rest)(theme) : null,
    pages: pages.map(pageJson),
    settings: plain,
    publish: {
      isPublished: site.isPublished, publishedAt: site.publishedAt, subdomain: site.subdomain || null,
      customDomain: site.customDomain || null, domainVerified: site.domainVerified,
    },
    counts: { pages: pages.length, versions, products, coupons },
  });
});

// PUT /api/editor/:siteId/theme   (partial, typed)
const saveTheme = asyncHandler(async (req, res) => {
  const { site } = await open(req, res, true);
  const r = await editorStore.patchTheme(site.owner, site.clientId, req.body);
  if (r.error) fail(res, 400, r.error);
  const { _id, owner, siteClientId, __v, createdAt, updatedAt, ...theme } = r.theme;
  res.json({ success: true, theme });
});

// GET /api/editor/:siteId/pages
const listPages = asyncHandler(async (req, res) => {
  const { site } = await open(req, res, false);
  const pages = await editorStore.listPages(site.owner, site.clientId);
  res.json({ success: true, count: pages.length, pages: pages.map(pageJson) });
});

// PUT /api/editor/:siteId/pages   { pages: [...] }  — replace the whole set (what autosave does)
const replacePages = asyncHandler(async (req, res) => {
  const { site } = await open(req, res, true);
  const pages = (req.body || {}).pages;
  if (!Array.isArray(pages) || pages.length === 0 || pages.length > 60) fail(res, 400, "`pages` must be an array of 1-60 pages");
  if (pages.some((p) => !p || p.id === undefined || p.id === null)) fail(res, 400, "Every page needs an id");
  await editorStore.replacePages(site.owner, site.clientId, pages);
  res.json({ success: true, pages: (await editorStore.listPages(site.owner, site.clientId)).map(pageJson) });
});

// POST /api/editor/:siteId/pages   { name, pageTitle?, blocks?, seo? }
const createPage = asyncHandler(async (req, res) => {
  const { site } = await open(req, res, true);
  const b = req.body || {};
  if (typeof b.name !== "string" || !b.name.trim()) fail(res, 400, "Page name is required");
  if (b.blocks !== undefined && !Array.isArray(b.blocks)) fail(res, 400, "blocks must be an array");
  const count = (await editorStore.listPages(site.owner, site.clientId)).length;
  if (count >= 60) fail(res, 400, "Page limit reached (60)");
  const page = await editorStore.addPage(site.owner, site.clientId, { ...b, name: b.name.trim().slice(0, 120) });
  res.status(201).json({ success: true, page });
});

// PATCH /api/editor/:siteId/pages/:pageId   { name?, pageTitle?, blocks?, seo? }
const updatePage = asyncHandler(async (req, res) => {
  const { site } = await open(req, res, true);
  const b = req.body || {};
  if (b.name !== undefined && (typeof b.name !== "string" || !b.name.trim())) fail(res, 400, "Page name can't be empty");
  if (b.blocks !== undefined && !Array.isArray(b.blocks)) fail(res, 400, "blocks must be an array");
  const page = await editorStore.updatePage(site.owner, site.clientId, req.params.pageId, b);
  if (!page) fail(res, 404, "Page not found");
  res.json({ success: true, page });
});

// DELETE /api/editor/:siteId/pages/:pageId
const deletePage = asyncHandler(async (req, res) => {
  const { site } = await open(req, res, true);
  const r = await editorStore.removePage(site.owner, site.clientId, req.params.pageId);
  if (!r.ok) fail(res, r.reason === "Page not found" ? 404 : 400, r.reason);
  res.json({ success: true, message: "Page deleted" });
});

// PUT /api/editor/:siteId/pages/order   { order: [pageId, ...] }
const reorderPages = asyncHandler(async (req, res) => {
  const { site } = await open(req, res, true);
  const order = (req.body || {}).order;
  if (!Array.isArray(order)) fail(res, 400, "`order` must be an array of page ids");
  const finalOrder = await editorStore.reorderPages(site.owner, site.clientId, order);
  res.json({ success: true, order: finalOrder });
});

module.exports = { load, saveTheme, listPages, replacePages, createPage, updatePage, deletePage, reorderPages };
