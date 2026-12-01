// Store Admin Authentication & Session Service — MongoDB Backed
import { apiPost, setStoredAccessToken } from "./apiClient.js";

const STORE_ADMIN_SESSION_KEY = "voltix_store_admin_auth";
const STORE_AUTH_EVENT = "voltix_store_auth_changed";

export const STORE_ADMIN_ACCOUNTS = [
  {
    id: "usr_store_manager",
    name: "Aarav Mehta",
    email: "admin@voltix.store",
    role: "Store Administrator",
    roleTitle: "Lead Store Manager",
    initials: "AM",
    avatarBg: "from-emerald-600 via-teal-600 to-cyan-600",
    department: "Voltix Flagship Operations",
  },
  {
    id: "usr_orders_lead",
    name: "Rohan Kapoor",
    email: "orders@voltix.store",
    role: "Order Fulfillment",
    roleTitle: "Logistics Specialist",
    initials: "RK",
    avatarBg: "from-cyan-600 via-blue-600 to-indigo-600",
    department: "Warehouse & Delivery",
  },
  {
    id: "usr_warranty_lead",
    name: "Sneha Reddy",
    email: "warranty@voltix.store",
    role: "Support & Warranty",
    roleTitle: "ProtectPlus Desk",
    initials: "SR",
    avatarBg: "from-teal-600 via-emerald-600 to-green-600",
    department: "Customer Success",
  },
];

function notifyStoreAuth(user) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(STORE_AUTH_EVENT, { detail: { user } }));
  }
}

export function getStoreAdmin() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORE_ADMIN_SESSION_KEY) || sessionStorage.getItem(STORE_ADMIN_SESSION_KEY);
    if (!raw) {
      if (localStorage.getItem("voltix_store_admin_logged_out") === "true") return null;
      return null;
    }
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function loginStoreAdmin({ email, password, remember = true }) {
  const cleanEmail = (email || "").trim().toLowerCase();
  const cleanPass = (password || "").trim();
  if (!cleanEmail || !cleanPass) {
    return { success: false, error: "Email and password are required." };
  }

  try {
    const res = await apiPost("/api/auth/login", { email: cleanEmail, password: cleanPass, app: "admin" });
    if (res?.success && res?.user) {
      if (res.token) setStoredAccessToken(res.token);
      const preset = STORE_ADMIN_ACCOUNTS.find((a) => a.email.toLowerCase() === cleanEmail);
      const session = {
        id: res.user._id || res.user.id,
        name: res.user.name || preset?.name || "Store Admin",
        email: res.user.email,
        role: preset?.role || res.user.role || "Store Administrator",
        roleTitle: preset?.roleTitle || "Store Operations",
        initials: preset?.initials || "SA",
        avatarBg: preset?.avatarBg || "from-emerald-600 via-teal-600 to-cyan-600",
        department: preset?.department || "Voltix Flagship Operations",
        authenticatedAt: new Date().toISOString(),
      };
      localStorage.removeItem("voltix_store_admin_logged_out");
      const json = JSON.stringify(session);
      if (remember) {
        localStorage.setItem(STORE_ADMIN_SESSION_KEY, json);
        sessionStorage.removeItem(STORE_ADMIN_SESSION_KEY);
      } else {
        sessionStorage.setItem(STORE_ADMIN_SESSION_KEY, json);
        localStorage.removeItem(STORE_ADMIN_SESSION_KEY);
      }
      notifyStoreAuth(session);
      return { success: true, user: session };
    }
    return { success: false, error: res?.message || "Invalid Store Admin credentials." };
  } catch (err) {
    return { success: false, error: err.message || "Invalid Store Admin credentials." };
  }
}

export function logoutStoreAdmin() {
  try {
    apiPost("/api/auth/logout", {}).catch(() => {});
    localStorage.removeItem(STORE_ADMIN_SESSION_KEY);
    sessionStorage.removeItem(STORE_ADMIN_SESSION_KEY);
    localStorage.setItem("voltix_store_admin_logged_out", "true");
    notifyStoreAuth(null);
  } catch {}
}

export function subscribeStoreAdminAuth(callback) {
  if (typeof window === "undefined") return () => {};
  const handler = (e) => callback(e.detail?.user ?? getStoreAdmin());
  window.addEventListener(STORE_AUTH_EVENT, handler);
  return () => window.removeEventListener(STORE_AUTH_EVENT, handler);
}

export const subscribeStoreAdmin = subscribeStoreAdminAuth;
