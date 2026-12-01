const express = require("express");
const rateLimit = require("express-rate-limit");
const {
  getReferrals,
  updateReferrals,
  validateReferralCode,
  redeemReferral,
} = require("../controllers/referralController");
const { protectOrApiKey, authorize } = require("../middleware/auth");

const router = express.Router();

const publicWriteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.PUBLIC_WRITE_LIMIT || 60),
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many referral requests, try again later" },
});

// Storefronts read & validate referral codes cleanly
router.get("/", getReferrals);
router.post("/validate", publicWriteLimiter, validateReferralCode);
router.post("/redeem", publicWriteLimiter, redeemReferral);

// Admin / authenticated owners manage generated referrals & discount rules
const guardMutation = [
  protectOrApiKey,
  (req, res, next) => {
    if (req.apiClient) return next();
    return authorize("super_admin", "admin", "site_admin", "editor", "customer")(req, res, next);
  },
];

router.post("/", ...guardMutation, updateReferrals);
router.put("/", ...guardMutation, updateReferrals);
router.patch("/", ...guardMutation, updateReferrals);

module.exports = router;

