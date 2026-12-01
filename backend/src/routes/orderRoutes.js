const express = require("express");
const { protect, optionalAuth, requireWriteAccess } = require("../middleware/auth");
const { validate, rules } = require("../middleware/validate");
const c = require("../controllers/orderController");

const router = express.Router();

// Allow storefront cart order submission via HTTP POST (guests or authenticated customers)
router.post("/", optionalAuth, validate(rules.orderPlace), c.placeOrder);
router.post("/:siteId", optionalAuth, validate(rules.orderPlace), c.placeOrder);

router.use(protect);

router.get("/stats", c.stats);
router.get("/export.csv", c.exportCsv);
router.get("/", c.list);

// Site-scoped routes
router.get("/sites/:siteId/orders", c.listOrders);
router.get("/sites/:siteId/orders/:orderId", c.getOrder);
router.patch("/sites/:siteId/orders/:orderId/status", requireWriteAccess, c.updateOrderStatus);
router.delete("/sites/:siteId/orders/:orderId", requireWriteAccess, c.deleteOrder);

// Order-scoped routes
router.get("/:id", c.getOne);
router.patch("/:id/status", requireWriteAccess, c.updateStatus);
router.patch("/:id/payment", requireWriteAccess, c.updatePayment);

module.exports = router;
