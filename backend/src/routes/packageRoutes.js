const express = require("express");
const { protect, requireWriteAccess } = require("../middleware/auth");
const {
  getPackageStatus,
  checkoutPackage,
  verifyPackagePayment,
} = require("../controllers/packageController");

const router = express.Router();
router.use(protect);

router.get("/status/:siteId", getPackageStatus);
router.post("/checkout/:siteId", requireWriteAccess, checkoutPackage);
router.post("/verify/:siteId", requireWriteAccess, verifyPackagePayment);

module.exports = router;

