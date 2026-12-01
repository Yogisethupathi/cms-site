const express = require("express");
const { protect, requireWriteAccess } = require("../middleware/auth");
const c = require("../controllers/shareController");

const router = express.Router();

// Public: open a site through "General access" links
router.get("/link/:siteId", c.openByLink);

router.use(protect);
router.get("/shared-with-me", c.sharedWithMe);
router.get("/shared-with-me/:siteId", c.openShared);
router.put("/shared-with-me/:siteId", c.editShared);

router.get("/:siteId", c.getShare);
router.post("/:siteId/collaborators", requireWriteAccess, c.invite);
router.patch("/:siteId/collaborators/:id", requireWriteAccess, c.changeRole);
router.delete("/:siteId/collaborators/:id", requireWriteAccess, c.removeCollaborator);
router.put("/:siteId/access", requireWriteAccess, c.setAccess);

module.exports = router;