const express = require("express");
const rateLimit = require("express-rate-limit");
const { body } = require("express-validator");
const {
  register,
  login,
  refreshSession,
  logoutSession,
  listSessions,
  getSession,
  getMe,
  updateMe,
  changePassword,
  logoutAll,
  forgotPassword,
  verifyResetOtp,
  resetPassword,
  getFavoriteTemplates,
  setFavoriteTemplates,
} = require("../controllers/authController");
const { protect, optionalAuth } = require("../middleware/auth");
const sanitize = require("../middleware/sanitize");

const router = express.Router();

// Brute-force protection: 20 attempts / 15 min / IP on credential endpoints
const credentialLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.AUTH_RATE_LIMIT || 20),
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many attempts, please try again later" },
});

router.use(sanitize);

router.post(
  "/register",
  credentialLimiter,
  [
    body("name").isString().trim().notEmpty().withMessage("Name is required"),
    body("email").isString().isEmail().withMessage("A valid email is required"),
    body("password").isString().isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  ],
  register
);

router.post(
  "/login",
  credentialLimiter,
  [
    body("email").isString().isEmail().withMessage("A valid email is required"),
    body("password").isString().notEmpty().withMessage("Password is required"),
  ],
  login
);

router.post(
  "/forgot-password",
  credentialLimiter,
  [body("email").isString().trim().isEmail().withMessage("A valid email is required")],
  forgotPassword
);
router.post(
  "/verify-reset-otp",
  credentialLimiter,
  [
    body("email").isString().trim().isEmail().withMessage("A valid email is required"),
    body("otp").isString().trim().matches(/^\d{4}$/).withMessage("OTP must be a 4-digit numeric code"),
  ],
  verifyResetOtp
);
router.put(
  "/reset-password",
  credentialLimiter,
  [
    body("email").isString().trim().isEmail().withMessage("A valid email is required"),
    body("resetToken").isString().trim().isLength({ min: 32, max: 200 }).withMessage("Valid reset token is required"),
    body("newPassword").isString().isLength({ min: 6 }).withMessage("New password must be at least 6 characters"),
  ],
  resetPassword
);

router.post("/refresh", refreshSession);
router.post("/logout", logoutSession);
router.get("/session", optionalAuth, getSession);
router.get("/sessions", protect, listSessions);
router.get("/me", protect, getMe);
router.put("/me", protect, updateMe);
router.put(
  "/password",
  protect,
  [
    body("currentPassword").isString().notEmpty().withMessage("Current password is required"),
    body("newPassword").isString().isLength({ min: 6 }).withMessage("New password must be at least 6 characters"),
  ],
  changePassword
);
router.post("/logout-all", protect, logoutAll);

// Favorite templates (replaces localStorage sites_clone_favorite_templates)
router.get("/favorites/templates", protect, getFavoriteTemplates);
router.put("/favorites/templates", protect, setFavoriteTemplates);

module.exports = router;
