const mongoose = require("mongoose");
const Site = require("../models/Site");
const SiteCollaborator = require("../models/SiteCollaborator");
const { findOwnedSite } = require("./publishService");

/**
 * Finds a site the user may open and says how: "owner", "Editor" or "Viewer".
 * `idOrClientId` is the Mongo id or the editor's numeric site id (owners only for the latter).
 */
async function resolveSite(user, idOrClientId) {
  const own = await findOwnedSite(user._id, String(idOrClientId));
  if (own) return { site: own, role: "owner" };
  const id = String(idOrClientId);
  if (mongoose.Types.ObjectId.isValid(id) && id.length === 24) {
    const link = await SiteCollaborator.findOne({ site: id, $or: [{ user: user._id }, { email: user.email }] });
    if (link) {
      const site = await Site.findOne({ _id: id, isTrashed: false });
      if (site) return { site, role: link.role };
    }
  }
  return null;
}

const canEdit = (role) => role === "owner" || role === "Editor";

module.exports = { resolveSite, canEdit };
