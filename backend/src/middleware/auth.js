const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const CMSWebsite = require("../models/CMSWebsite");
const { hashSecret, timingSafeEqualStr } = require("../utils/cryptoSecrets");
const { parseCookies } = require("../utils/cookies");

function httpError(res, status, message) {
  res.status(status);
  return new Error(message);
}

function extractBearerToken(req) {
  const header = req.headers.authorization || "";
  if (typeof header === "string" && header.startsWith("Bearer ")) {
    const token = header.slice(7).trim();
    if (token) return token;
  }
  const cookies = parseCookies(req);
  if (cookies.mq_access_token) return cookies.mq_access_token;
  return null;
}

async function resolveUserFromToken(token) {
  if (!token) return { error: { status: 401, message: "Authentication required. Missing bearer token." } };

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return { error: { status: 401, message: "Invalid or expired authentication token." } };
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    return { error: { status: 401, message: "Authenticated user account no longer exists." } };
  }
  if (user.status === "suspended") {
    return { error: { status: 403, message: "This account has been suspended." } };
  }
  if ((decoded.v || 0) !== (user.tokenVersion || 0)) {
    return { error: { status: 401, message: "Session has been invalidated. Please sign in again." } };
  }

  return { user };
}

const SUPERADMIN_EMAIL = "superaccess@cms.com";
const DEVELOPER_EMAIL = "developeracess@cms.com";

function normalizeRole(role) {
  const r = String(role || "").trim().toLowerCase();
  if (r === "super_admin" || r === "superadmin" || r === "super admin") return "superadmin";
  return r;
}

/**
 * Only the designated emails may ever exercise superadmin or developer privileges.
 * Legacy non-customer accounts are treated strictly as "admin".
 */
function resolveEffectiveRole(user) {
  if (!user) return "";
  const norm = normalizeRole(user.role);
  const email = String(user.email || "").trim().toLowerCase();
  if (norm === "superadmin") {
    return email === SUPERADMIN_EMAIL ? "superadmin" : "admin";
  }
  if (norm === "developer") {
    return email === DEVELOPER_EMAIL ? "developer" : "admin";
  }
  return norm;
}

function isSuperAdminRole(role) {
  return normalizeRole(role) === "superadmin";
}

/**
 * Strict JWT authentication middleware.
 * Rejects unauthenticated, tampered, expired, or revoked tokens with 401/403.
 */
const protect = asyncHandler(async (req, res, next) => {
  const token = extractBearerToken(req);
  const { user, error } = await resolveUserFromToken(token);
  if (error) {
    throw httpError(res, error.status, error.message);
  }
  req.user = user;
  next();
});

/**
 * Optional authentication: attaches req.user ONLY when a valid Bearer token is present.
 * Leaves req.user = null for anonymous callers (never escalates guests to admin).
 */
const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    req.user = null;
    return next();
  }
  const { user } = await resolveUserFromToken(token);
  req.user = user || null;
  next();
});

/**
 * Private server/integration API key verification using constant-time comparison.
 * Keys live strictly in server environment variables or hashed in MongoDB (never returned in JSON).
 */
const requireApiKey = asyncHandler(async (req, res, next) => {
  const supplied = typeof req.headers["x-api-key"] === "string" ? req.headers["x-api-key"].trim() : "";
  if (!supplied) {
    throw httpError(res, 401, "Missing x-api-key header");
  }

  const serverKey = process.env.INTERNAL_API_KEY || "";
  if (serverKey && timingSafeEqualStr(supplied, serverKey)) {
    req.apiClient = { type: "internal" };
    return next();
  }

  if (mongoose.connection.readyState === 1) {
    const hashed = hashSecret(supplied);
    const matchedSite = await CMSWebsite.findOne({ "apiConfig.apiKeyHash": hashed, isOperational: true }).select("_id name domain");
    if (matchedSite) {
      req.apiClient = { type: "website", website: matchedSite };
      return next();
    }
  }

  throw httpError(res, 403, "Invalid or inactive API key");
});

/**
 * Allows either a valid authenticated user JWT OR a valid private server x-api-key.
 */
const protectOrApiKey = asyncHandler(async (req, res, next) => {
  if (req.headers["x-api-key"]) {
    return requireApiKey(req, res, next);
  }
  return protect(req, res, next);
});

/** Restrict a route to the given roles: router.use(authorize("admin")) */
const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!req.user) {
      res.status(401);
      return next(new Error("Authentication required."));
    }
    const allowed = roles.map(normalizeRole);
    const current = resolveEffectiveRole(req.user);
    if (!allowed.includes(current)) {
      res.status(403);
      return next(new Error("Forbidden: You do not have permission to access this resource."));
    }
    next();
  };

const requireSuperAdmin = authorize("superadmin");
const requireDeveloper = authorize("developer");
const requireAdmin = authorize("admin");

/** Viewers are read-only. */
const requireWriteAccess = (req, res, next) => {
  if (req.user && req.user.role === "viewer") {
    res.status(403);
    return next(new Error("Your role is read-only"));
  }
  next();
};

module.exports = {
  protect,
  requireAuth: protect,
  optionalAuth,
  requireApiKey,
  protectOrApiKey,
  authorize,
  requireRole: authorize,
  requireSuperAdmin,
  requireDeveloper,
  requireAdmin,
  normalizeRole,
  isSuperAdminRole,
  requireWriteAccess,
};
