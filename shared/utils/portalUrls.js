/**
 * Environment-aware cross-portal URL resolver.
 *
 * Supports both:
 *  1. Multi-port local dev (`npm run dev` via dev-all.js): ports 5173, 5174, 5175, 5176
 *  2. Single-origin path-prefixed deployment (Vercel Services / `vercel dev`):
 *     - frontend   -> /
 *     - admin      -> /admin/
 *     - superadmin -> /superadmin/
 *     - developer  -> /developer/
 *     - backend    -> /api/ & /uploads/
 */

const LOCAL_PORTS = {
  frontend: "5173",
  admin: "5174",
  superadmin: "5175",
  developer: "5176",
  backend: "5000",
};

const readPortalEnv = (key, prodFallback = "") => {
  const viteVal = typeof import.meta !== "undefined" ? import.meta.env?.[key] : "";
  const procVal = typeof process !== "undefined" ? process.env?.[key] : "";
  if (viteVal) return viteVal;
  if (procVal) return procVal;
  if (typeof import.meta !== "undefined" && import.meta.env?.PROD && prodFallback) {
    return prodFallback;
  }
  return "";
};

const ENV_OVERRIDES = {
  frontend: () => readPortalEnv("VITE_FRONTEND_URL", "https://cms-site-murex.vercel.app"),
  admin: () => readPortalEnv("VITE_ADMIN_URL", "https://cms-site-f4og.vercel.app"),
  superadmin: () => readPortalEnv("VITE_SUPERADMIN_URL", "https://cms-site-h76j.vercel.app"),
  developer: () => readPortalEnv("VITE_DEVELOPER_URL", "https://cms-site-3j9m.vercel.app"),
  backend: () =>
    readPortalEnv("VITE_API_BASE_URL") ||
    readPortalEnv("VITE_API_URL", "https://cms-site-production.up.railway.app"),
};

const PATH_PREFIXES = {
  frontend: "",
  admin: "/admin",
  superadmin: "/superadmin",
  developer: "/developer",
  backend: "",
};

export function isMultiPortLocalDev() {
  if (typeof window === "undefined") return false;
  return ["5173", "5174", "5175", "5176"].includes(String(window.location.port || ""));
}

export function getCurrentPortalApp() {
  if (typeof window === "undefined") return "frontend";
  const port = String(window.location.port || "");
  if (port === "5174") return "admin";
  if (port === "5175") return "superadmin";
  if (port === "5176") return "developer";
  const path = String(window.location.pathname || "/").toLowerCase();
  if (path === "/admin" || path.startsWith("/admin/")) return "admin";
  if (path === "/superadmin" || path.startsWith("/superadmin/")) return "superadmin";
  if (path === "/developer" || path.startsWith("/developer/")) return "developer";
  const origin = String(window.location.origin || "").replace(/\/+$/, "").toLowerCase();
  const matchPortalOrigin = (app) => {
    const target = String(ENV_OVERRIDES[app]?.() || "").trim().replace(/\/+$/, "").toLowerCase();
    return Boolean(target && origin && origin === target);
  };
  if (matchPortalOrigin("admin")) return "admin";
  if (matchPortalOrigin("superadmin")) return "superadmin";
  if (matchPortalOrigin("developer")) return "developer";
  return "frontend";
}

export function getPortalOrigin(app = "frontend") {
  const key = PATH_PREFIXES[app] !== undefined ? app : "frontend";
  const envUrl = String(ENV_OVERRIDES[key]?.() || "").trim().replace(/\/+$/, "");
  if (envUrl) return envUrl;

  if (typeof window === "undefined") {
    return PATH_PREFIXES[key] || "/";
  }

  const protocol = window.location.protocol === "https:" ? "https:" : "http:";
  const hostname = window.location.hostname || "localhost";

  if (isMultiPortLocalDev()) {
    const baseHost = hostname.endsWith(".localhost") ? "localhost" : hostname;
    return `${protocol}//${baseHost}:${LOCAL_PORTS[key] || LOCAL_PORTS.frontend}`;
  }

  const origin = window.location.origin.replace(/\/+$/, "");
  const prefix = PATH_PREFIXES[key];
  return prefix ? `${origin}${prefix}` : origin;
}

export function getPortalUrl(app = "frontend", suffix = "") {
  const base = getPortalOrigin(app).replace(/\/+$/, "");
  if (!suffix) return `${base}/`;
  if (suffix.startsWith("#") || suffix.startsWith("?")) return `${base}/${suffix}`;
  if (suffix.startsWith("/")) return `${base}${suffix}`;
  return `${base}/${suffix}`;
}

export function getLiveSiteDirectUrl(subdomainOrId) {
  if (!subdomainOrId) return getPortalUrl("frontend");
  return getPortalUrl("frontend", `?site=${encodeURIComponent(subdomainOrId)}`);
}
