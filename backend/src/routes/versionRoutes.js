const express = require("express");
const { protect, requireWriteAccess } = require("../middleware/auth");
const c = require("../controllers/versionController");

const router = express.Router();
router.use(protect);

router.get("/:siteId", c.list);
router.post("/:siteId", requireWriteAccess, c.create);
router.get("/:siteId/:versionId", c.getOne);
router.post("/:siteId/:versionId/restore", requireWriteAccess, c.restore);
router.patch("/:siteId/:versionId", requireWriteAccess, c.rename);
router.delete("/:siteId/:versionId", requireWriteAccess, c.remove);

module.exports = router;