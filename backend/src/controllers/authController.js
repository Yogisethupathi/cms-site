const asyncHandler = require("express-async-handler");
const { validationResult } = require("express-validator");
const crypto = require("crypto");
const mongoose = require("mongoose");
const User = require("../models/User");
const Customer = require("../models/Customer");
const AdminSession = require("../models/AdminSession");
const SiteCollaborator = require("../models/SiteCollaborator");
const PasswordResetOtp = require("../models/PasswordResetOtp");
const { sendMail, sendOtpEmail } = require("../services/mailer");
const generateToken = require("../utils/generateToken");
const { hashSecret } = require("../utils/cryptoSecrets");
const { parseCookies, serializeCookie, appendSetCookie } = require("../utils/cookies");

const REFRESH_COOKIE_NAME = "mq_refresh_token";
const ACCESS_COOKIE_NAME = "mq_access_token";
const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function isSecureRequest(req) {
  if (process.env.NODE_ENV !== "production") return false;
  return Boolean(req?.secure || req?.headers?.["x-forwarded-proto"] === "https");
}

function setAuthCookies(res, accessToken, rawRefreshToken, req = null) {
  const secure = isSecureRequest(req);
  if (accessToken) {
    appendSetCookie(
      res,
      serializeCookie(ACCESS_COOKIE_NAME, accessToken, {
        path: "/api",
        maxAge: 7 * 24 * 60 * 60,
        httpOnly: true,
        sameSite: "Lax",
        secure,
      })
    );
  }
  if (rawRefreshToken) {
    appendSetCookie(
      res,
      serializeCookie(REFRESH_COOKIE_NAME, rawRefreshToken, {
        path: "/api/auth",
        maxAge: Math.floor(REFRESH_TTL_MS / 1000),
        httpOnly: true,
        sameSite: "Lax",
        secure,
      })
    );
  }
}

function clearAuthCookies(res, req = null) {
  const secure = isSecureRequest(req);
  appendSetCookie(
    res,
    serializeCookie(ACCESS_COOKIE_NAME, "", {
      path: "/api",
      maxAge: 0,
      httpOnly: true,
      sameSite: "Lax",
      secure,
    })
  );
  appendSetCookie(
    res,
    serializeCookie(REFRESH_COOKIE_NAME, "", {
      path: "/api/auth",
      maxAge: 0,
      httpOnly: true,
      sameSite: "Lax",
      secure,
    })
  );
}

async function createSessionForUser(req, user, app = "frontend") {
  const token = generateToken(user);
  let sessionId = `sess_${crypto.randomBytes(12).toString("hex")}`;
  let rawRefresh = "";
  if (mongoose.connection.readyState === 1) {
    rawRefresh = crypto.randomBytes(36).toString("hex");
    const safeApp = ["frontend", "admin", "superadmin", "developer", "api"].includes(app) ? app : "frontend";
    await AdminSession.create({
      user: user._id,
      sessionId,
      refreshTokenHash: hashSecret(rawRefresh),
      app: safeApp,
      role: user.role,
      ip: String(req?.ip || ""),
      userAgent: String(req?.headers?.["user-agent"] || "").slice(0, 400),
      lastActivityAt: new Date(),
      expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
    });
  }
  return { token, sessionId, rawRefresh };
}

async function sendAuthResponse(req, res, statusCode, user, app) {
  const appName = app || req?.body?.app || "frontend";
  const { token, sessionId, rawRefresh } = await createSessionForUser(req, user, appName);
  setAuthCookies(res, token, rawRefresh, req);
  res.status(statusCode).json({ success: true, token, sessionId, user });
}

function assertValid(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400);
    throw new Error(errors.array()[0].msg);
  }
}

// @route  POST /api/auth/register
// @access Public (can be disabled with ALLOW_REGISTRATION=false)
// Normal registered users receive "admin" role. Self-registering as superadmin or developer is forbidden.
const register = asyncHandler(async (req, res) => {
  assertValid(req, res);

  const total = await User.estimatedDocumentCount();
  if (total > 0 && process.env.ALLOW_REGISTRATION === "false") {
    res.status(403);
    throw new Error("Public registration is disabled. Ask an administrator for an account");
  }

  const { name, email, password, company, phone, siteId, siteClientId, siteName, domain, role } = req.body;
  const requestedRole = String(role || "").trim().toLowerCase().replace(/[\s_-]+/g, "");
  if (requestedRole === "superadmin" || requestedRole === "developer") {
    res.status(403);
    throw new Error("Self-registration with privileged role is not allowed.");
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    res.status(409);
    throw new Error("An account with that email already exists");
  }

  const resolvedSiteId = String(siteId || siteClientId || "global").trim();
  const resolvedSiteName = String(siteName || (resolvedSiteId !== "global" ? resolvedSiteId : "Storefront Portal")).trim();
  const resolvedDomain = String(domain || "").trim();
  // Preserve Store User registration untouched when registering a storefront customer; all normal accounts receive "admin"
  const isStoreCustomerSignup = requestedRole === "customer" || resolvedSiteId !== "global";
  const assignedRole = isStoreCustomerSignup ? "customer" : "admin";

  const user = await User.create({
    name,
    email,
    password,
    role: assignedRole,
    company: company || "",
    phone: phone || "",
    lastLoginAt: new Date(),
  });

  // Automatically create/upsert Customer record ONLY for storefront customer registrations
  if (assignedRole === "customer") {
    try {
      const customerId = `cust_${user._id.toString()}`;
      const initials = name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() || "")
        .join("") || "CU";

      await Customer.findOneAndUpdate(
        { email: user.email.toLowerCase(), siteClientId: resolvedSiteId },
        {
          $setOnInsert: {
            customerId,
            joinedDate: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
            status: "active",
            tier: "Store Member",
          },
          $set: {
            user: user._id,
            name: user.name,
            email: user.email.toLowerCase(),
            phone: user.phone || phone || "",
            company: user.company || company || "",
            siteClientId: resolvedSiteId,
            siteName: resolvedSiteName,
            domain: resolvedDomain,
            initials,
            assignedWebsites: resolvedSiteId !== "global" ? [resolvedSiteId] : [],
          },
        },
        { upsert: true, new: true }
      );
    } catch (custErr) {
      console.error("Auto customer creation note:", custErr.message);
    }
  }

  // Anyone who invited this e-mail address before it had an account gets linked now.
  await SiteCollaborator.updateMany(
    { email: user.email, user: null },
    { $set: { user: user._id, status: "active" } }
  );
  await sendAuthResponse(req, res, 201, user);
});

// @route  POST /api/auth/login
// @access Public
const login = asyncHandler(async (req, res) => {
  assertValid(req, res);

  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }
  if (user.status === "suspended") {
    res.status(403);
    throw new Error("This account has been suspended");
  }

  // Enforce strict account binding: only superaccess@cms.com and developeracess@cms.com hold privileged roles.
  // Store User ("customer") accounts remain untouched.
  const normEmail = String(user.email || "").toLowerCase();
  if (
    user.role !== "customer" &&
    normEmail !== "superaccess@cms.com" &&
    normEmail !== "developeracess@cms.com" &&
    user.role !== "admin"
  ) {
    user.role = "admin";
  }

  user.lastLoginAt = new Date();
  await user.save();
  await sendAuthResponse(req, res, 200, user);
});

// @route  GET /api/auth/session
// Unified cross-app session probe using optionalAuth (never escalates guests to devAdmin)
const getSession = asyncHandler(async (req, res) => {
  if (!req.user) {
    return res.json({ success: false, user: null });
  }
  const token = generateToken(req.user);
  setAuthCookies(res, token, null, req);
  return res.json({ success: true, token, user: req.user });
});

// @route  GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

// @route  PUT /api/auth/me
const updateMe = asyncHandler(async (req, res) => {
  if (req.body && req.body.role !== undefined) {
    res.status(403);
    throw new Error("Forbidden: Users cannot modify their own role.");
  }
  const { name, avatar, company, phone } = req.body;
  if (typeof name === "string" && name.trim()) req.user.name = name.trim();
  if (avatar !== undefined) req.user.avatar = avatar;
  if (company !== undefined) req.user.company = company;
  if (phone !== undefined) req.user.phone = phone;
  await req.user.save();
  res.json({ success: true, user: req.user });
});

// @route  PUT /api/auth/password
// Changes the password and signs out every other session.
const changePassword = asyncHandler(async (req, res) => {
  assertValid(req, res);
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.comparePassword(currentPassword))) {
    res.status(401);
    throw new Error("Current password is incorrect");
  }
  user.password = newPassword;
  user.tokenVersion += 1;
  await user.save();
  if (mongoose.connection.readyState === 1) {
    await AdminSession.updateMany(
      { user: user._id, revokedAt: null },
      { $set: { revokedAt: new Date(), revokeReason: "password_changed" } }
    );
  }
  await sendAuthResponse(req, res, 200, user);
});

// @route  POST /api/auth/refresh
// Refreshes the access JWT using the HttpOnly mq_refresh_token cookie and rotates the hashed refresh token.
const refreshSession = asyncHandler(async (req, res) => {
  const cookies = parseCookies(req);
  const rawRefresh = String(cookies[REFRESH_COOKIE_NAME] || req.body?.refreshToken || "").trim();
  if (!rawRefresh) {
    res.status(401);
    throw new Error("Missing refresh session");
  }

  const refreshHash = hashSecret(rawRefresh);
  const session = await AdminSession.findOne({
    refreshTokenHash: refreshHash,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  });
  if (!session) {
    clearAuthCookies(res);
    res.status(401);
    throw new Error("Refresh session expired or revoked");
  }

  const user = await User.findById(session.user);
  if (!user || user.status === "suspended") {
    session.revokedAt = new Date();
    session.revokeReason = "user_unavailable";
    await session.save();
    clearAuthCookies(res);
    res.status(401);
    throw new Error("User session is no longer valid");
  }

  const nextRawRefresh = crypto.randomBytes(36).toString("hex");
  session.refreshTokenHash = hashSecret(nextRawRefresh);
  session.lastActivityAt = new Date();
  session.expiresAt = new Date(Date.now() + REFRESH_TTL_MS);
  await session.save();

  const token = generateToken(user);
  setAuthCookies(res, token, nextRawRefresh, req);
  res.json({ success: true, token, sessionId: session.sessionId, user });
});

// @route  POST /api/auth/logout
// Revokes the active session cookie/record without invalidating unrelated devices.
const logoutSession = asyncHandler(async (req, res) => {
  const cookies = parseCookies(req);
  const rawRefresh = String(cookies[REFRESH_COOKIE_NAME] || req.body?.refreshToken || "").trim();
  const sessionId = String(req.body?.sessionId || "").trim();

  if (mongoose.connection.readyState === 1) {
    const orFilter = [];
    if (rawRefresh) orFilter.push({ refreshTokenHash: hashSecret(rawRefresh) });
    if (sessionId) orFilter.push({ sessionId });
    if (orFilter.length > 0) {
      await AdminSession.updateMany(
        { $or: orFilter, revokedAt: null },
        { $set: { revokedAt: new Date(), revokeReason: "user_logout" } }
      );
    }
  }
  clearAuthCookies(res, req);
  res.json({ success: true, message: "Signed out" });
});

// @route  GET /api/auth/sessions
const listSessions = asyncHandler(async (req, res) => {
  const sessions = await AdminSession.find({
    user: req.user._id,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  })
    .sort({ lastActivityAt: -1 })
    .limit(30);
  res.json({ success: true, sessions });
});

// @route  POST /api/auth/logout-all
// Invalidates every token and session issued to this user (all devices).
const logoutAll = asyncHandler(async (req, res) => {
  req.user.tokenVersion += 1;
  await req.user.save();
  if (mongoose.connection.readyState === 1) {
    await AdminSession.updateMany(
      { user: req.user._id, revokedAt: null },
      { $set: { revokedAt: new Date(), revokeReason: "logout_all" } }
    );
  }
  clearAuthCookies(res);
  res.json({ success: true, message: "Signed out everywhere" });
});

const hashToken = (t) => crypto.createHash("sha256").update(String(t)).digest("hex");
const hashOtp = (email, otp) => crypto.createHash("sha256").update(`${email}:${otp}`).digest("hex");
const safeHexEqual = (a, b) => {
  if (typeof a !== "string" || typeof b !== "string" || a.length === 0 || a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(a, "utf8"), Buffer.from(b, "utf8"));
};

const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const RESET_TOKEN_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const OTP_RECORD_TTL_MS = 30 * 60 * 1000; // 30 minutes TTL cleanup
const OTP_RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const OTP_RESEND_COOLDOWN_MS = 30 * 1000; // 30 seconds
const MAX_OTP_REQUESTS_PER_WINDOW = 5;
const MAX_OTP_ATTEMPTS = 5;

// @route  POST /api/auth/forgot-password   { email }
const forgotPassword = asyncHandler(async (req, res) => {
  assertValid(req, res);
  const email = String(req.body.email || "").trim().toLowerCase();

  const user = await User.findOne({ email });
  if (!user) {
    res.status(404);
    throw new Error("No account found with that email address");
  }
  if (user.status !== "active") {
    res.status(403);
    throw new Error("This account has been suspended");
  }

  // Throttle repeated OTP requests per email
  const now = new Date();
  const recentWindowStart = new Date(now.getTime() - OTP_RATE_WINDOW_MS);
  const latestRecord = await PasswordResetOtp.findOne({ email }).sort({ createdAt: -1 });
  if (latestRecord && latestRecord.lastRequestedAt) {
    const elapsed = now.getTime() - new Date(latestRecord.lastRequestedAt).getTime();
    if (elapsed < OTP_RESEND_COOLDOWN_MS) {
      res.status(429);
      throw new Error("Please wait 30 seconds before requesting another OTP");
    }
  }
  const recentRequestCount = await PasswordResetOtp.countDocuments({
    email,
    createdAt: { $gte: recentWindowStart },
  });
  if (recentRequestCount >= MAX_OTP_REQUESTS_PER_WINDOW) {
    res.status(429);
    throw new Error("Too many OTP requests for this email. Please try again later");
  }

  // Verify Gmail credentials are configured before generating/sending OTP
  if (!String(process.env.EMAIL_USER || "").trim() || !String(process.env.EMAIL_PASS || "").trim()) {
    res.status(503);
    throw new Error("Email service is not configured. Set EMAIL_USER and EMAIL_PASS in backend .env to send OTP emails.");
  }

  const otp = String(crypto.randomInt(0, 10000)).padStart(4, "0");

  // Invalidate any previous unused OTPs for this email before creating a fresh record
  await PasswordResetOtp.updateMany(
    { email, tokenUsed: false },
    { $set: { tokenUsed: true, otpHash: "", resetTokenHash: null } }
  );

  const otpRecord = await PasswordResetOtp.create({
    email,
    otpHash: hashOtp(email, otp),
    otpExpiresAt: new Date(now.getTime() + OTP_EXPIRY_MS),
    verificationAttempts: 0,
    isVerified: false,
    resetTokenHash: null,
    resetTokenExpiresAt: null,
    tokenUsed: false,
    requestCount: recentRequestCount + 1,
    lastRequestedAt: now,
    expiresAt: new Date(now.getTime() + OTP_RECORD_TTL_MS),
  });

  try {
    await sendOtpEmail({ to: user.email, otp, name: user.name });
  } catch (err) {
    await PasswordResetOtp.deleteOne({ _id: otpRecord._id }).catch(() => {});
    res.status(err.statusCode || 502);
    throw new Error(err.message || "Failed to send OTP email");
  }

  res.status(200).json({
    success: true,
    message: "A 4-digit OTP has been sent to your registered email address.",
  });
});

// @route  POST /api/auth/verify-reset-otp   { email, otp }
const verifyResetOtp = asyncHandler(async (req, res) => {
  assertValid(req, res);
  const email = String(req.body.email || "").trim().toLowerCase();
  const otp = String(req.body.otp || "").trim();

  const record = await PasswordResetOtp.findOne({ email }).sort({ createdAt: -1 });
  if (!record) {
    res.status(400);
    throw new Error("No active OTP found for this email. Please request a new OTP.");
  }
  if (record.isVerified || record.tokenUsed || !record.otpHash) {
    res.status(400);
    throw new Error("This OTP has already been used. Please request a new OTP.");
  }
  if (record.otpExpiresAt <= new Date()) {
    res.status(400);
    throw new Error("OTP has expired. Please request a new OTP.");
  }
  if (record.verificationAttempts >= MAX_OTP_ATTEMPTS) {
    res.status(429);
    throw new Error("Maximum OTP verification attempts exceeded. Please request a new OTP.");
  }

  const expectedHash = hashOtp(email, otp);
  if (!safeHexEqual(record.otpHash, expectedHash)) {
    record.verificationAttempts += 1;
    await record.save();
    const remaining = MAX_OTP_ATTEMPTS - record.verificationAttempts;
    if (remaining <= 0) {
      res.status(429);
      throw new Error("Maximum OTP verification attempts exceeded. Please request a new OTP.");
    }
    res.status(400);
    throw new Error(`Invalid OTP. ${remaining} attempt(s) remaining.`);
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  record.isVerified = true;
  record.otpHash = "";
  record.resetTokenHash = hashToken(resetToken);
  record.resetTokenExpiresAt = new Date(Date.now() + RESET_TOKEN_EXPIRY_MS);
  record.tokenUsed = false;
  await record.save();

  res.status(200).json({
    success: true,
    message: "OTP verified successfully.",
    resetToken,
  });
});

// @route  PUT /api/auth/reset-password   { email, resetToken, newPassword }
const resetPassword = asyncHandler(async (req, res) => {
  assertValid(req, res);
  const email = String(req.body.email || "").trim().toLowerCase();
  const resetToken = String(req.body.resetToken || "").trim();
  const newPassword = String(req.body.newPassword || "");

  const record = await PasswordResetOtp.findOne({
    email,
    resetTokenHash: hashToken(resetToken),
  }).sort({ createdAt: -1 });

  if (
    !record ||
    !record.isVerified ||
    record.tokenUsed ||
    !record.resetTokenExpiresAt ||
    record.resetTokenExpiresAt <= new Date()
  ) {
    res.status(400);
    throw new Error("Invalid, unverified, or expired reset token");
  }

  const user = await User.findOne({ email });
  if (!user) {
    res.status(404);
    throw new Error("User account not found");
  }
  if (user.status === "suspended") {
    res.status(403);
    throw new Error("This account has been suspended");
  }

  user.password = newPassword;
  user.tokenVersion += 1; // invalidates existing sessions
  await user.save();

  if (mongoose.connection.readyState === 1) {
    await AdminSession.updateMany(
      { user: user._id, revokedAt: null },
      { $set: { revokedAt: new Date(), revokeReason: "password_reset" } }
    );
  }

  await PasswordResetOtp.updateMany(
    { email },
    { $set: { tokenUsed: true, resetTokenHash: null, otpHash: "" } }
  );

  res.status(200).json({
    success: true,
    message: "Password has been reset successfully. You can now sign in with your new password.",
  });
});

// @route  GET /api/auth/favorites/templates
const getFavoriteTemplates = asyncHandler(async (req, res) => {
  res.json({ success: true, favoriteTemplates: req.user.favoriteTemplates || [] });
});

// @route  PUT /api/auth/favorites/templates   { favoriteTemplates: [...] }
const setFavoriteTemplates = asyncHandler(async (req, res) => {
  const list = req.body.favoriteTemplates;
  if (!Array.isArray(list)) {
    res.status(400);
    throw new Error("favoriteTemplates must be an array of template ids");
  }
  req.user.favoriteTemplates = [...new Set(list.map(String))].slice(0, 200);
  await req.user.save();
  res.json({ success: true, favoriteTemplates: req.user.favoriteTemplates });
});

module.exports = {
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
};
