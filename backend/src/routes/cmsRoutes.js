const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getCMSStats,
  getCMSWebsites,
  getCMSWebsiteById,
  addCMSWebsite,
  syncCMSWebsite,
  getWebsiteOrders,
  getWebsiteEnquiries,
  getCustomers,
  getAuditLogs,
  createAuditLog,
  getAllCMSOrders,
  updateCMSOrderStatus,
  getAllCMSEnquiries,
  updateCMSEnquiryStatus,
} = require("../controllers/cmsController");

router.use(protect, authorize("admin"));

router.get("/stats", getCMSStats);
router.get("/websites", getCMSWebsites);
router.get("/websites/:id", getCMSWebsiteById);
router.post("/websites", addCMSWebsite);
router.post("/websites/:id/sync", syncCMSWebsite);
router.get("/websites/:id/orders", getWebsiteOrders);
router.get("/websites/:id/enquiries", getWebsiteEnquiries);
router.get("/orders", getAllCMSOrders);
router.patch("/orders/:id/status", updateCMSOrderStatus);
router.get("/enquiries", getAllCMSEnquiries);
router.patch("/enquiries/:id/status", updateCMSEnquiryStatus);
router.get("/customers", getCustomers);
router.route("/audit-logs").get(getAuditLogs).post(createAuditLog);

module.exports = router;
