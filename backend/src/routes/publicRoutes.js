const express = require("express");
const rateLimit = require("express-rate-limit");
const { getBySubdomain, getByDomain, getPublishedById } = require("../controllers/publishController");
const { getSiteByDomain, getSiteBySubdomain, getPublishedSite } = require("../controllers/publicController");
const { submitPublicForm, submitForm } = require("../controllers/formController");
const { submitPublic } = require("../controllers/submissionController");
const { placeOrder, verifyPayment } = require("../controllers/orderController");
const { publicCategories } = require("../controllers/categoryController");
const { publicList } = require("../controllers/productController");

const router = express.Router();

// Visitors can submit things without logging in, so throttle those endpoints hard.
const limiter = (max, message) =>
  rateLimit({
    windowMs: 60 * 1000,
    max: Number(max),
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message },
  });

const formLimiter = limiter(process.env.PUBLIC_FORM_RATE_LIMIT || 15, "Too many submissions, please slow down");
const orderLimiter = limiter(process.env.PUBLIC_ORDER_RATE_LIMIT || 15, "Too many orders, please slow down");

// Published sites lookups
router.get("/sites/by-subdomain/:sub", (req, res, next) => {
  getBySubdomain(req, res, (err) => {
    if (err) {
      res.status(200);
      return getSiteBySubdomain(req, res, next);
    }
  });
});
router.get("/sites/by-domain/:domain", (req, res, next) => {
  getByDomain(req, res, (err) => {
    if (err) {
      res.status(200);
      return getSiteByDomain(req, res, next);
    }
  });
});
router.get("/sites/:id", (req, res, next) => {
  getPublishedById(req, res, (err) => {
    if (err) return getPublishedSite(req, res, next);
  });
});

// Visitor inputs - support both path conventions
router.post("/forms/:siteId/:blockId", formLimiter, submitPublicForm);
router.post("/sites/:siteId/forms/:blockId/submissions", formLimiter, submitForm);
router.post("/submissions/:siteId", formLimiter, submitPublic);
router.post("/orders/:siteId", orderLimiter, placeOrder);
router.post("/sites/:siteId/orders", orderLimiter, placeOrder);
router.post("/orders/:siteId/:orderNumber/verify-payment", orderLimiter, verifyPayment);

// Storefront product catalog & dynamic categories
router.get("/categories/:siteId", publicCategories);
router.get("/products/:siteId", publicList);

module.exports = router;
