const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const Site = require("../models/Site");
const PublishedSite = require("../models/PublishedSite");
const { HttpError, assertValidId, cleanDomain, cleanSubdomain } = require("../utils/validators");

const live = { isTrashed: false, isPublished: true };
const publishedSitesJsonPath = path.resolve(__dirname, "../../../shared/data/published_sites.json");

function findInSharedPublishedJson(predicate) {
  try {
    if (!fs.existsSync(publishedSitesJsonPath)) return null;
    const list = JSON.parse(fs.readFileSync(publishedSitesJsonPath, "utf8"));
    if (!Array.isArray(list)) return null;
    const match = list.find((item) => item && item.publicationStatus === "published" && predicate(item));
    if (!match) return null;
    const snap = match.snapshot || {};
    return {
      site: {
        id: match.projectId || match.clientId,
        clientId: match.clientId,
        siteName: snap.siteName || snap.title || match.projectName || "Published Website",
        title: snap.title || snap.siteName || match.projectName || "Published Website",
        pageTitle: snap.pageTitle || "",
        heroColor: snap.heroColor || "#2f3b40",
        heroImage: snap.heroImage || null,
        heroVideo: snap.heroVideo || null,
        blocks: snap.blocks || [],
        pages: snap.pages || [],
        siteMode: snap.siteMode || "single",
        siteBgColor: snap.siteBgColor || "#ffffff",
        cartBg: snap.cartBg || snap.cartBgColor || "",
        cartText: snap.cartText || snap.cartTextColor || "",
        toastBg: snap.toastBg || "",
        toastText: snap.toastText || "",
        templateId: snap.templateId || null,
        subdomain: match.subdomain,
        customDomain: match.customDomain || null,
      },
      meta: {
        projectId: match.projectId,
        projectName: match.projectName,
        subdomain: match.subdomain,
        publishedVersion: match.publishedVersion || 1,
        publishedAt: match.publishedAt,
      },
    };
  } catch {
    return null;
  }
}

// GET /api/public/sites/by-domain/:domain
const getSiteByDomain = asyncHandler(async (req, res) => {
  const domain = cleanDomain(req.params.domain);
  if (domain && mongoose.connection.readyState === 1) {
    const site = await Site.findOne({ customDomain: domain, ...live });
    if (site) return res.json({ success: true, site: site.toPublicJSON() });
    const pub = await PublishedSite.findOne({ customDomain: domain, publicationStatus: "published" });
    if (pub) return res.json({ success: true, site: pub.snapshot || pub, meta: { projectId: pub.projectId, subdomain: pub.subdomain } });
  }
  const jsonMatch = domain && findInSharedPublishedJson((s) => String(s.customDomain || "").toLowerCase() === domain);
  if (jsonMatch) return res.json({ success: true, ...jsonMatch });
  throw new HttpError(404, "No published site is connected to this domain");
});

// GET /api/public/sites/by-subdomain/:sub
const getSiteBySubdomain = asyncHandler(async (req, res) => {
  const sub = cleanSubdomain(req.params.sub || req.params.subdomain);
  if (sub && mongoose.connection.readyState === 1) {
    const site = await Site.findOne({ subdomain: sub, ...live });
    if (site) return res.json({ success: true, site: site.toPublicJSON() });
    const pub = await PublishedSite.findOne({ subdomain: sub, publicationStatus: "published" });
    if (pub) {
      return res.json({
        success: true,
        site: { ...(pub.snapshot || {}), subdomain: pub.subdomain, projectName: pub.projectName },
        meta: { projectId: pub.projectId, projectName: pub.projectName, subdomain: pub.subdomain, publishedVersion: pub.publishedVersion, publishedAt: pub.publishedAt },
      });
    }
  }
  const jsonMatch = sub && findInSharedPublishedJson((s) => String(s.subdomain || "").toLowerCase() === sub);
  if (jsonMatch) return res.json({ success: true, ...jsonMatch });
  throw new HttpError(404, "No published site found for this address");
});

// GET /api/public/sites/:id
const getPublishedSite = asyncHandler(async (req, res) => {
  assertValidId(req.params.id, "site id");
  const site = await Site.findOne({ _id: req.params.id, ...live });
  if (!site) throw new HttpError(404, "Site not found");
  res.json({ success: true, site: site.toPublicJSON() });
});

module.exports = { getSiteByDomain, getSiteBySubdomain, getPublishedSite };
