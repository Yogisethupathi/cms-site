const express = require("express");
const { optionalAuth } = require("../middleware/auth");
const c = require("../controllers/migrateController");

const router = express.Router();

router.get("/status", optionalAuth, c.getMigrationStatus);
router.post("/browser-storage", optionalAuth, c.migrateBrowserStorage);

module.exports = router;
