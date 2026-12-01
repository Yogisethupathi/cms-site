const asyncHandler = require("express-async-handler");
const UserPreference = require("../models/UserPreference");
const { fromClientId } = require("../services/syncService");

const VIEWS = ["grid", "list"];
const SORTS = ["recent", "name", "created", "modified"];
const fail = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};

async function getOrCreate(userId) {
  let p = await UserPreference.findOne({ user: userId });
  if (!p) p = await UserPreference.create({ user: userId });
  return p;
}

const shape = (p) => ({
  favoriteSiteIds: p.favoriteSiteIds.map(fromClientId),
  favoriteTemplateIds: p.favoriteTemplateIds,
  home: { view: p.home.view, sortBy: p.home.sortBy, category: p.home.category },
  recentSearches: p.recentSearches,
  ui: p.ui || {},
});

// GET /api/preferences
const get = asyncHandler(async (req, res) => {
  res.json({ success: true, preferences: shape(await getOrCreate(req.user._id)) });
});

// PATCH /api/preferences   { home?: {view, sortBy, category}, ui?: {...} }
const patch = asyncHandler(async (req, res) => {
  const b = req.body || {};
  const p = await getOrCreate(req.user._id);
  if (b.home !== undefined) {
    if (!b.home || typeof b.home !== "object") fail(res, 400, "home must be an object");
    if (b.home.view !== undefined) {
      if (!VIEWS.includes(b.home.view)) fail(res, 400, `home.view must be one of: ${VIEWS.join(", ")}`);
      p.home.view = b.home.view;
    }
    if (b.home.sortBy !== undefined) {
      if (!SORTS.includes(b.home.sortBy)) fail(res, 400, `home.sortBy must be one of: ${SORTS.join(", ")}`);
      p.home.sortBy = b.home.sortBy;
    }
    if (b.home.category !== undefined) p.home.category = String(b.home.category).slice(0, 60);
  }
  if (b.ui !== undefined) {
    if (!b.ui || typeof b.ui !== "object" || Array.isArray(b.ui)) fail(res, 400, "ui must be an object");
    const merged = { ...(p.ui || {}), ...b.ui };
    if (JSON.stringify(merged).length > 20000) fail(res, 413, "ui settings are too large");
    for (const k of Object.keys(merged)) if (k.startsWith("$") || k.includes(".")) delete merged[k];
    p.ui = merged;
    p.markModified("ui");
  }
  await p.save();
  res.json({ success: true, preferences: shape(p) });
});

// POST /api/preferences/favorites/:kind/:id   { favorite?: boolean }   kind = sites | templates
const toggleFavorite = asyncHandler(async (req, res) => {
  const { kind } = req.params;
  if (!["sites", "templates"].includes(kind)) fail(res, 404, "Unknown favourites list");
  const id = String(req.params.id).slice(0, 80);
  const p = await getOrCreate(req.user._id);
  const field = kind === "sites" ? "favoriteSiteIds" : "favoriteTemplateIds";
  const has = p[field].includes(id);
  const want = (req.body || {}).favorite === undefined ? !has : Boolean((req.body || {}).favorite);
  if (want && !has) {
    if (p[field].length >= 500) fail(res, 400, "Favourites limit reached");
    p[field] = [...p[field], id];
  }
  if (!want && has) p[field] = p[field].filter((x) => x !== id);
  await p.save();
  res.json({ success: true, favorite: want, preferences: shape(p) });
});

// DELETE /api/preferences/searches
const clearSearches = asyncHandler(async (req, res) => {
  const p = await getOrCreate(req.user._id);
  p.recentSearches = [];
  await p.save();
  res.json({ success: true, preferences: shape(p) });
});

module.exports = { get, patch, toggleFavorite, clearSearches, getOrCreate, shape };
