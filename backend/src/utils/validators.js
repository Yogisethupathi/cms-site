/** Shared validation helpers. */
const mongoose = require("mongoose");

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.statusCode = status;
  }
}

function assertValidId(id, name = "id") {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(400, `Invalid ${name}`);
  }
}

const DOMAIN_RE = /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
const SUBDOMAIN_RE = /^[a-z0-9]([a-z0-9-]{1,38}[a-z0-9])$/; // 3-40 chars, no leading/trailing hyphen
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const RESERVED_SUBDOMAINS = new Set([
  "www", "api", "admin", "app", "mail", "smtp", "ftp", "static", "assets", "cdn", "dashboard",
  "login", "signin", "signup", "support", "help", "blog", "status", "docs", "dev", "test",
  "staging", "root", "billing", "payments", "webhooks", "sites", "site", "console", "my",
]);

function cleanDomain(raw) {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/+$/, "");
}

function isValidDomain(s) {
  return DOMAIN_RE.test(s);
}

function cleanSubdomain(raw) {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 63);
}

function isValidSubdomain(s) {
  return SUBDOMAIN_RE.test(s) && !RESERVED_SUBDOMAINS.has(s);
}

/** Copies only whitelisted keys that are present in `body`. */
function pick(body, fields) {
  const out = {};
  if (!body || typeof body !== "object") return out;
  for (const key of fields) {
    if (Object.prototype.hasOwnProperty.call(body, key)) out[key] = body[key];
  }
  return out;
}

/** Returns an error string or null. */
function subdomainProblem(sub) {
  if (typeof sub !== "string" || !SUBDOMAIN_RE.test(sub)) {
    return "Use 3-40 letters, numbers or hyphens (no hyphen at the start or end)";
  }
  if (sub.includes("--")) return "Two hyphens in a row are not allowed";
  if (RESERVED_SUBDOMAINS.has(sub)) return "That name is reserved";
  return null;
}

/** Deep-clean user supplied JSON: drops keys starting with $ or containing '.', limits depth. */
function cleanObject(value, depth = 0) {
  if (depth > 6) return undefined;
  if (Array.isArray(value)) return value.slice(0, 200).map((v) => cleanObject(v, depth + 1));
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (k.startsWith("$") || k.includes(".") || k.length > 80) continue;
      out[k] = cleanObject(v, depth + 1);
    }
    return out;
  }
  if (typeof value === "string") return value.slice(0, 5000);
  return value;
}

const clamp = (v, n) => String(v ?? "").trim().slice(0, n);

module.exports = {
  HttpError,
  assertValidId,
  DOMAIN_RE,
  SUBDOMAIN_RE,
  EMAIL_RE,
  RESERVED_SUBDOMAINS,
  cleanDomain,
  isValidDomain,
  cleanSubdomain,
  isValidSubdomain,
  pick,
  subdomainProblem,
  cleanObject,
  clamp,
};
