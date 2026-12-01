const express = require("express");
const { protect } = require("../middleware/auth");
const { stats } = require("../controllers/analyticsController");

const router = express.Router();
router.use(protect);
router.get("/:siteId", stats);

module.exports = router;