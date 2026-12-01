const express = require("express");
const { protect, requireWriteAccess } = require("../middleware/auth");
const { validate, rules } = require("../middleware/validate");
const c = require("../controllers/productController");

const router = express.Router();
router.use(protect);

router.put("/settings/:siteId", requireWriteAccess, c.setSettings);
router.post("/bulk", requireWriteAccess, c.bulkCreate);
router.route("/").get(c.list).post(requireWriteAccess, validate(rules.productCreate), c.create);
router.route("/:id").patch(requireWriteAccess, validate(rules.productUpdate), c.update).delete(requireWriteAccess, c.remove);
router.post("/:id/stock", requireWriteAccess, validate(rules.productStockAdjust), c.adjustStock);

module.exports = router;