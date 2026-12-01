const express = require("express");
const { protect, optionalAuth } = require("../middleware/auth");
const { validate, rules } = require("../middleware/validate");
const c = require("../controllers/customerController");

const router = express.Router();

router.get("/", optionalAuth, c.listCustomers);
router.post("/", optionalAuth, validate(rules.customerCreateOrRegister), c.createCustomer);
router.post("/register", optionalAuth, validate(rules.customerCreateOrRegister), c.createCustomer);
router.route("/profile").get(optionalAuth, c.getProfile).put(optionalAuth, c.updateProfile);

// Addresses & active delivery location support both logged-in customers and verified guest visitors
router.get("/addresses", optionalAuth, c.listAddresses);
router.post("/addresses", optionalAuth, validate(rules.customerAddress), c.createOrUpdateAddress);
router.post("/addresses/merge-guest", optionalAuth, c.mergeGuestAddresses);
router.put("/addresses/:addressId", optionalAuth, validate(rules.customerAddress), c.updateAddress);
router.put("/addresses/:addressId/default", optionalAuth, c.setDefaultAddress);
router.delete("/addresses/:addressId", optionalAuth, c.deleteAddress);

router.route("/active-location").get(optionalAuth, c.getActiveLocation).put(optionalAuth, c.setActiveLocation);

module.exports = router;
