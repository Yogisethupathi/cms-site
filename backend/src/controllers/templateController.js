const asyncHandler = require("express-async-handler");
const Site = require("../models/Site");
const SiteTheme = require("../models/SiteTheme");
const Template = require("../models/Template");
const { docToSite } = require("../services/syncService");
const editorStore = require("../services/editorStore");
const { resolveSite, canEdit } = require("../services/access");
const { seedCatalog } = require("../services/templateCatalog");
const { clamp } = require("../utils/validators");

const KINDS = ["home", "website"];
const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const fail = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};
const isAdmin = (u) => u && (u.role === "admin" || u.role === "super_admin");

const light = (t) => ({
  kind: t.kind,
  templateId: t.templateId,
  title: t.title,
  category: t.category,
  tag: t.tag,
  description: t.description,
  price: t.price,
  siteName: t.siteName,
  pageTitle: t.pageTitle,
  heroColor: t.heroColor,
  thumbnail: t.thumbnail,
  featured: t.featured,
  active: t.active,
  usageCount: t.usageCount,
  sortOrder: t.sortOrder,
});

// GET /api/templates?kind=&category=&q=&featured=true&full=true&inactive=true
const list = asyncHandler(async (req, res) => {
  const filter = {};
  if (KINDS.includes(req.query.kind)) filter.kind = req.query.kind;
  if (typeof req.query.category === "string" && req.query.category && req.query.category !== "all") filter.category = req.query.category;
  if (req.query.featured === "true") filter.featured = true;
  if (!(req.query.inactive === "true" && isAdmin(req.user))) filter.active = true;
  if (typeof req.query.q === "string" && req.query.q.trim()) {
    const re = new RegExp(escapeRe(req.query.q.trim()), "i");
    filter.$or = [{ title: re }, { tag: re }, { description: re }, { templateId: re }, { siteName: re }];
  }
  const rows = await Template.find(filter).sort({ sortOrder: 1, title: 1 }).lean();
  res.json({ success: true, count: rows.length, templates: req.query.full === "true" ? rows : rows.map(light) });
});

// GET /api/templates/categories?kind=home
const categories = asyncHandler(async (req, res) => {
  const filter = { active: true };
  if (KINDS.includes(req.query.kind)) filter.kind = req.query.kind;
  const rows = await Template.find(filter).select("category").lean();
  const counts = {};
  for (const r of rows) counts[r.category] = (counts[r.category] || 0) + 1;
  res.json({
    success: true,
    total: rows.length,
    categories: Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([id, count]) => ({ id, count })),
  });
});

// GET /api/templates/:kind/:templateId — the complete definition
const getOne = asyncHandler(async (req, res) => {
  const t = await Template.findOne({ kind: req.params.kind, templateId: req.params.templateId, ...(isAdmin(req.user) ? {} : { active: true }) }).lean();
  if (!t) fail(res, 404, "Template not found");
  res.json({ success: true, template: t });
});

// POST /api/templates/home/:templateId/use   { title?, pageTitle?, blocks? }
// Creates a site from a Home template. Blocks are built by the editor, so the client may send them.
const useHome = asyncHandler(async (req, res) => {
  const t = await Template.findOne({ kind: "home", templateId: req.params.templateId, active: true });
  if (!t) fail(res, 404, "Template not found");
  const b = req.body || {};
  if (b.blocks !== undefined && !Array.isArray(b.blocks)) fail(res, 400, "blocks must be an array");

  let clientId = Date.now();
  while (await Site.exists({ owner: req.user._id, clientId: String(clientId) })) clientId += 1;
  const site = await Site.create({
    owner: req.user._id,
    clientId: String(clientId),
    title: clamp(b.title, 120) || t.siteName || t.title,
    pageTitle: b.pageTitle !== undefined ? clamp(b.pageTitle, 300) : t.pageTitle,
    thumb: t.templateId,
    templateId: t.templateId,
    heroColor: t.heroColor || undefined,
    heroImage: t.heroImage || null,
    blocks: b.blocks || [],
    extra: { opened: "Opened just now" },
    lastOpenedAt: new Date(),
  });
  await Template.updateOne({ _id: t._id }, { $inc: { usageCount: 1 } });
  res.status(201).json({ success: true, site: docToSite(site.toObject()), siteId: site._id });
});

// POST /api/templates/website/:templateId/apply   { siteId, variantIndex? }
// Applies a full-look preset (header/hero theme, font, sizes, colours, hero copy) to a site.
const applyWebsite = asyncHandler(async (req, res) => {
  const t = await Template.findOne({ kind: "website", templateId: req.params.templateId, active: true });
  if (!t) fail(res, 404, "Template not found");
  const access = await resolveSite(req.user, String((req.body || {}).siteId || ""));
  if (!access) fail(res, 404, "Site not found");
  if (!canEdit(access.role)) fail(res, 403, "You have view-only access to this site");
  const { site } = access;

  const d = t.data || {};
  const variants = Array.isArray(d.variants) ? d.variants : [];
  const vi = req.body.variantIndex === undefined ? 0 : parseInt(req.body.variantIndex, 10);
  if (!(vi >= 0 && vi < Math.max(1, variants.length))) fail(res, 400, "variantIndex is out of range");
  const v = variants[vi] || {};

  const existing = (await SiteTheme.findOne({ owner: site.owner, siteClientId: site.clientId }).lean()) || {};
  const c = d.content || null;
  const hero = { ...(existing.hero || {}), theme: d.heroTheme };
  if (c) {
    Object.assign(hero, {
      showBadge: true, badgeText: c.badgeText, showSubtitle: true, subtitle: c.subtitle,
      showPrimaryBtn: true, primaryBtnText: c.primaryBtnText, showSecondaryBtn: true, secondaryBtnText: c.secondaryBtnText,
      spotlightTag: c.spotlightTag, spotlightTitle: c.spotlightTitle, spotlightDesc: c.spotlightDesc,
      spotlightInfo: c.spotlightInfo, spotlightAction: c.spotlightAction,
    });
  }
  const r = await editorStore.patchTheme(site.owner, site.clientId, {
    font: d.font,
    titleSize: d.titleSize,
    fontWeight: String(d.fontWeight),
    bodySize: d.bodySize,
    textColor: v.textColor || d.textColor,
    siteBgColor: v.siteBgColor || d.siteBgColor,
    activeTemplateId: d.id,
    header: { ...(existing.header || {}), theme: d.headerTheme },
    hero,
  });
  if (r.error) fail(res, 400, r.error);
  await Template.updateOne({ _id: t._id }, { $inc: { usageCount: 1 } });
  res.json({ success: true, theme: r.theme, message: "Template applied. Reload the editor to see it." });
});

// ---------------------------------------------------------------- admin

function readTemplate(b, partial) {
  const out = {};
  const text = (k, n) => {
    if (b[k] !== undefined) out[k] = clamp(b[k], n);
  };
  if (!partial || b.title !== undefined) {
    out.title = clamp(b.title, 200);
    if (!out.title) throw Object.assign(new Error("title is required"), { statusCode: 400 });
  }
  text("category", 60); text("tag", 60); text("description", 500); text("price", 30); text("siteName", 120);
  text("pageTitle", 300); text("heroColor", 30); text("heroImage", 1000); text("thumbnail", 1000);
  if (b.featured !== undefined) out.featured = Boolean(b.featured);
  if (b.active !== undefined) out.active = Boolean(b.active);
  if (b.sortOrder !== undefined) out.sortOrder = parseInt(b.sortOrder, 10) || 0;
  if (b.data !== undefined) {
    if (!b.data || typeof b.data !== "object" || Array.isArray(b.data) || JSON.stringify(b.data).length > 500000) {
      throw Object.assign(new Error("data must be an object"), { statusCode: 400 });
    }
    out.data = b.data;
  }
  return out;
}

// POST /api/templates   { kind, templateId, title, ... }   (admin)
const create = asyncHandler(async (req, res) => {
  const b = req.body || {};
  if (!KINDS.includes(b.kind)) fail(res, 400, "kind must be 'home' or 'website'");
  const templateId = clamp(b.templateId, 80).toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]{1,78}$/.test(templateId)) fail(res, 400, "templateId must be lowercase letters, numbers and hyphens");
  if (await Template.exists({ kind: b.kind, templateId })) fail(res, 409, "A template with that id already exists");
  const t = await Template.create({ kind: b.kind, templateId, ...readTemplate(b, false) });
  res.status(201).json({ success: true, template: t });
});

// PATCH /api/templates/:kind/:templateId   (admin)
const update = asyncHandler(async (req, res) => {
  const t = await Template.findOne({ kind: req.params.kind, templateId: req.params.templateId });
  if (!t) fail(res, 404, "Template not found");
  t.set(readTemplate(req.body || {}, true));
  await t.save();
  res.json({ success: true, template: t });
});

// DELETE /api/templates/:kind/:templateId   (admin) — hides built-ins instead of deleting them? no: deletes.
const remove = asyncHandler(async (req, res) => {
  const out = await Template.deleteOne({ kind: req.params.kind, templateId: req.params.templateId });
  if (!out.deletedCount) fail(res, 404, "Template not found");
  res.json({ success: true, message: "Template deleted" });
});

// POST /api/templates/import   { homeTemplates?: [...], websiteTemplates?: [...] }   (admin)
// Accepts the frontend's own constants (TEMPLATES / WEBSITE_TEMPLATES) as they are.
const importTemplates = asyncHandler(async (req, res) => {
  const { homeTemplates = [], websiteTemplates = [] } = req.body || {};
  if (!Array.isArray(homeTemplates) || !Array.isArray(websiteTemplates)) fail(res, 400, "homeTemplates and websiteTemplates must be arrays");
  if (homeTemplates.length + websiteTemplates.length > 500) fail(res, 400, "Too many templates (max 500 per import)");
  const str = (v) => (typeof v === "string" ? v : "");
  const docs = [
    ...homeTemplates.filter((t) => t && t.id && t.title).map((t, i) => ({ kind: "home", templateId: String(t.id), title: str(t.title), category: str(t.category) || "all", tag: str(t.tag), description: str(t.desc), price: str(t.price), siteName: str(t.siteName), pageTitle: str(t.pageTitle), heroColor: str(t.heroColor), heroImage: str(t.heroImage), thumbnail: str(t.heroImage), data: t, sortOrder: 1000 + i })),
    ...websiteTemplates.filter((t) => t && t.id && t.name).map((t, i) => ({ kind: "website", templateId: String(t.id), title: str(t.name), category: str(t.category) || "all", description: str(t.desc), thumbnail: str(t.image), data: t, sortOrder: 1000 + i })),
  ];
  if (!docs.length) fail(res, 400, "Nothing to import");
  await Template.bulkWrite(docs.map((d) => ({ updateOne: { filter: { kind: d.kind, templateId: d.templateId }, update: { $set: d }, upsert: true } })), { ordered: false });
  res.json({ success: true, imported: docs.length });
});

// POST /api/templates/reseed   { force? }   (admin)
const reseed = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await seedCatalog({ force: Boolean((req.body || {}).force) })) });
});

module.exports = { list, categories, getOne, useHome, applyWebsite, create, update, remove, importTemplates, reseed };
