const express = require("express");
const { protect, requireWriteAccess } = require("../middleware/auth");
const { upload } = require("../config/multer");
const {
  getBranding,
  updateBranding,
  uploadLogo,
  deleteLogo,
} = require("../controllers/brandingController");

const router = express.Router();

// All branding routes require authentication
router.use(protect);

/**
 * GET  /api/branding/:siteId          – fetch current branding
 * PUT  /api/branding/:siteId          – update businessName (and/or logoUrl) via JSON
 * POST /api/branding/:siteId/logo     – upload a logo file (multipart, field: "logo")
 * DELETE /api/branding/:siteId/logo   – remove the logo
 */
router.route("/:siteId").get(getBranding).put(requireWriteAccess, updateBranding);

router
  .route("/:siteId/logo")
  .post(requireWriteAccess, upload.single("logo"), uploadLogo)
  .delete(requireWriteAccess, deleteLogo);

module.exports = router;
