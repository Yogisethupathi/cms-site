const express = require("express");
const { protect, authorize } = require("../middleware/auth");
const c = require("../controllers/settingsController");

const router = express.Router();

// Public non-sensitive site availability & maintenance status
router.get("/public", c.getPublicSettings);

// Encrypted gateway settings (Admin Panel only; raw secrets NEVER returned)
router
  .route("/payment")
  .get(protect, authorize("admin"), c.getPaymentSettings)
  .put(protect, authorize("admin"), c.updatePaymentSettings);
router.post("/payment/test", protect, authorize("admin"), c.testPaymentConnection);

// CMS sync intervals (Admin Panel only)
router
  .route("/sync")
  .get(protect, authorize("admin"), c.getSyncSettings)
  .put(protect, authorize("admin"), c.updateSyncSettings);

module.exports = router;
