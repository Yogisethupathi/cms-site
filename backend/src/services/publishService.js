const Site = require("../models/Site");
const SiteSetting = require("../models/SiteSetting");
const SiteTheme = require("../models/SiteTheme");
const Page = require("../models/Page");

/** Everything a public renderer needs to show a site, frozen at publish time. */
async function buildSnapshot(site) {
  const [settings, theme, pageDocs] = await Promise.all([
    SiteSetting.find({ owner: site.owner, siteClientId: site.clientId }).lean(),
    SiteTheme.findOne({ owner: site.owner, siteClientId: site.clientId }).lean(),
    Page.find({ owner: site.owner, siteClientId: site.clientId }).sort({ position: 1, createdAt: 1 }).lean(),
  ]);
  const obj = site.toObject();
  const pages =
    Array.isArray(obj.pages) && obj.pages.length > 0
      ? obj.pages
      : pageDocs.length > 0
      ? pageDocs.map((p) => ({
          id: /^\d{1,15}$/.test(String(p.pageId)) ? Number(p.pageId) : p.pageId,
          name: p.name,
          pageTitle: p.pageTitle,
          blocks: p.blocks || [],
          ...(p.seo ? { seo: p.seo } : {}),
          ...(p.extra || {}),
        }))
      : Array.isArray(obj.blocks) && obj.blocks.length > 0
      ? [
          {
            id: 1,
            name: "Home",
            pageTitle: obj.pageTitle || obj.title || "Home",
            blocks: obj.blocks,
          },
        ]
      : [];

  return {
    id: String(site._id),
    clientId: site.clientId,
    title: obj.title,
    siteName: obj.title,
    pageTitle: obj.pageTitle,
    thumb: obj.thumb,
    templateId: obj.templateId,
    activeTemplate: theme?.activeTemplateId || obj.activeTemplate || null,
    logo: theme?.logo ?? obj.logo ?? null,
    blocks: obj.blocks,
    pages,
    siteMode: theme?.mode || obj.siteMode || "multi",
    heroColor: obj.heroColor,
    heroImage: obj.heroImage,
    heroVideo: obj.heroVideo,
    siteBgColor: theme?.siteBgColor || obj.siteBgColor || "#ffffff",
    themeFont: theme?.font || obj.themeFont || "google-sans",
    titleSize: theme?.titleSize ?? obj.titleSize ?? 56,
    fontWeight: theme?.fontWeight || obj.fontWeight || "300",
    fontStyle: theme?.fontStyle || obj.fontStyle || "normal",
    bodySize: theme?.bodySize || obj.bodySize || "text-base",
    textColor: theme?.textColor || obj.textColor || "#000000",
    showHeader: theme?.showHeader !== undefined ? theme.showHeader : obj.showHeader !== false,
    headerData: theme?.header || obj.headerData || {},
    showHero: theme?.showHero !== undefined ? theme.showHero : obj.showHero !== false,
    heroData: theme?.hero || obj.heroData || {},
    heroPositions: theme?.heroPositions || {
      title: obj.heroTitlePos || null,
      subtitle: obj.heroSubtitlePos || null,
      badge: obj.heroBadgePos || null,
      buttons: obj.heroButtonsPos || null,
      siteName: obj.heroSitenamePos || null,
      spotlight: obj.heroSpotlightPos || null,
    },
    cartBg: theme?.cart?.bg || obj.cartBg || null,
    cartText: theme?.cart?.text || obj.cartText || null,
    toastBg: theme?.toast?.bg || obj.toastBg || null,
    toastText: theme?.toast?.text || obj.toastText || null,
    extra: obj.extra,
    settings: Object.fromEntries(settings.map((s) => [s.key, s.value])),
  };
}

function publicView(site, snapshot) {
  const snap = snapshot || {};
  return {
    ...snap,
    id: String(site._id),
    clientId: site.clientId || snap.clientId || String(site._id),
    siteName: snap.siteName || snap.title || site.title || "Published Website",
    title: snap.title || snap.siteName || site.title || "Published Website",
    blocks: snap.blocks || site.blocks || [],
    pages:
      Array.isArray(snap.pages) && snap.pages.length > 0
        ? snap.pages
        : Array.isArray(site.pages) && site.pages.length > 0
        ? site.pages
        : Array.isArray(snap.blocks || site.blocks) && (snap.blocks || site.blocks).length > 0
        ? [
            {
              id: 1,
              name: "Home",
              pageTitle: snap.pageTitle || site.pageTitle || site.title || "Home",
              blocks: snap.blocks || site.blocks,
            },
          ]
        : [],
    siteMode: snap.siteMode || site.siteMode || "multi",
    logo: snap.logo !== undefined ? snap.logo : site.logo || null,
    showHeader: snap.showHeader !== undefined ? snap.showHeader : site.showHeader !== false,
    headerData: snap.headerData || site.headerData || null,
    showHero: snap.showHero !== undefined ? snap.showHero : site.showHero !== false,
    heroData: snap.heroData || site.heroData || null,
    activeTemplate: snap.activeTemplate || site.activeTemplate || null,
    themeFont: snap.themeFont || site.themeFont || "google-sans",
    titleSize: snap.titleSize ?? site.titleSize ?? 56,
    fontWeight: snap.fontWeight || site.fontWeight || "300",
    fontStyle: snap.fontStyle || site.fontStyle || "normal",
    bodySize: snap.bodySize || site.bodySize || "text-base",
    textColor: snap.textColor || site.textColor || "#000000",
    heroPositions: snap.heroPositions || null,
    cartBg: snap.cartBg || snap.cartBgColor || site.cartBg || null,
    cartText: snap.cartText || snap.cartTextColor || site.cartText || null,
    toastBg: snap.toastBg || snap.toastBgColor || site.toastBg || null,
    toastText: snap.toastText || snap.toastTextColor || site.toastText || null,
    subdomain: site.subdomain || snap.subdomain || null,
    customDomain: site.customDomain || snap.customDomain || null,
    publishedAt: site.publishedAt || snap.publishedAt,
  };
}

/** Finds a site by Mongo _id OR by the frontend's numeric clientId, owned by `owner`. */
async function findOwnedSite(owner, idOrClientId, select = "") {
  const mongoose = require("mongoose");
  const q = mongoose.Types.ObjectId.isValid(idOrClientId) && String(idOrClientId).length === 24
    ? { _id: idOrClientId, owner }
    : { clientId: String(idOrClientId), owner };
  return Site.findOne(q).select(select);
}

module.exports = { buildSnapshot, publicView, findOwnedSite };