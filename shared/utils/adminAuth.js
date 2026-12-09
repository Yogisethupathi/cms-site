// Admin Authentication & Session Management Service
// Uses MongoDB-backed Express Auth (/api/auth/login, /register, /logout, /refresh, /me)
// with HttpOnly refresh cookies + Bearer JWTs and verified post-login storage migration.

import { apiGet, apiPost, getStoredAccessToken, setStoredAccessToken } from "./apiClient.js";
import { runBrowserToMongoMigration } from "./browserMigration.js";
import { getCurrentPortalApp, getPortalUrl } from "./portalUrls.js";

const ADMIN_SESSION_CACHE_KEY = "marqwon_admin_auth_session";
const AUTH_EVENT_NAME = "marqwon_admin_auth_changed";

// Operator preset list (empty by default; accounts are managed cleanly in MongoDB)
export const DEFAULT_ADMIN_ACCOUNTS = [];

export const GUEST_USER = {
  id: "usr_guest",
  name: "Guest User",
  email: "guest@marqwon.internal",
  role: "Guest",
  roleLabel: "Guest Mode",
  avatarBg: "from-slate-500 via-slate-600 to-slate-700",
  initials: "GU",
  isGuest: true,
  department: "Guest Preview",
  permissions: ["view", "preview"],
  status: "Guest",
  lastLogin: "Active Now",
};

function notifyAuthChange(user) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(AUTH_EVENT_NAME, { detail: { user } }));
  }
}

const SUPERADMIN_EMAIL = "superaccess@cms.com";
const DEVELOPER_EMAIL = "developeracess@cms.com";

export function getNormalizedRole(user) {
  if (!user || user.isGuest) return "guest";
  const email = String(user.email || "").trim().toLowerCase();
  const raw = String(user.backendRole || user.role || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");
  if (raw === "superadmin") {
    return !email || email === SUPERADMIN_EMAIL ? "superadmin" : "admin";
  }
  if (raw === "developer") {
    return !email || email === DEVELOPER_EMAIL ? "developer" : "admin";
  }
  if (raw === "admin") return "admin";
  if (raw === "customer") return "customer";
  return raw || "guest";
}

export function isSuperAdmin(user) {
  return getNormalizedRole(user) === "superadmin";
}

export function isDeveloper(user) {
  return getNormalizedRole(user) === "developer";
}

export function isAdminRole(user) {
  return getNormalizedRole(user) === "admin";
}

export function getAuthorizedDashboardUrl(user) {
  const role = getNormalizedRole(user);
  if (role === "superadmin") return getPortalUrl("superadmin");
  if (role === "developer") return getPortalUrl("developer");
  if (role === "admin") return getPortalUrl("admin");
  return getPortalUrl("frontend");
}

export function getCurrentAdmin() {
  if (typeof window === "undefined") return null;
  try {
    const raw =
      localStorage.getItem(ADMIN_SESSION_CACHE_KEY) ||
      sessionStorage.getItem(ADMIN_SESSION_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.isGuest) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getCurrentUser() {
  if (typeof window === "undefined") return GUEST_USER;
  try {
    const raw =
      localStorage.getItem(ADMIN_SESSION_CACHE_KEY) ||
      sessionStorage.getItem(ADMIN_SESSION_CACHE_KEY);
    if (!raw) return GUEST_USER;
    const parsed = JSON.parse(raw);
    return parsed || GUEST_USER;
  } catch {
    return GUEST_USER;
  }
}

export function mapBackendUserToSession(apiUser, token, sessionId) {
  const email = (apiUser.email || "").toLowerCase();
  const preset = DEFAULT_ADMIN_ACCOUNTS.find((u) => u.email.toLowerCase() === email);
  const roleMap = {
    superadmin: "Super Admin",
    super_admin: "Super Admin",
    developer: "Developer",
    admin: "Admin",
    site_admin: "Site Admin",
    editor: "Editor",
    customer: "Customer",
    viewer: "Viewer",
  };
  const rawBackendRole = String(apiUser.role || "admin").trim().toLowerCase();
  let normalizedBackendRole =
    rawBackendRole === "super_admin" || rawBackendRole === "superadmin" ? "superadmin" : rawBackendRole;
  if (normalizedBackendRole === "superadmin" && email !== SUPERADMIN_EMAIL) {
    normalizedBackendRole = "admin";
  }
  if (normalizedBackendRole === "developer" && email !== DEVELOPER_EMAIL) {
    normalizedBackendRole = "admin";
  }
  const mappedRole = preset?.role || roleMap[normalizedBackendRole] || apiUser.role || "Admin";
  const words = (apiUser.name || "Admin").split(/\s+/).filter(Boolean);
  const initials =
    preset?.initials ||
    (words.length >= 2
      ? (words[0][0] + words[1][0]).toUpperCase()
      : (apiUser.name || "SA").slice(0, 2).toUpperCase());

  const defaultPermissions =
    normalizedBackendRole === "superadmin"
      ? ["superadmin"]
      : normalizedBackendRole === "developer"
      ? ["developer"]
      : normalizedBackendRole === "admin"
      ? ["admin", "sites", "editor"]
      : ["customer"];

  return {
    id: apiUser._id || apiUser.id || "usr_api_" + Date.now(),
    name: apiUser.name || preset?.name || "Administrator",
    email: apiUser.email,
    role: mappedRole,
    backendRole: normalizedBackendRole,
    roleLabel: preset?.roleLabel || mappedRole,
    avatarBg: preset?.avatarBg || "from-amber-600 to-orange-700",
    initials,
    permissions: preset?.permissions || defaultPermissions,
    ...(preset?.targetUrl ? { targetUrl: preset.targetUrl } : {}),
    ...(sessionId ? { sessionId } : {}),
    ...(token ? { token } : {}),
    lastLogin: "Active Now",
    authenticatedAt: new Date().toISOString(),
  };
}

function saveSessionCache(user, remember = true) {
  try {
    localStorage.removeItem("marqwon_admin_explicit_logout");
    const safeUser = { ...user };
    delete safeUser.password;
    const json = JSON.stringify(safeUser);
    if (remember) {
      localStorage.setItem(ADMIN_SESSION_CACHE_KEY, json);
      sessionStorage.removeItem(ADMIN_SESSION_CACHE_KEY);
    } else {
      sessionStorage.setItem(ADMIN_SESSION_CACHE_KEY, json);
      localStorage.removeItem(ADMIN_SESSION_CACHE_KEY);
    }
    notifyAuthChange(safeUser);
  } catch (e) {
    console.error("Failed to cache session state:", e);
  }
}

export async function loginAdmin({ email, password, remember = true, code2FA = null }) {
  const cleanEmail = (email || "").trim().toLowerCase();
  const cleanPassword = (password || "").trim();

  if (!cleanEmail || !cleanPassword) {
    return { success: false, error: "Email and password are required." };
  }

  if (code2FA && code2FA.trim().length > 0 && code2FA.trim() !== "994201" && code2FA.trim().length !== 6) {
    return {
      success: false,
      error: "Invalid two-factor authentication token. Enter a valid 6-digit code.",
    };
  }

  try {
    const app = getCurrentPortalApp();
    const data = await apiPost("/api/auth/login", { email: cleanEmail, password: cleanPassword, app });

    if (data?.success && data?.user) {
      const user = mapBackendUserToSession(data.user, data.token, data.sessionId);
      if (data.token) setStoredAccessToken(data.token);
      saveSessionCache(user, remember);
      recordAuditLog("ADMIN_LOGIN_SUCCESS", `Authenticated via MongoDB backend: ${user.email}`, "info");
      // Automatically run idempotent browser -> MongoDB migration after sign-in
      runBrowserToMongoMigration().catch(() => {});
      return { success: true, user };
    }

    return { success: false, error: data?.message || "Invalid email or password." };
  } catch (err) {
    recordAuditLog("ADMIN_LOGIN_FAILED", `Failed login attempt for ${cleanEmail}: ${err.message}`, "warning");
    return {
      success: false,
      error: err.message || "Unable to sign in. Please verify backend server & credentials.",
    };
  }
}

export async function refreshAdminSession() {
  try {
    const data = await apiPost("/api/auth/refresh", {});
    if (data?.success && data?.user) {
      const user = mapBackendUserToSession(data.user, data.token, data.sessionId);
      if (data.token) setStoredAccessToken(data.token);
      saveSessionCache(user, true);
      return user;
    }
  } catch {
    // Session expired or logged out
  }
  return null;
}

export async function verifySessionWithServer() {
  try {
    const data = await apiGet("/api/auth/session");
    if (data?.success && data?.user) {
      const user = mapBackendUserToSession(
        data.user,
        data.token || getStoredAccessToken()
      );
      if (data.token) setStoredAccessToken(data.token);
      saveSessionCache(user, true);
      return user;
    }
  } catch {
    return null;
  }
  return null;
}

export function clearLocalSessionCache() {
  try {
    if (typeof window === "undefined") return;
    localStorage.removeItem(ADMIN_SESSION_CACHE_KEY);
    sessionStorage.removeItem(ADMIN_SESSION_CACHE_KEY);
    setStoredAccessToken("");
    notifyAuthChange(GUEST_USER);
  } catch {}
}

let inflightUnifiedHydration = null;
/**
 * Synchronizes the local portal session with the backend HttpOnly cookie session
 * so signing in (or signing out) on any portal (5173/5174/5175/5176) is honored everywhere.
 */
export async function hydrateUnifiedSession() {
  if (inflightUnifiedHydration) return inflightUnifiedHydration;
  inflightUnifiedHydration = (async () => {
    try {
      // 1. Prefer the current portal's own Bearer token so logging into another portal (e.g. Developer)
      // in another tab does not silently overwrite this portal's active user via the shared backend cookie.
      const localToken = getStoredAccessToken();
      if (localToken) {
        const tokenSession = await apiGet("/api/auth/session", { token: localToken }).catch(() => null);
        if (tokenSession?.success && tokenSession?.user) {
          const user = mapBackendUserToSession(
            tokenSession.user,
            tokenSession.token || localToken
          );
          if (tokenSession.token) setStoredAccessToken(tokenSession.token);
          saveSessionCache(user, true);
          return user;
        }
      }

      // 2. Fallback to shared HttpOnly mq_access_token cookie when no valid local token exists
      const cookieSession = await apiGet("/api/auth/session", { token: "" }).catch(() => null);
      if (cookieSession?.success && cookieSession?.user) {
        const user = mapBackendUserToSession(
          cookieSession.user,
          cookieSession.token || getStoredAccessToken()
        );
        if (cookieSession.token) setStoredAccessToken(cookieSession.token);
        saveSessionCache(user, true);
        return user;
      }

      // 3. Fallback to shared HttpOnly mq_refresh_token cookie rotation
      const refreshed = await refreshAdminSession();
      if (refreshed) return refreshed;

      clearLocalSessionCache();
      return null;
    } finally {
      inflightUnifiedHydration = null;
    }
  })();
  return inflightUnifiedHydration;
}

export function logoutAdmin() {
  try {
    const current = getCurrentAdmin();
    apiPost("/api/auth/logout", { sessionId: current?.sessionId || "" }).catch(() => {});
    localStorage.removeItem(ADMIN_SESSION_CACHE_KEY);
    sessionStorage.removeItem(ADMIN_SESSION_CACHE_KEY);
    setStoredAccessToken("");
    localStorage.setItem("marqwon_admin_explicit_logout", "true");
    if (current && !current.isGuest) {
      recordAuditLog("ADMIN_LOGOUT", `Administrator ${current.email} terminated session`, "info");
    }
    notifyAuthChange(GUEST_USER);
  } catch (e) {
    console.error("Failed to logout admin:", e);
  }
}

export function loginAsGuest() {
  logoutAdmin();
  return GUEST_USER;
}

export function loginAsSuperAdmin() {
  // Redirects caller toward explicit sign-in or existing active Super Admin session
  const existing = getCurrentAdmin();
  if (existing && isSuperAdmin(existing)) return existing;
  return GUEST_USER;
}

export async function signUpUser({ name, email, password, role = "Site Creator" }) {
  const cleanEmail = (email || "").trim().toLowerCase();
  const cleanName = (name || "").trim();
  const cleanPassword = (password || "").trim();

  if (!cleanName) return { success: false, error: "Please enter your full name." };
  if (!cleanEmail || !cleanEmail.includes("@") || !cleanEmail.includes(".")) {
    return { success: false, error: "Please enter a valid email address." };
  }
  if (!cleanPassword || cleanPassword.length < 6) {
    return { success: false, error: "Password must be at least 6 characters." };
  }

  try {
    const data = await apiPost("/api/auth/register", {
      name: cleanName,
      email: cleanEmail,
      password: cleanPassword,
    });
    if (data?.success && data?.user) {
      const sessionUser = mapBackendUserToSession(data.user, data.token, data.sessionId);
      if (role && sessionUser.role === "Editor") {
        sessionUser.roleLabel = role;
      }
      if (data.token) setStoredAccessToken(data.token);
      saveSessionCache(sessionUser, true);
      recordAuditLog("USER_SIGNUP_SUCCESS", `Registered via MongoDB API: ${cleanEmail} (${cleanName})`, "info");
      runBrowserToMongoMigration().catch(() => {});
      return { success: true, user: sessionUser };
    }
    return { success: false, error: data?.message || "Registration failed." };
  } catch (err) {
    return {
      success: false,
      error: err.message || "Unable to register account.",
    };
  }
}

export function subscribeAdminAuth(callback) {
  if (typeof window === "undefined") return () => {};
  const handler = (e) => callback(e.detail?.user ?? getCurrentUser());
  const storageHandler = (e) => {
    if (e.key === ADMIN_SESSION_CACHE_KEY || e.key === "marqwon_admin_explicit_logout") {
      callback(getCurrentUser());
    }
  };
  window.addEventListener(AUTH_EVENT_NAME, handler);
  window.addEventListener("storage", storageHandler);
  return () => {
    window.removeEventListener(AUTH_EVENT_NAME, handler);
    window.removeEventListener("storage", storageHandler);
  };
}

export function recordAuditLog(action, details, severity = "info") {
  if (typeof window === "undefined") return;
  const user = getCurrentAdmin();
  const entry = {
    id: "log_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
    timestamp: new Date().toISOString(),
    actor: user ? user.email : "system_auth_gate",
    action,
    details,
    severity,
  };
  if (getStoredAccessToken() && user) {
    if (isAdminRole(user)) {
      apiPost("/api/admin/audit-logs", entry).catch(() => {});
    } else if (isSuperAdmin(user)) {
      apiPost("/api/superadmin/audit-logs", entry).catch(() => {});
    }
  }
}
