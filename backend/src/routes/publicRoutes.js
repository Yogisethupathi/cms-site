const express = require("express");
const { getSiteByDomain } = require("../controllers/siteController");

const router = express.Router();

// GET /api/public/sites/by-domain/:domain
router.get("/sites/by-domain/:domain", getSiteByDomain);

module.exports = router;
