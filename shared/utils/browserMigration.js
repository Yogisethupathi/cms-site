/**
 * Idempotent, Verified, Non-Destructive Browser-to-MongoDB Migration Utility.
 * Scans persistent business/application keys in localStorage/sessionStorage,
 * uploads them cleanly to Express (/api/migrate/browser-storage),
 * waits for server verification, and ONLY clears sensitive/migrated business keys once verified.
 */
import { apiPost, apiGet } from "./apiClient.js";

export const MIGRATION_MARKER_KEY = "cms_mongo_migration_status_v1";

// Keys that stay in browser storage intentionally as UI preferences or volatile temp state
export const UI_PREF_OR_TRANSIENT_KEYS = new Set([
  "cms_admin_color_scheme",
  "canva_music_player_volume",
  "canva_music_player_track",
  "marqwon_active_ref_code",
  "marqwon_admin_explicit_logout",
  "voltix_store_admin_logged_out",
  MIGRATION_MARKER_KEY,
]);

// Auth tokens must NEVER be dumped into generic Mongo collections
export const EXCLUDED_AUTH_KEYS = new Set([
  "marqwon_auth_token",
  "marqwon_admin_auth_session",
  "voltix_store_admin_auth",
  "marqwon_store_customer_session",
]);

export function shouldMigrateKey(key) {
  if (!key || UI_PREF_OR_TRANSIENT_KEYS.has(key) || EXCLUDED_AUTH_KEYS.has(key)) return false;
  return (
    key.startsWith("sites_clone_") ||
    key.startsWith("cms_") ||
    key.startsWith("marqwon_") ||
    key.startsWith("electro_store_") ||
    key.startsWith("princess_jewels_") ||
    key.startsWith("taj_dining_") ||
    key.startsWith("saffron_") ||
    key.startsWith("canva_user_") ||
    key === "websites_prompts_account_session" ||
    key === "sites_active_persona_id"
  );
}

export function getMigrationState() {
  if (typeof window === "undefined") return { verifiedKeys: [], lastRunAt: null };
  try {
    const raw = localStorage.getItem(MIGRATION_MARKER_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { verifiedKeys: [], lastRunAt: null };
}

function saveMigrationState(next) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(MIGRATION_MARKER_KEY, JSON.stringify(next));
  } catch {}
}

/**
 * Collects all eligible persistent localStorage/sessionStorage entries not yet verified.
 */
export function collectPendingMigrationEntries(force = false) {
  if (typeof window === "undefined") return {};
  const state = getMigrationState();
  const verifiedSet = new Set(force ? [] : state.verifiedKeys || []);
  const entries = {};

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!shouldMigrateKey(key) || verifiedSet.has(key)) continue;
    const val = localStorage.getItem(key);
    if (val !== null) entries[key] = val;
  }

  for (let i = 0; i < sessionStorage.length; i++) {
    const key = sessionStorage.key(i);
    if (!shouldMigrateKey(key) || verifiedSet.has(key) || key in entries) continue;
    const val = sessionStorage.getItem(key);
    if (val !== null) entries[key] = val;
  }

  return entries;
}

/**
 * Runs an idempotent, verified migration batch to MongoDB.
 * Retains browser keys untouched if any network/server failure occurs so retry succeeds cleanly.
 */
export async function runBrowserToMongoMigration({ force = false, pruneSensitiveAfterVerify = true } = {}) {
  if (typeof window === "undefined") return { success: true, migratedKeys: [], skippedKeys: [], failedKeys: [] };

  const entries = collectPendingMigrationEntries(force);
  const allKeys = Object.keys(entries);
  if (allKeys.length === 0) {
    return { success: true, verified: true, migratedKeys: [], skippedKeys: [], failedKeys: [], nothingToMigrate: true };
  }

  // Send in safe batches (max 25 keys per request so large site JSONs stay under body limit)
  const migratedAll = [];
  const skippedAll = [];
  const failedAll = [];
  const batchSize = 20;

  for (let i = 0; i < allKeys.length; i += batchSize) {
    const sliceKeys = allKeys.slice(i, i + batchSize);
    const batchEntries = {};
    for (const k of sliceKeys) batchEntries[k] = entries[k];

    try {
      const res = await apiPost("/api/migrate/browser-storage", { entries: batchEntries });
      if (Array.isArray(res?.migratedKeys)) migratedAll.push(...res.migratedKeys);
      if (Array.isArray(res?.skippedKeys)) skippedAll.push(...res.skippedKeys);
      if (Array.isArray(res?.failedKeys)) failedAll.push(...res.failedKeys);
    } catch (err) {
      for (const k of sliceKeys) failedAll.push({ key: k, error: err.message });
    }
  }

  // Record verified keys idempotently
  const prevState = getMigrationState();
  const nextVerified = Array.from(new Set([...(prevState.verifiedKeys || []), ...migratedAll]));
  saveMigrationState({
    version: 1,
    lastRunAt: new Date().toISOString(),
    verifiedKeys: nextVerified,
    lastFailedCount: failedAll.length,
  });

  // Remove ONLY strictly sensitive verified credentials/admin lists from browser storage once confirmed saved
  if (pruneSensitiveAfterVerify && migratedAll.length > 0) {
    const SENSITIVE_PRUNE = new Set([
      "cms_payment_gateway_credentials",
      "cms_admin_users",
    ]);
    for (const k of migratedAll) {
      if (SENSITIVE_PRUNE.has(k)) {
        try {
          localStorage.removeItem(k);
        } catch {}
      }
    }
  }

  return {
    success: failedAll.length === 0,
    verified: failedAll.length === 0,
    migratedKeys: migratedAll,
    skippedKeys: skippedAll,
    failedKeys: failedAll,
  };
}

export async function checkServerMigrationStatus() {
  return apiGet("/api/migrate/status");
}
