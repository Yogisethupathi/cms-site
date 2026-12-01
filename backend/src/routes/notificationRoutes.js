const express = require("express");
const { protect } = require("../middleware/auth");
const c = require("../controllers/notificationController");

const router = express.Router();
router.use(protect);

router.get("/unread-count", c.unreadCount);
router.post("/read-all", c.readAll);
router.get("/", c.list);
router.patch("/:id/read", c.markRead);
router.delete("/:id", c.remove);

module.exports = router;