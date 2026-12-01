const crypto = require("crypto");
const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const Site = require("../models/Site");
const PageView = require("../models/PageView");
const { findOwnedSite } = require("../services/publishService");

const BOT_RE = /bot|crawl|spider|slurp|facebookexternalhit|preview|monitor|curl|wget|python-requests|headless/i;
const today = () => new Date().toISOString().slice(0, 10);

function deviceOf(ua) {
  if (/ipad|tablet|kindle|silk/i.test(ua)) return "tablet";
  if (/mobi|iphone|android/i.test(ua)) return "mobile";
  return "desktop";
}
function hostOf(ref) {
  try {
    return new URL(ref).hostname.replace(/^www\./, "").slice(0, 100);
  } catch (e) {
    return "";
  }
}
// Visitor id rotates daily and is not reversible, so no tracking across days and no IP is stored.
const visitorId = (siteId, ip, ua, day) =>
  crypto.createHash("sha256").update(`${process.env.JWT_SECRET}|${siteId}|${day}|${ip}|${ua}`).digest("hex").slice(0, 24);

// POST /api/public/track/:siteId   { path, referrer }   -> 204
const track = asyncHandler(async (req, res) => {
  const { siteId } = req.params;
  const ua = String(req.get("user-agent") || "");
  if (!mongoose.Types.ObjectId.isValid(siteId) || !ua || BOT_RE.test(ua)) return res.status(204).end();
  const site = await Site.findOne({ _id: siteId, isPublished: true, isTrashed: false }).select("owner clientId");
  if (!site) return res.status(204).end();

  const b = req.body || {};
  const day = today();
  let path = String(b.path || "/").split("?")[0].slice(0, 200);
  if (!path.startsWith("/") && !path.startsWith("#")) path = `/${path}`;
  await PageView.create({
    owner: site.owner,
    site: site._id,
    siteClientId: site.clientId,
    path,
    referrer: hostOf(String(b.referrer || "")),
    device: deviceOf(ua),
    visitor: visitorId(siteId, req.ip || "", ua, day),
    day,
  });
  res.status(204).end();
});

const top = (map, n = 10) =>
  Object.entries(map)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([key, views]) => ({ key, views }));

// GET /api/analytics/:siteId?days=30
const stats = asyncHandler(async (req, res) => {
  const site = await findOwnedSite(req.user._id, req.params.siteId);
  if (!site) {
    res.status(404);
    throw new Error("Site not found");
  }
  const days = Math.min(90, Math.max(1, parseInt(req.query.days, 10) || 30));
  const since = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  const rows = await PageView.find({ site: site._id, day: { $gte: since } }).select("path referrer device visitor day").limit(200000).lean();

  const perDay = {};
  const uniquePerDay = {};
  const pages = {};
  const referrers = {};
  const devices = { desktop: 0, mobile: 0, tablet: 0 };
  const visitors = new Set();
  for (const r of rows) {
    perDay[r.day] = (perDay[r.day] || 0) + 1;
    (uniquePerDay[r.day] = uniquePerDay[r.day] || new Set()).add(r.visitor);
    pages[r.path] = (pages[r.path] || 0) + 1;
    if (r.referrer) referrers[r.referrer] = (referrers[r.referrer] || 0) + 1;
    devices[r.device] = (devices[r.device] || 0) + 1;
    visitors.add(`${r.day}|${r.visitor}`);
  }
  const series = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    series.push({ day: d, views: perDay[d] || 0, visitors: uniquePerDay[d] ? uniquePerDay[d].size : 0 });
  }
  res.json({
    success: true,
    days,
    totals: { views: rows.length, visitors: visitors.size },
    series,
    topPages: top(pages).map((p) => ({ path: p.key, views: p.views })),
    topReferrers: top(referrers).map((p) => ({ source: p.key, views: p.views })),
    devices,
  });
});

module.exports = { track, stats };