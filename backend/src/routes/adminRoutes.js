const express = require("express");
const { protect, authorize } = require("../middleware/auth");
const c = require("../controllers/adminController");

const router = express.Router();
// Strictly Admin Panel APIs ("admin" role ONLY; Super Admin and Developer receive 403)
router.use(protect, authorize("admin"));

router.get("/stats", c.stats);
router.get("/sites", c.listAllSites);

router.route("/users").get(c.listUsers).post(c.createUser);
router.patch("/users/:id", c.updateUser);
router.post("/users/:id/force-logout", c.forceLogout);

router.route("/audit-logs").get(c.listAuditLogs).post(c.addAuditLog);
router.route("/staff").get(c.listStaff).post(c.saveStaff);
router.delete("/staff/:staffId", c.deleteStaff);
router.post("/tickets", c.submitTicket);

module.exports = router;