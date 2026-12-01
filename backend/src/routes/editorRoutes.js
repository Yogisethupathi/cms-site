const express = require("express");
const { protect, requireWriteAccess } = require("../middleware/auth");
const c = require("../controllers/editorController");

const router = express.Router();
router.use(protect);

router.get("/:siteId", c.load);
router.put("/:siteId/theme", requireWriteAccess, c.saveTheme);

router.get("/:siteId/pages", c.listPages);
router.put("/:siteId/pages/order", requireWriteAccess, c.reorderPages);
router.put("/:siteId/pages", requireWriteAccess, c.replacePages);
router.post("/:siteId/pages", requireWriteAccess, c.createPage);
router.patch("/:siteId/pages/:pageId", requireWriteAccess, c.updatePage);
router.delete("/:siteId/pages/:pageId", requireWriteAccess, c.deletePage);

module.exports = router;
