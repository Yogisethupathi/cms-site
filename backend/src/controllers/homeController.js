const asyncHandler = require("express-async-handler");
const Site = require("../models/Site");
const Page = require("../models/Page");
const Template = require("../models/Template");
const Order = require("../models/Order");
const Submission = require("../models/Submission");
const Notification = require("../models/Notification");
const SiteCollaborator = require("../models/SiteCollaborator");
const UserPreference = require("../models/UserPreference");
const { fromClientId } = require("../services/syncService");
const { getOrCreate, shape } = require("./preferencesController");

const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const lightTemplate = (t) => ({
  templateId: t.templateId, title: t.title, category: t.category, tag: t.tag, description: t.description,
  price: t.price, heroColor: t.heroColor, thumbnail: t.thumbnail, featured: t.featured, usageCount: t.usageCount,
});

function siteCard(s, favSet, pageCounts) {
  return {
    id: fromClientId(s.clientId),
    clientId: s.clientId,
    _id: s._id,
    title: s.title,
    pageTitle: s.pageTitle,
    thumb: s.thumb,
    templateId: s.templateId || null,
    heroColor: s.heroColor,
    heroImage: s.heroImage || null,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
    lastOpenedAt: s.lastOpenedAt,
    isPublished: Boolean(s.isPublished),
    publishedAt: s.publishedAt || null,
    subdomain: s.subdomain || null,
    customDomain: s.customDomain || null,
    isFavorite: favSet.has(s.clientId),
    pageCount: pageCounts.get(s.clientId) || 0,
  };
}

// GET /api/home?limit=24
// Everything the Home page needs in one call.
const overview = asyncHandler(async (req, res) => {
  const owner = req.user._id;
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 24));
  const [prefs, sites, trashedCount, templates, unread, links, orders, newSubs] = await Promise.all([
    getOrCreate(owner),
    Site.find({ owner, isTrashed: false }).sort({ lastOpenedAt: -1 }).lean(),
    Site.countDocuments({ owner, isTrashed: true }),
    Template.find({ kind: "home", active: true }).sort({ sortOrder: 1 }).lean(),
    Notification.countDocuments({ user: owner, read: false }),
    SiteCollaborator.countDocuments({ $or: [{ user: owner }, { email: req.user.email }] }),
    Order.find({ owner }).select("status total createdAt").lean(),
    Submission.countDocuments({ owner, status: "new" }),
  ]);

  const pages = await Page.find({ owner, siteClientId: { $in: sites.map((s) => s.clientId) } }).select("siteClientId").lean();
  const pageCounts = new Map();
  for (const p of pages) pageCounts.set(p.siteClientId, (pageCounts.get(p.siteClientId) || 0) + 1);

  const favSet = new Set(prefs.favoriteSiteIds);
  const cards = sites.map((s) => siteCard(s, favSet, pageCounts));
  const dayAgo = Date.now() - 86400000;
  const catCounts = {};
  for (const t of templates) catCounts[t.category] = (catCounts[t.category] || 0) + 1;

  res.json({
    success: true,
    user: { name: req.user.name, email: req.user.email, role: req.user.role },
    stats: {
      sites: sites.length,
      published: sites.filter((s) => s.isPublished).length,
      drafts: sites.filter((s) => !s.isPublished).length,
      trashed: trashedCount,
      favorites: cards.filter((c) => c.isFavorite).length,
      sharedWithMe: links,
      unreadNotifications: unread,
      newSubmissions: newSubs,
      orders: { total: orders.length, new: orders.filter((o) => o.status === "placed").length, last24h: orders.filter((o) => new Date(o.createdAt).getTime() > dayAgo).length },
    },
    recentSites: cards.slice(0, limit),
    favoriteSites: cards.filter((c) => c.isFavorite),
    templates: templates.map(lightTemplate),
    categories: Object.entries(catCounts).map(([id, count]) => ({ id, count })),
    preferences: shape(prefs),
  });
});

// GET /api/home/search?q=
const search = asyncHandler(async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 80) : "";
  if (q.length < 1) return res.json({ success: true, query: q, sites: [], templates: [] });
  const re = new RegExp(escapeRe(q), "i");
  const [sites, templates, prefs] = await Promise.all([
    Site.find({ owner: req.user._id, isTrashed: false, $or: [{ title: re }, { pageTitle: re }, { subdomain: re }, { customDomain: re }] }).sort({ lastOpenedAt: -1 }).limit(20).lean(),
    Template.find({ kind: "home", active: true, $or: [{ title: re }, { tag: re }, { description: re }, { category: re }, { templateId: re }] }).sort({ sortOrder: 1 }).limit(20).lean(),
    getOrCreate(req.user._id),
  ]);

  if (q.length >= 2) {
    prefs.recentSearches = [q, ...prefs.recentSearches.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 10);
    await prefs.save();
  }
  const favSet = new Set(prefs.favoriteSiteIds);
  res.json({ success: true, query: q, sites: sites.map((s) => siteCard(s, favSet, new Map())), templates: templates.map(lightTemplate) });
});

module.exports = { overview, search };
