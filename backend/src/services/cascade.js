const SiteSetting = require("../models/SiteSetting");
const FormResponse = require("../models/FormResponse");
const FormSubmission = require("../models/FormSubmission");
const PublishedSite = require("../models/PublishedSite");
const SiteCollaborator = require("../models/SiteCollaborator");
const SiteVersion = require("../models/SiteVersion");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");
const PageView = require("../models/PageView");
const SiteTheme = require("../models/SiteTheme");
const Page = require("../models/Page");
const Order = require("../models/Order");

/**
 * Removes everything that belongs to sites being permanently deleted.
 */
async function deleteSiteDependents(owner, sites) {
  if (!Array.isArray(sites) || !sites.length) return;
  const ids = sites.map((s) => s._id);
  const clientIds = sites.map((s) => String(s.clientId || s.legacyId || s._id));

  await Promise.all([
    SiteSetting.deleteMany({ owner, siteClientId: { $in: clientIds } }),
    SiteTheme.deleteMany({ owner, siteClientId: { $in: clientIds } }),
    Page.deleteMany({ owner, siteClientId: { $in: clientIds } }),
    FormResponse.deleteMany({ owner, siteClientId: { $in: clientIds } }),
    FormSubmission.deleteMany({ site: { $in: ids } }),
    PublishedSite.deleteMany({ site: { $in: ids } }),
    SiteCollaborator.deleteMany({ site: { $in: ids } }),
    SiteVersion.deleteMany({ site: { $in: ids } }),
    Product.deleteMany({ site: { $in: ids } }),
    Coupon.deleteMany({ owner, siteClientId: { $in: clientIds } }),
    PageView.deleteMany({ site: { $in: ids } }),
    Order.deleteMany({ site: { $in: ids } }),
  ]);
}

module.exports = { deleteSiteDependents };
