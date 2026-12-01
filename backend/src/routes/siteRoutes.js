const express = require("express");
const { protect, requireWriteAccess } = require("../middleware/auth");
const {
  getSites,
  getTrashedSites,
  createSite,
  getSite,
  updateSite,
  markSiteOpened,
  setFavorite,
  duplicateSite,
  updateSiteDomain,
  updateSiteSubdomain,
  publishSite,
  unpublishSite,
  trashSite,
  restoreSite,
  deleteSitePermanently,
  emptyTrash,
  importSites,
} = require("../controllers/siteController");

const router = express.Router();

// Everything below requires a logged-in user
router.use(protect);

router.route("/").get(getSites).post(requireWriteAccess, createSite);
router.post("/import", requireWriteAccess, importSites);
router.route("/trash").get(getTrashedSites).delete(requireWriteAccess, emptyTrash);

router
  .route("/:id")
  .get(getSite)
  .put(requireWriteAccess, updateSite)
  .delete(requireWriteAccess, trashSite);

router.put("/:id/open", requireWriteAccess, markSiteOpened);
router.patch("/:id/open", requireWriteAccess, markSiteOpened);
router.put("/:id/favorite", requireWriteAccess, setFavorite);
router.post("/:id/duplicate", requireWriteAccess, duplicateSite);
router.put("/:id/domain", requireWriteAccess, updateSiteDomain);
router.put("/:id/subdomain", requireWriteAccess, updateSiteSubdomain);
router.post("/:id/publish", requireWriteAccess, publishSite);
router.post("/:id/unpublish", requireWriteAccess, unpublishSite);
router.post("/:id/restore", requireWriteAccess, restoreSite);
router.delete("/:id/permanent", requireWriteAccess, deleteSitePermanently);

module.exports = router;
