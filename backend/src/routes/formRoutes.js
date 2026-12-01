const express = require("express");
const { protect, requireWriteAccess } = require("../middleware/auth");
const {
  listForms,
  listSubmissions,
  markAllRead,
  deleteSubmission,
  clearSubmissions,
  exportCsv,
  listResponses,
  exportResponsesCsv,
  deleteResponse,
} = require("../controllers/formController");

const router = express.Router();
router.use(protect);

// Site-scoped form endpoints
router.get("/:siteId/forms", listForms);
router.get("/:siteId/forms/:blockId/submissions", listSubmissions);
router.patch("/:siteId/forms/:blockId/submissions/read", requireWriteAccess, markAllRead);
router.delete("/:siteId/forms/:blockId/submissions/:subId", requireWriteAccess, deleteSubmission);
router.delete("/:siteId/forms/:blockId/submissions", requireWriteAccess, clearSubmissions);
router.get("/:siteId/forms/:blockId/export.csv", exportCsv);

// Legacy responses endpoints
router.get("/:siteClientId/responses", listResponses);
router.get("/:siteClientId/export.csv", exportResponsesCsv);
router.delete("/responses/:submissionId", requireWriteAccess, deleteResponse);

module.exports = router;
