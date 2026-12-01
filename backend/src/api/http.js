// Tiny fetch wrapper for the backend API.
//   VITE_API_URL=https://api.example.com   (production)
// In development leave it empty: Vite proxies /api and /uploads to localhost:5000.

export const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export const TOKEN_KEY = "marqwon_auth_token";
export const USER_KEY = "marqwon_auth_user";

// Use the *original* storage methods for our own bookkeeping keys.
export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch (e) {
    return null;
  }
};
export const setToken = (t) => {
  try {
    if (t) localStorage.setItem(TOKEN_KEY, t);
    else localStorage.removeItem(TOKEN_KEY);
  } catch (e) {}
};

export class ApiError extends Error {
  constructor(message, status, body) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

/** request("POST", "/auth/login", { body }) -> parsed JSON, throws ApiError */
export async function request(method, path, { body, token = getToken(), keepalive = false, signal } = {}) {
  let res;
  try {
    res = await fetch(`${API_BASE}/api${path}`, {
      method,
      keepalive,
      signal,
      headers: {
        ...(body !== undefined && !(body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
    });
  } catch (e) {
    throw new ApiError("Cannot reach the server", 0);
  }
  let json = null;
  try {
    json = await res.json();
  } catch (e) {}
  if (!res.ok) throw new ApiError((json && json.message) || `Request failed (${res.status})`, res.status, json);
  return json;
}

export const api = {
  get: (p, o) => request("GET", p, o),
  post: (p, body, o) => request("POST", p, { ...o, body }),
  put: (p, body, o) => request("PUT", p, { ...o, body }),
  patch: (p, body, o) => request("PATCH", p, { ...o, body }),
  del: (p, o) => request("DELETE", p, o),
};