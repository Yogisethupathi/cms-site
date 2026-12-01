const express = require("express");
const { protect, requireWriteAccess } = require("../middleware/auth");
const c = require("../controllers/electroController");

const router = express.Router();
router.use(protect);

router.get("/analytics", c.analytics);
router.get("/activity", c.listActivity);

router.get("/customers/export.csv", c.exportCustomersCsv);
router.route("/customers").get(c.listCustomers).post(requireWriteAccess, c.createCustomer);
router
  .route("/customers/:id")
  .get(c.getCustomer)
  .patch(requireWriteAccess, c.updateCustomer)
  .delete(requireWriteAccess, c.deleteCustomer);
router.post("/customers/:id/notes", requireWriteAccess, c.addNote);

router.route("/orders").get(c.listOrders).post(requireWriteAccess, c.createOrder);
router.get("/orders/:orderId", c.getOrder);
router.patch("/orders/:orderId/status", requireWriteAccess, c.updateOrderStatus);

module.exports = router;