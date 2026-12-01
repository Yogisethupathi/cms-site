const express = require("express");
const { protect, requireWriteAccess } = require("../middleware/auth");
const { bootstrap, changes, summary } = require("../controllers/syncController");

const router = express.Router();

router.use(protect);
router.get("/bootstrap", bootstrap);
router.post("/changes", requireWriteAccess, changes);
router.get("/summary", summary);

module.exports = router;
