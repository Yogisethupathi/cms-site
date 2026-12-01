/**
 * MongoDB-backed Editor Storage Proxy
 * Replaces direct localStorage reads/writes inside the site Editor with an in-memory store
 * synchronized via Express /api/sync/bootstrap and /api/sync/changes.
 */
import { apiGet, apiPost, getStoredAccessToken } from "./apiClient.js";

const memoryMap = new Map();
const pendingChanges = new Map();
let flushTimer = null;
let hasHydratedBootstrap = false;

function scheduleFlush() {
  if (typeof window === "undefined" || !getStoredAccessToken()) return;
  if (flushTimer) clearTimeout(flushTimer);
  flushTimer = setTimeout(() => {
    flushTimer = null;
    flushPendingEditorChanges();
  }, 250);
}

export async function flushPendingEditorChanges() {
  if (typeof window === "undefined" || !getStoredAccessToken() || pendingChanges.size === 0) return;
  const changes = [];
  for (const [key, value] of pendingChanges.entries()) {
    if (key === "sites_clone_recent_sites") {
      try {
        const list = JSON.parse(value || "[]");
        if (Array.isArray(list)) {
          changes.push({ op: "sites", recent: { upserts: list, order: list.map((s) => s.id) } });
          continue;
        }
      } catch {}
    }
    if (key === "sites_clone_trash_sites") {
      try {
        const list = JSON.parse(value || "[]");
        if (Array.isArray(list)) {
          changes.push({ op: "sites", trash: { upserts: list } });
          continue;
        }
      } catch {}
    }
    changes.push(value === null ? { op: "remove", key } : { op: "set", key, value });
  }
  pendingChanges.clear();
  try {
    await apiPost("/api/sync/changes", { changes });
  } catch (err) {
    console.warn("[editorRemoteStore] Sync flush failed:", err.message);
    for (const c of changes) {
      if (!pendingChanges.has(c.key)) pendingChanges.set(c.key, c.value);
    }
  }
}

export async function hydrateEditorStorageFromServer(siteId) {
  if (typeof window === "undefined" || !getStoredAccessToken()) return {};
  try {
    const boot = await apiGet("/api/sync/bootstrap");
    if (boot?.success && boot.items && typeof boot.items === "object") {
      for (const [k, v] of Object.entries(boot.items)) {
        if (!pendingChanges.has(k) && v !== undefined && v !== null) {
          memoryMap.set(k, typeof v === "string" ? v : JSON.stringify(v));
        }
      }
      hasHydratedBootstrap = true;
      window.dispatchEvent(new CustomEvent("cms_editor_storage_hydrated", { detail: { siteId, items: boot.items } }));
      return boot.items;
    }
  } catch (err) {
    console.warn("[editorRemoteStore] Bootstrap hydration failed:", err.message);
  }
  return {};
}

export const editorStorage = {
  getItem(key) {
    if (!key) return null;
    if (typeof window !== "undefined" && !hasHydratedBootstrap && getStoredAccessToken()) {
      hasHydratedBootstrap = true;
      hydrateEditorStorageFromServer();
    }
    if (memoryMap.has(key)) return memoryMap.get(key);
    if (typeof window !== "undefined" && key === "sites_clone_current_editor_site") {
      try {
        return sessionStorage.getItem(key);
      } catch {}
    }
    return null;
  },

  setItem(key, value) {
    if (!key) return;
    const strVal = typeof value === "string" ? value : JSON.stringify(value);
    memoryMap.set(key, strVal);
    if (typeof window !== "undefined" && key === "sites_clone_current_editor_site") {
      try {
        sessionStorage.setItem(key, strVal);
      } catch {}
      return;
    }
    pendingChanges.set(key, strVal);
    scheduleFlush();
  },

  removeItem(key) {
    if (!key) return;
    memoryMap.delete(key);
    if (typeof window !== "undefined" && key === "sites_clone_current_editor_site") {
      try {
        sessionStorage.removeItem(key);
      } catch {}
      return;
    }
    pendingChanges.set(key, null);
    scheduleFlush();
  },
};

export default editorStorage;
