const express = require("express");
const { optionalAuth } = require("../middleware/auth");
const c = require("../controllers/wishlistController");

const router = express.Router();

router.post("/:siteId/toggle", optionalAuth, c.toggleWishlistItem);
router.route("/:siteId").get(optionalAuth, c.getWishlist).put(optionalAuth, c.saveWishlist);

module.exports = router;
