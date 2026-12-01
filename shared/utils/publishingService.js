/**
 * Publishing Service & Subdomain Router Helper
 *
 * Implements:
 * - Subdomain slugification & sanitization
 * - Reserved name protection (admin, api, www, dev, static, etc.)
 * - Automatic collision resolution (appends counter or random hash)
 * - Environment-aware public URL formatting (supports localhost, *.lvh.me, custom domains)
 * - Subdomain extraction from hostname, pathname, or query parameters
 */

export const RESERVED_SUBDOMAINS = new Set([
  "www", "api", "admin", "superadmin", "app", "mail", "smtp", "ftp",
  "static", "assets", "cdn", "dashboard", "login", "signin", "signup",
  "support", "help", "blog", "status", "docs", "dev", "developer", "test",
  "staging", "root", "billing", "payments", "webhooks", "sites", "site",
  "console", "my", "portal", "system", "internal", "public",
]);

export const SUBDOMAIN_RE = /^[a-z0-9]([a-z0-9-]{1,38}[a-z0-9])$/;

/**
 * Validates a subdomain string against RFC standards and reserved names.
 * Returns error string or null if valid.
 */
export function validateSubdomain(sub) {
  if (!sub || typeof sub !== "string") {
    return "Subdomain cannot be empty";
  }
  const clean = sub.trim().toLowerCase();
  if (clean.length < 3) {
    return "Subdomain must be at least 3 characters long";
  }
  if (clean.length > 40) {
    return "Subdomain must be at most 40 characters long";
  }
  if (!SUBDOMAIN_RE.test(clean)) {
    return "Only lowercase letters, numbers, and hyphens are allowed (cannot begin or end with a hyphen)";
  }
  if (clean.includes("--")) {
    return "Consecutive hyphens are not allowed";
  }
  if (RESERVED_SUBDOMAINS.has(clean)) {
    return `"${clean}" is a reserved system name. Please pick another.`;
  }
  return null;
}

/**
 * Normalizes text into a clean subdomain slug.
 * Example: "My Business Store!" -> "my-business-store"
 */
export function slugifySubdomain(text) {
  if (!text) return "site";
  let slug = String(text)
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // strip diacritics
    .replace(/[^a-z0-9]+/g, "-") // replace non-alphanumeric with hyphens
    .replace(/^-+|-+$/g, ""); // strip leading/trailing hyphens

  if (slug.length < 3) slug = `${slug || "site"}-web`;
  if (slug.length > 40) slug = slug.slice(0, 40).replace(/-+$/, "");
  return slug;
}

/**
 * Generates an alternative unique subdomain if the preferred one is taken.
 * @param {string} base - preferred slug
 * @param {Array<string>|Set<string>|Function} checkFnOrList - list of taken subdomains or availability checker
 */
export function generateAlternativeSubdomain(base, isTakenFn) {
  const clean = slugifySubdomain(base);
  let candidate = clean;

  // Try numeric suffixes: name-2, name-3 ... name-99
  for (let i = 2; i <= 99; i++) {
    candidate = `${clean}-${i}`;
    if (!isTakenFn(candidate) && !RESERVED_SUBDOMAINS.has(candidate)) {
      return candidate;
    }
  }

  // Fallback to 4-character random hex suffix
  const randomSuffix = Math.random().toString(36).substring(2, 6);
  return `${clean.slice(0, 35)}-${randomSuffix}`;
}

/**
 * Detects the active base domain from environment or current location.
 * Configurable via import.meta.env.VITE_PUBLISH_BASE_DOMAIN or window.location.host.
 */
export function getPlatformBaseDomain() {
  if (typeof window !== "undefined") {
    // 1. Check Vite env variable
    if (import.meta.env?.VITE_PUBLISH_BASE_DOMAIN) {
      return import.meta.env.VITE_PUBLISH_BASE_DOMAIN;
    }

    const host = window.location.host; // e.g. "localhost:5173" or "mybrand.sitesapp.io"
    const hostname = window.location.hostname;

    if (hostname === "localhost" || hostname === "127.0.0.1") {
      return host; // e.g. "localhost:5173"
    }

    // In production (e.g. "cms.marqwon.com"), return parent domain if multi-tenant
    return host;
  }
  return "localhost:5173";
}

/**
 * Builds the public URL for a published subdomain.
 * In development, returns both the subdomain URL and a direct query fallback link.
 */
export function buildPublicUrls(subdomain, customDomain = null) {
  if (!subdomain && !customDomain) return { primaryUrl: "", directUrl: "", subdomainUrl: "" };

  const protocol = typeof window !== "undefined" && window.location.protocol === "https:" ? "https:" : "http:";
  const port = typeof window !== "undefined" && window.location.port ? `:${window.location.port}` : "";
  const hostname = typeof window !== "undefined" ? window.location.hostname : "localhost";
  const hostWithPort = `${hostname}${port}`;
  const directUrl = subdomain ? `${protocol}//${hostWithPort}/?site=${encodeURIComponent(subdomain)}` : "";

  // If custom domain is connected and verified
  if (customDomain) {
    const cleanDomain = customDomain.replace(/^https?:\/\//, "");
    return {
      primaryUrl: `https://${cleanDomain}`,
      directUrl: `https://${cleanDomain}`,
      subdomainUrl: directUrl || `https://${cleanDomain}`,
      customDomainUrl: `https://${cleanDomain}`,
    };
  }

  // Local development & raw IP handling (subdomains cannot be prepended to IP addresses)
  const isIpAddress = /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname) || hostname.includes(":");
  const isLocal = hostname === "localhost" || hostname === "127.0.0.1" || hostname.endsWith(".local") || isIpAddress;
  const configuredBaseDomain = import.meta.env?.VITE_PUBLISH_BASE_DOMAIN;

  if (isLocal || !configuredBaseDomain) {
    const subdomainUrl = hostname === "localhost" ? `${protocol}//${subdomain}.localhost${port}` : directUrl;
    return {
      primaryUrl: directUrl,
      subdomainUrl,
      directUrl,
      isLocal,
    };
  }

  // Production wildcard subdomain
  const primaryUrl = `${protocol}//${subdomain}.${configuredBaseDomain}`;
  return {
    primaryUrl,
    subdomainUrl: primaryUrl,
    directUrl,
    isLocal: false,
  };
}

/**
 * Extracts requested subdomain from the current browser location.
 * Supports:
 * 1. Query parameter: ?site=my-business or ?subdomain=my-business
 * 2. Hash route: #site/my-business or #/site/my-business
 * 3. Path route: /site/my-business
 * 4. Wildcard Subdomain: my-business.localhost:5173 or my-business.sitesapp.io
 */
export function getSubdomainFromUrl() {
  if (typeof window === "undefined") return null;

  // 1. Query parameter (?site=... or ?subdomain=...)
  const params = new URLSearchParams(window.location.search);
  const querySub = params.get("site") || params.get("subdomain");
  if (querySub) {
    const clean = querySub.toLowerCase().trim();
    if (!RESERVED_SUBDOMAINS.has(clean)) return clean;
  }

  // 2. Hash parameter (#site/... or #/site/...)
  const hash = window.location.hash || "";
  const hashMatch = hash.match(/^#\/?site\/([a-z0-9-]+)/i);
  if (hashMatch) {
    const clean = hashMatch[1].toLowerCase().trim();
    if (!RESERVED_SUBDOMAINS.has(clean)) return clean;
  }

  // 3. Path parameter (/site/...)
  const pathname = window.location.pathname || "";
  const pathMatch = pathname.match(/^\/site\/([a-z0-9-]+)/i);
  if (pathMatch) {
    const clean = pathMatch[1].toLowerCase().trim();
    if (!RESERVED_SUBDOMAINS.has(clean)) return clean;
  }

  // 4. Hostname subdomain (e.g. my-brand.localhost or my-brand.sitesapp.io)
  const hostname = window.location.hostname.toLowerCase();
  const configuredBaseDomain = (import.meta.env?.VITE_PUBLISH_BASE_DOMAIN || "").trim().toLowerCase();

  // Ignore raw IP addresses, plain "localhost", or Vercel platform / preview domains
  if (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname.endsWith(".vercel.app") ||
    hostname === configuredBaseDomain ||
    hostname === `www.${configuredBaseDomain}` ||
    /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname)
  ) {
    return null;
  }

  // If a custom wildcard base domain is configured, extract subdomain strictly under it
  if (configuredBaseDomain && hostname.endsWith(`.${configuredBaseDomain}`)) {
    const sub = hostname.slice(0, -(configuredBaseDomain.length + 1)).split(".")[0];
    if (sub && sub !== "www" && !RESERVED_SUBDOMAINS.has(sub)) {
      return sub;
    }
    return null;
  }

  const parts = hostname.split(".");
  // e.g. "my-brand.localhost" (2 parts) or "my-brand.sitesapp.io" (3 parts)
  if ((parts.length === 2 && parts[1] === "localhost") || parts.length >= 3) {
    const candidate = parts[0];
    if (
      candidate &&
      candidate !== "www" &&
      candidate !== "localhost" &&
      candidate !== "127" &&
      !RESERVED_SUBDOMAINS.has(candidate)
    ) {
      return candidate;
    }
  }

  return null;
}

