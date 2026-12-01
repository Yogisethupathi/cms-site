const express = require("express");
const { protect, requireWriteAccess } = require("../middleware/auth");
const c = require("../controllers/submissionController");

const router = express.Router();
router.use(protect);

router.get("/stats", c.stats);
router.get("/export.csv", c.exportCsv);
router.get("/", c.list);
router.patch("/:id", requireWriteAccess, c.update);
router.delete("/:id", requireWriteAccess, c.remove);

module.exports = router;