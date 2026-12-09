/**
 * Centralized Express API Client for all CMS React Apps (Frontend, Admin, Superadmin, Developer).
 * Sends HttpOnly credentials cookies + optional Bearer JWT and handles automatic token refresh.
 */

const TOKEN_MEMORY_KEY = "__mq_memory_jwt";

export function getBaseUrl() {
  if (typeof import.meta !== "undefined") {
    if (import.meta.env?.VITE_API_BASE_URL) {
      return String(import.meta.env.VITE_API_BASE_URL).replace(/\/+$/, "");
    }
    if (import.meta.env?.PROD) {
      return "https://cms-site-production.up.railway.app";
    }
  }
  return "";
}

export function getStoredAccessToken() {
  if (typeof window === "undefined") return "";
  if (window[TOKEN_MEMORY_KEY]) return window[TOKEN_MEMORY_KEY];
  try {
    const direct = localStorage.getItem("marqwon_auth_token");
    if (direct) return direct;
    const raw =
      localStorage.getItem("marqwon_admin_auth_session") ||
      sessionStorage.getItem("marqwon_admin_auth_session");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.token) return parsed.token;
    }
  } catch {}
  return "";
}

export function setStoredAccessToken(token) {
  if (typeof window === "undefined") return;
  window[TOKEN_MEMORY_KEY] = token || "";
  try {
    if (token) localStorage.setItem("marqwon_auth_token", token);
    else localStorage.removeItem("marqwon_auth_token");
  } catch {}
}

let inflightRefresh = null;
async function tryRefreshAccessToken() {
  if (inflightRefresh) return inflightRefresh;
  inflightRefresh = (async () => {
    try {
      const res = await fetch(`${getBaseUrl()}/api/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (data?.success && data?.token) {
        setStoredAccessToken(data.token);
        return data.token;
      }
      return null;
    } catch {
      return null;
    } finally {
      inflightRefresh = null;
    }
  })();
  return inflightRefresh;
}

export async function apiRequest(path, options = {}) {
  const url = path.startsWith("http") ? path : `${getBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;
  const method = String(options.method || "GET").toUpperCase();
  const token = options.token !== undefined ? options.token : getStoredAccessToken();

  const headers = {
    ...(options.body !== undefined && !(options.body instanceof FormData)
      ? { "Content-Type": "application/json" }
      : {}),
    ...(options.headers || {}),
    ...(token && !options.headers?.Authorization ? { Authorization: `Bearer ${token}` } : {}),
  };

  const fetchOpts = {
    method,
    credentials: "include",
    cache: "no-store",
    headers,
    ...(options.body !== undefined
      ? { body: options.body instanceof FormData || typeof options.body === "string" ? options.body : JSON.stringify(options.body) }
      : {}),
  };

  let res = await fetch(url, fetchOpts);

  // Automatic silent refresh once if access JWT expired while HttpOnly refresh session is valid
  if (res.status === 401 && !options._retried && !path.includes("/api/auth/login") && !path.includes("/api/auth/refresh")) {
    const newToken = await tryRefreshAccessToken();
    if (newToken) {
      res = await fetch(url, {
        ...fetchOpts,
        headers: { ...headers, Authorization: `Bearer ${newToken}` },
      });
    }
  }

  const contentType = res.headers?.get?.("content-type") || "";
  const isJson = contentType.includes("application/json");
  const data = isJson ? await res.json().catch(() => null) : await res.text().catch(() => null);

  if (!res.ok) {
    const message = (data && typeof data === "object" && (data.message || data.error)) || `Request failed (${res.status})`;
    const error = new Error(message);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const apiGet = (path, opts) => apiRequest(path, { ...opts, method: "GET" });
export const apiPost = (path, body, opts) => apiRequest(path, { ...opts, method: "POST", body });
export const apiPut = (path, body, opts) => apiRequest(path, { ...opts, method: "PUT", body });
export const apiPatch = (path, body, opts) => apiRequest(path, { ...opts, method: "PATCH", body });
export const apiDelete = (path, opts) => apiRequest(path, { ...opts, method: "DELETE" });

export default {
  request: apiRequest,
  get: apiGet,
  post: apiPost,
  put: apiPut,
  patch: apiPatch,
  delete: apiDelete,
  getStoredAccessToken,
  setStoredAccessToken,
};
