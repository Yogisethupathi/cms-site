const express = require("express");
const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const { protect, authorize } = require("../middleware/auth");
const Ticket = require("../models/Ticket");
const CMSWebsite = require("../models/CMSWebsite");
const siteCtrl = require("../controllers/siteController");
const adminCtrl = require("../controllers/adminController");
const { serializeTicket } = require("../utils/ticketHelpers");

const router = express.Router();

// Strictly Developer Panel APIs ("developer" role ONLY; Admin & Super Admin receive 403)
router.use(protect, authorize("developer"));

// GET /api/developer/diagnostics
router.get(
  "/diagnostics",
  asyncHandler(async (req, res) => {
    const dbConnected = mongoose.connection.readyState === 1;
    const ticketCount = dbConnected ? await Ticket.countDocuments() : 0;
    const publishedSitesCount = dbConnected
      ? await CMSWebsite.countDocuments({ connectionStatus: "connected" })
      : 0;

    res.json({
      success: true,
      diagnostics: {
        status: "healthy",
        role: req.user.role,
        dbConnected,
        ticketCount,
        publishedSitesCount,
        timestamp: new Date().toISOString(),
      },
    });
  })
);

// Developer Websites & Provisioning endpoints
router.get("/sites", adminCtrl.listAllSites);
router.post("/sites", siteCtrl.createSite);
router.post("/sites/:id/publish", siteCtrl.publishSite);
router.post("/sites/:id/unpublish", siteCtrl.unpublishSite);
router.get(
  "/cms-websites",
  asyncHandler(async (req, res) => {
    const websites = await CMSWebsite.find().sort("-createdAt").limit(200).populate("assignedCustomer", "name email");
    res.json({ success: true, total: websites.length, websites });
  })
);
router.get("/users", adminCtrl.listUsers);

// Developer Tickets endpoints
router.get(
  "/tickets",
  asyncHandler(async (req, res) => {
    const docs = await Ticket.find().sort({ createdAt: -1 }).limit(200).lean();
    res.json({ success: true, count: docs.length, data: docs.map(serializeTicket) });
  })
);

module.exports = router;
