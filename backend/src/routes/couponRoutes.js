const express = require("express");
const { protect, requireWriteAccess } = require("../middleware/auth");
const c = require("../controllers/couponController");

const router = express.Router();
router.use(protect);

router.route("/").get(c.list).post(requireWriteAccess, c.create);
router.route("/:id").patch(requireWriteAccess, c.update).delete(requireWriteAccess, c.remove);

module.exports = router;