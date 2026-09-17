const express = require("express");
const { protect } = require("../middleware/auth");
const {
  getSites,
  getTrashedSites,
  createSite,
  getSite,
  updateSite,
  markSiteOpened,
  updateSiteDomain,
  trashSite,
  restoreSite,
  deleteSitePermanently,
} = require("../controllers/siteController");

const router = express.Router();

// Everything below requires a logged-in user
router.use(protect);

router.route("/").get(getSites).post(createSite);

router.get("/trash", getTrashedSites);

router
  .route("/:id")
  .get(getSite)
  .put(updateSite)
  .delete(trashSite);

router.patch("/:id/open", markSiteOpened);
router.put("/:id/domain", updateSiteDomain);
router.post("/:id/restore", restoreSite);
router.delete("/:id/permanent", deleteSitePermanently);

module.exports = router;
