// Unified Single Source of Truth for Account, Login, Auth Data & Role / Tenant Simulator
// Persists user profile changes to MongoDB via /api/auth/me and /api/preferences
import { apiGet, apiPut, apiPatch, getStoredAccessToken } from "@shared/utils/apiClient.js";

const ACCOUNT_EVENT_NAME = "websites_prompts_account_changed";
let memoryActiveAccount = null;

// Personas list kept empty (real accounts are loaded live from MongoDB via /api/auth/session)
export const SIMULATOR_PERSONAS = [];

export const DEFAULT_ACCOUNT = {
  id: "guest",
  name: "Guest",
  initials: "GU",
  role: "Guest",
  roleLabel: "Guest Preview",
  description: "Limited guest access",
  access: "Public or permitted account information only",
  organization: "",
  tenantId: "",
  tenantName: "",
  email: "",
  bio: "",
  phone: "",
  dob: "",
  gender: "",
  memberSince: "",
  plan: "Free",
  avatar: "",
  isGuest: true,
  googleLinked: false,
  googleEmail: "",
  paymentHistory: [],
};

function broadcastAccountChange(account) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(ACCOUNT_EVENT_NAME, { detail: { account } })
    );
    window.dispatchEvent(
      new CustomEvent("marqwon_admin_auth_changed", { detail: { user: account } })
    );
  }
}

// Retrieve currently active account / persona (cached in memory; synced with MongoDB)
export function getAccountData() {
  if (memoryActiveAccount && memoryActiveAccount.id) return memoryActiveAccount;
  if (typeof window !== "undefined") {
    try {
      const raw = sessionStorage.getItem("websites_prompts_account_cache");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.id) {
          memoryActiveAccount = parsed;
          return parsed;
        }
      }
    } catch {}
    if (getStoredAccessToken()) {
      apiGet("/api/preferences")
        .then((res) => {
          const persona = res?.preferences?.ui?.accountPersona;
          if (persona && persona.id) {
            memoryActiveAccount = persona;
            broadcastAccountChange(persona);
          }
        })
        .catch(() => {});
    }
  }
  memoryActiveAccount = DEFAULT_ACCOUNT;
  return DEFAULT_ACCOUNT;
}

// Switch simulated persona (Role & Tenant Simulator)
export function switchPersona(personaId) {
  const target = SIMULATOR_PERSONAS.find((p) => p.id === personaId) || DEFAULT_ACCOUNT;
  memoryActiveAccount = target;
  if (typeof window !== "undefined") {
    try {
      sessionStorage.setItem("websites_prompts_account_cache", JSON.stringify(target));
    } catch {}
    if (getStoredAccessToken()) {
      apiPatch("/api/preferences", { ui: { accountPersona: target } }).catch(() => {});
    }
  }
  broadcastAccountChange(target);
  return target;
}

// Update current persona fields & persist to MongoDB
export function updateAccountData(updates) {
  const current = getAccountData();
  const updated = { ...current, ...updates };
  memoryActiveAccount = updated;
  if (typeof window !== "undefined") {
    try {
      sessionStorage.setItem("websites_prompts_account_cache", JSON.stringify(updated));
    } catch {}
    if (getStoredAccessToken()) {
      apiPut("/api/auth/me", {
        name: updated.name,
        avatar: updated.avatar,
        company: updated.organization,
        phone: updated.phone,
      }).catch(() => {});
      apiPatch("/api/preferences", { ui: { accountPersona: updated } }).catch(() => {});
    }
  }
  broadcastAccountChange(updated);
  return updated;
}

// Link Google Account
export function linkGoogleAccount(googleProfile = {}) {
  const current = getAccountData();
  const updated = {
    ...current,
    googleLinked: true,
    googleEmail: googleProfile.email || current.email || "superadmin@sites.internal",
  };
  return updateAccountData(updated);
}

// Unlink Google Account
export function unlinkGoogleAccount() {
  return updateAccountData({
    googleLinked: false,
    googleEmail: "",
  });
}

// Sign out / switch to guest
export function logoutAccount() {
  return switchPersona("guest");
}

// Delete account
export function deleteAccountData() {
  return switchPersona("guest");
}

// Subscribe to account changes across components
export function subscribeAccountData(callback) {
  if (typeof window === "undefined") return () => {};
  const handler = (e) => {
    callback(e.detail?.account ?? getAccountData());
  };
  window.addEventListener(ACCOUNT_EVENT_NAME, handler);
  window.addEventListener("marqwon_admin_auth_changed", handler);
  return () => {
    window.removeEventListener(ACCOUNT_EVENT_NAME, handler);
    window.removeEventListener("marqwon_admin_auth_changed", handler);
  };
}
