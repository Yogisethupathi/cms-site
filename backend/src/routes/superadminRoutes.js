const express = require("express");
const { protect, authorize } = require("../middleware/auth");
const s = require("../controllers/settingsController");
const a = require("../controllers/adminController");
const siteCtrl = require("../controllers/siteController");

const router = express.Router();

// Strictly Super Admin Panel APIs ("superadmin" role ONLY; Admin & Developer receive 403)
router.use(protect, authorize("superadmin"));

router.route("/settings").get(s.getSuperAdminSettings).put(s.updateSuperAdminSettings);
router.post("/lockdown", s.setPlatformLockdown);
router.route("/site-availability").get(s.getSiteAvailability).put(s.updateSiteAvailability);

router.route("/audit-logs").get(a.listAuditLogs).post(a.addAuditLog);
router.route("/users").get(a.listUsers).post(a.createUser);
router.patch("/users/:id", a.updateUser);
router.delete("/users/:id", a.deleteUser);
router.post("/users/:id/force-logout", a.forceLogout);
router.post("/force-logout-all", a.forceLogoutAll);

router.get("/sites", a.listAllSites);
router.delete("/sites/:id", siteCtrl.trashSite);
router.post("/sites/:id/publish", siteCtrl.publishSite);
router.post("/sites/:id/unpublish", siteCtrl.unpublishSite);

module.exports = router;
