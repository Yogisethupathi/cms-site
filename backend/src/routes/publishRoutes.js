const express = require("express");
const { protect, optionalAuth, requireWriteAccess } = require("../middleware/auth");
const c = require("../controllers/publishController");

const router = express.Router();

// Allow public availability check with optional auth so editor can verify subdomain in real time
router.get("/subdomain/:name/available", optionalAuth, c.checkSubdomain);

router.use(protect);

router.post("/generate-subdomain", c.generateSubdomain);
router.get("/:siteId", c.publishStatus);
router.post("/:siteId", requireWriteAccess, c.publishSite);
router.post("/:siteId/sync", c.syncPublishedSite);
router.post("/:siteId/save-draft", c.saveDraft);
router.post("/:siteId/unpublish", requireWriteAccess, c.unpublishSite);
router.post("/:siteId/verify-domain", requireWriteAccess, c.verifyDomain);

module.exports = router;
