/**
 * Low-level HTTP & payload security middleware:
 * - Hardened security response headers & strict no-store cache on sensitive routes
 * - HTTP Parameter Pollution (HPP) protection on query params
 * - Prototype pollution blocking on JSON request bodies
 */

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const NO_STORE_PREFIXES = ["/api/auth", "/api/cms", "/api/admin", "/api/referrals", "/api/tickets"];

function hasPrototypePollution(value, depth = 0) {
  if (depth > 15 || !value || typeof value !== "object") return false;
  if (Array.isArray(value)) {
    return value.some((item) => hasPrototypePollution(item, depth + 1));
  }
  for (const key of Object.keys(value)) {
    if (FORBIDDEN_KEYS.has(key)) return true;
    if (hasPrototypePollution(value[key], depth + 1)) return true;
  }
  return false;
}

function lowLevelSecurityHeaders(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  // In development, allow iframe previewing from local ports/subdomains
  if (process.env.NODE_ENV === "production") {
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  } else {
    // Relaxed for local iframe editors and preview windows
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  }
  res.setHeader("X-XSS-Protection", "0");
  res.setHeader("Referrer-Policy", "no-referrer-when-downgrade");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

  if (NO_STORE_PREFIXES.some((prefix) => req.path.startsWith(prefix))) {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
  }
  next();
}

function preventParamPollution(req, res, next) {
  if (req.query && typeof req.query === "object") {
    for (const [k, v] of Object.entries(req.query)) {
      if (Array.isArray(v)) {
        // Collapse repeated scalar query strings (?status=a&status=b) safely to the last string value
        const scalar = v.filter((item) => typeof item === "string" || typeof item === "number");
        req.query[k] = scalar.length > 0 ? String(scalar[scalar.length - 1]) : "";
      }
    }
  }
  next();
}

function rejectPrototypePollution(req, res, next) {
  if (req.body && hasPrototypePollution(req.body)) {
    return res.status(400).json({
      success: false,
      message: "Rejected unsafe payload keys.",
    });
  }
  next();
}

module.exports = {
  lowLevelSecurityHeaders,
  preventParamPollution,
  rejectPrototypePollution,
};

