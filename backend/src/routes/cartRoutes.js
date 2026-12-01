const express = require("express");
const { protect, optionalAuth } = require("../middleware/auth");
const c = require("../controllers/cartController");

const router = express.Router();

router.post("/:siteId/merge-guest", protect, c.mergeGuestCart);
router
  .route("/:siteId")
  .get(optionalAuth, c.getCart)
  .put(optionalAuth, c.saveCart)
  .delete(optionalAuth, c.clearCart);

module.exports = router;
