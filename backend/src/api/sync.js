/**
 * Database sync layer
 * -------------------
 * The editor, Home page, Settings and the electronics CRM all keep their data in
 * localStorage. Instead of rewriting ~30k lines of UI code, this module makes the
 * server the source of truth *underneath* localStorage:
 *
 *   boot()      downloads the user's data from the API and loads it into
 *               localStorage BEFORE React renders, so every component reads the
 *               user's real data exactly as it always did.
 *   write-through  every localStorage.setItem/removeItem on an app key is diffed
 *               and pushed to the API (debounced, retried, survives reloads/offline).
 *   big images  inline base64 images are uploaded to the API and replaced by a URL
 *               in what is stored server-side, so documents stay small.
 *
 * Only keys with the prefixes below are synced; everything else is untouched.
 */
import { api, request, API_BASE, getToken, TOKEN_KEY, USER_KEY } from "./http.js";

const SYNC_PREFIXES = ["sites_clone_", "cms_", "electro_store_", "canva_user_", "saffron_", "princess_jewels_", "taj_dining_"];
const QUEUE_KEY = "marqwon_sync_queue"; // names of keys that still have to be pushed
const DEBOUNCE_MS = 700;
const BIG_DATA_URL = 30000; // inline images bigger than ~22 KB get uploaded
const FLUSH_BATCH = 400;

// Keep references to the real storage methods (we patch the prototype below).
const proto = Storage.prototype;
const rawGet = proto.getItem;
const rawSet = proto.setItem;
const rawRemove = proto.removeItem;
const ls = () => window.localStorage;
const getRaw = (k) => rawGet.call(ls(), k);
const setRaw = (k, v) => rawSet.call(ls(), k, v);
const removeRaw = (k) => rawRemove.call(ls(), k);

export const isSyncedKey = (k) => typeof k === "string" && SYNC_PREFIXES.some((p) => k.startsWith(p));
const allStorageKeys = () => {
  const out = [];
  for (let i = 0; i < ls().length; i++) out.push(ls().key(i));
  return out;
};

// ---------------------------------------------------------------- state
const S = {
  active: false,
  meta: { collections: {}, formResponsesPrefix: "sites_clone_form_responses_", recentKey: "sites_clone_recent_sites", trashKey: "sites_clone_trash_sites" },
  dirty: new Set(),
  timer: null,
  flushing: false,
  retryDelay: 2000,
  needsRebase: false,
  // last state known to be on the server
  kv: new Map(),
  coll: new Map(), // key -> Map(id -> json)
  collOrder: new Map(), // key -> "id,id,id"
  sites: new Map(), // id -> { json, list }
  trashIds: new Set(),
  recentOrder: "",
  listeners: new Set(),
  status: "idle", // idle | syncing | error | offline
  lastError: null,
  lastSyncedAt: null,
};

function setStatus(status) {
  S.status = status;
  S.listeners.forEach((fn) => fn(status, S.dirty.size, getSyncInfo()));
}

/** Current state of the sync layer (used by the on-screen "Saved" indicator). */
export function getSyncInfo() {
  return { status: S.status, pending: S.dirty.size, lastSyncedAt: S.lastSyncedAt, lastError: S.lastError, active: S.active };
}
export function onSyncStatus(fn) {
  S.listeners.add(fn);
  return () => S.listeners.delete(fn);
}

const readQueue = () => {
  try {
    return JSON.parse(getRaw(QUEUE_KEY) || "[]");
  } catch (e) {
    return [];
  }
};
const saveQueue = () => {
  try {
    if (S.dirty.size) setRaw(QUEUE_KEY, JSON.stringify([...S.dirty]));
    else removeRaw(QUEUE_KEY);
  } catch (e) {}
};

const isCollectionKey = (k) => k in S.meta.collections || k.startsWith(S.meta.formResponsesPrefix);
const idFieldOf = (k) => S.meta.collections[k] || "id";
const parseArr = (s) => {
  try {
    const v = JSON.parse(s);
    return Array.isArray(v) ? v : null;
  } catch (e) {
    return null;
  }
};

// ---------------------------------------------------------------- snapshots
/** Rebuild the "what the server has" snapshot from a bootstrap payload. */
function setSnapshot(items) {
  S.kv = new Map();
  S.coll = new Map();
  S.collOrder = new Map();
  S.sites = new Map();
  S.trashIds = new Set();
  S.recentOrder = "";

  for (const [k, v] of Object.entries(items)) {
    if (k === S.meta.recentKey || k === S.meta.trashKey) {
      const list = parseArr(v) || [];
      const isTrash = k === S.meta.trashKey;
      list.forEach((s) => {
        S.sites.set(String(s.id), { json: JSON.stringify(s), list: isTrash ? "trash" : "recent" });
        if (isTrash) S.trashIds.add(String(s.id));
      });
      if (!isTrash) S.recentOrder = list.map((s) => String(s.id)).join(",");
    } else if (isCollectionKey(k)) {
      const arr = parseArr(v) || [];
      const idf = idFieldOf(k);
      S.coll.set(k, new Map(arr.map((o) => [String(o[idf]), JSON.stringify(o)])));
      S.collOrder.set(k, arr.map((o) => String(o[idf])).join(","));
    } else {
      S.kv.set(k, v);
    }
  }
}

// ---------------------------------------------------------------- image externalising
const uploaded = new Map(); // hash -> url
function hash(str) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return `${str.length}:${(h1 >>> 0).toString(16)}${(h2 >>> 0).toString(16)}`;
}

async function uploadDataUrl(dataUrl) {
  const h = hash(dataUrl);
  if (uploaded.has(h)) return uploaded.get(h);
  const blob = await (await fetch(dataUrl)).blob();
  if (blob.size > 5 * 1024 * 1024) return dataUrl; // over the server limit: leave inline
  const ext = (blob.type.split("/")[1] || "png").split("+")[0];
  const fd = new FormData();
  fd.append("image", blob, `image.${ext}`);
  const res = await request("POST", "/uploads", { body: fd });
  uploaded.set(h, res.file.url);
  return res.file.url;
}

async function externalize(value) {
  if (typeof value === "string") {
    if (value.length > BIG_DATA_URL && /^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,/.test(value)) {
      try {
        return await uploadDataUrl(value);
      } catch (e) {
        return value;
      }
    }
    return value;
  }
  if (Array.isArray(value)) return Promise.all(value.map(externalize));
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = await externalize(v);
    return out;
  }
  return value;
}

const mayContainBigImage = (s) => typeof s === "string" && s.length > BIG_DATA_URL && s.includes("data:image/");

async function externalizeChange(ch) {
  if (ch.op === "set" && mayContainBigImage(ch.value)) {
    if (ch.value.startsWith("data:")) return { ...ch, value: await externalize(ch.value) };
    try {
      return { ...ch, value: JSON.stringify(await externalize(JSON.parse(ch.value))) };
    } catch (e) {
      return ch;
    }
  }
  if (ch.op === "sites") {
    const fix = async (part) => (part ? { ...part, upserts: await Promise.all((part.upserts || []).map(externalize)) } : part);
    return { ...ch, recent: await fix(ch.recent), trash: await fix(ch.trash) };
  }
  if (ch.op === "collection") return { ...ch, upserts: await Promise.all((ch.upserts || []).map(externalize)) };
  return ch;
}

// ---------------------------------------------------------------- diffing
/** Turns the dirty keys into API changes + commit callbacks that update the snapshot. */
function buildChanges(keys) {
  const changes = [];
  const commits = [];
  let sitesDirty = false;

  for (const key of keys) {
    if (key === S.meta.recentKey || key === S.meta.trashKey) {
      sitesDirty = true;
      continue;
    }
    const val = getRaw(key);

    if (isCollectionKey(key)) {
      const known = S.coll.get(key) || new Map();
      if (val === null) {
        if (known.size) {
          changes.push({ op: "remove", key });
          commits.push(() => {
            S.coll.set(key, new Map());
            S.collOrder.set(key, "");
          });
        }
        continue;
      }
      const arr = parseArr(val);
      if (!arr) continue;
      const idf = idFieldOf(key);
      const next = new Map();
      const upserts = [];
      for (const o of arr) {
        if (!o || o[idf] === undefined || o[idf] === null) continue;
        const id = String(o[idf]);
        const json = JSON.stringify(o);
        next.set(id, json);
        if (known.get(id) !== json) upserts.push(o);
      }
      const deletes = [...known.keys()].filter((id) => !next.has(id));
      const order = [...next.keys()];
      const orderStr = order.join(",");
      if (!upserts.length && !deletes.length && orderStr === S.collOrder.get(key)) continue;
      changes.push({ op: "collection", key, upserts, deletes, order });
      commits.push(() => {
        S.coll.set(key, next);
        S.collOrder.set(key, orderStr);
      });
      continue;
    }

    if (val === null) {
      if (S.kv.has(key)) {
        changes.push({ op: "remove", key });
        commits.push(() => S.kv.delete(key));
      }
    } else if (S.kv.get(key) !== val) {
      changes.push({ op: "set", key, value: val });
      commits.push(() => S.kv.set(key, val));
    }
  }

  if (sitesDirty) {
    const recent = parseArr(getRaw(S.meta.recentKey));
    const trash = parseArr(getRaw(S.meta.trashKey)) || [];
    if (recent) {
      const nowMap = new Map();
      const up = { recent: [], trash: [] };
      const consider = (list, which) =>
        list.forEach((s) => {
          if (!s || s.id === undefined || s.id === null) return;
          const id = String(s.id);
          const json = JSON.stringify(s);
          nowMap.set(id, { json, list: which });
          const prev = S.sites.get(id);
          if (!prev || prev.json !== json || prev.list !== which) up[which].push(s);
        });
      consider(recent, "recent");
      consider(trash, "trash");

      const deletes = [...S.trashIds].filter((id) => !nowMap.has(id));
      const order = recent.map((s) => String(s.id));
      const orderStr = order.join(",");
      if (up.recent.length || up.trash.length || deletes.length || orderStr !== S.recentOrder) {
        changes.push({
          op: "sites",
          recent: { upserts: up.recent, order },
          trash: { upserts: up.trash, order: trash.map((s) => String(s.id)) },
          deletes,
        });
        commits.push(() => {
          // keep sites we didn't see this time (never forget something the server has)
          for (const [id, v] of nowMap) S.sites.set(id, v);
          deletes.forEach((id) => S.sites.delete(id));
          S.trashIds = new Set([...nowMap].filter(([, v]) => v.list === "trash").map(([id]) => id));
          S.recentOrder = orderStr;
        });
      }
    }
  }
  return { changes, commits };
}

// ---------------------------------------------------------------- flushing
function schedule(delay = DEBOUNCE_MS) {
  clearTimeout(S.timer);
  S.timer = setTimeout(flush, delay);
}

export async function flush({ keepalive = false } = {}) {
  if (!S.active || S.flushing || !S.dirty.size) return;
  if (S.needsRebase) {
    try {
      const data = await api.get("/sync/bootstrap");
      setSnapshot(data.items);
      S.meta = { ...S.meta, ...data.meta };
      S.needsRebase = false;
    } catch (e) {
      return handleFailure(e);
    }
  }

  S.flushing = true;
  setStatus("syncing");
  const keys = [...S.dirty];
  try {
    const { changes, commits } = buildChanges(keys);
    if (!changes.length) {
      keys.forEach((k) => S.dirty.delete(k));
      saveQueue();
      setStatus("idle");
      return;
    }

    for (let i = 0; i < changes.length; i += FLUSH_BATCH) {
      const slice = changes.slice(i, i + FLUSH_BATCH);
      const prepared = [];
      for (const ch of slice) prepared.push(await externalizeChange(ch));
      const res = await request("POST", "/sync/changes", { body: { changes: prepared }, keepalive });
      const failed = new Set((res.errors || []).map((e) => e.index));
      if (failed.size) _hadErrors = true;
      failed.forEach((idx) => {
        const err = res.errors.find((e) => e.index === idx);
        console.warn("[sync] change rejected by server:", slice[idx] && slice[idx].key, err && err.message);
        S.lastError = `${(slice[idx] && slice[idx].key) || "change"}: ${err && err.message}`;
      });
      commits.slice(i, i + FLUSH_BATCH).forEach((c, j) => {
        if (!failed.has(j)) c();
      });
    }
    keys.forEach((k) => S.dirty.delete(k));
    saveQueue();
    S.retryDelay = 2000;
    S.lastSyncedAt = Date.now();
    if (!res_hadErrors()) S.lastError = null;
    setStatus(S.dirty.size ? "syncing" : "idle");
    if (S.dirty.size) schedule(100);
  } catch (e) {
    handleFailure(e);
  } finally {
    S.flushing = false;
  }
}

let _hadErrors = false;
function res_hadErrors() {
  const v = _hadErrors;
  _hadErrors = false;
  return v;
}

function handleFailure(e) {
  S.lastError = (e && e.message) || "Could not reach the server";
  if (e && e.status === 401) {
    setStatus("error");
    window.dispatchEvent(new CustomEvent("marqwon:unauthorized"));
    return;
  }
  const offline = !e || e.status === 0;
  setStatus(offline ? "offline" : "error");
  // 4xx other than auth: retrying the same data won't help — drop it from the queue
  if (e && e.status >= 400 && e.status < 500 && e.status !== 401 && e.status !== 408 && e.status !== 429) {
    console.error("[sync] dropping unsyncable batch:", e.message);
    S.dirty.clear();
    saveQueue();
    return;
  }
  S.retryDelay = Math.min(S.retryDelay * 2, 60000);
  schedule(S.retryDelay);
}

function markDirty(key) {
  S.dirty.add(key);
  saveQueue();
  schedule();
}

// ---------------------------------------------------------------- storage interception
let patched = false;
function patchStorage() {
  if (patched) return;
  patched = true;
  proto.setItem = function (k, v) {
    rawSet.call(this, k, v);
    if (S.active && this === window.localStorage && isSyncedKey(k)) markDirty(k);
  };
  proto.removeItem = function (k) {
    rawRemove.call(this, k);
    if (S.active && this === window.localStorage && isSyncedKey(k)) markDirty(k);
  };
  window.addEventListener("online", () => {
    if (S.dirty.size) schedule(200);
  });
  // best effort: push pending edits when the tab is hidden/closed
  const pushNow = () => {
    if (S.active && S.dirty.size) flush({ keepalive: true });
  };
  window.addEventListener("pagehide", pushNow);
  document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && pushNow());
}

// ---------------------------------------------------------------- public API
function wipeSyncedKeys(except = new Set()) {
  for (const k of allStorageKeys()) if (isSyncedKey(k) && !except.has(k)) removeRaw(k);
}

/**
 * Call once after login (or on page load with a stored token).
 * Resolves with the user. Throws ApiError(401) if the token is no longer valid.
 */
export async function boot() {
  patchStorage();

  let data;
  try {
    data = await api.get("/sync/bootstrap");
  } catch (e) {
    if (e.status === 0) {
      // Offline start: keep working on the local copy and sync when we're back.
      let user = null;
      try {
        user = JSON.parse(getRaw(USER_KEY));
      } catch (err) {}
      if (!user) throw e;
      S.meta = { ...S.meta };
      S.dirty = new Set(readQueue());
      S.needsRebase = true;
      S.active = true;
      setStatus("offline");
      schedule(5000);
      return user;
    }
    throw e;
  }

  const user = data.user;
  S.meta = { ...S.meta, ...data.meta };

  // A different account used this browser before? Never mix their data.
  let prev = null;
  try {
    prev = JSON.parse(getRaw(USER_KEY));
  } catch (e) {}
  if (prev && prev._id && prev._id !== user._id) {
    wipeSyncedKeys();
    removeRaw(QUEUE_KEY);
  }
  try {
    setRaw(USER_KEY, JSON.stringify(user));
  } catch (e) {}

  setSnapshot(data.items);
  S.dirty = new Set(readQueue().filter(isSyncedKey));
  S.active = true;

  // Keys edited locally but not yet confirmed by the server: local value wins and
  // must never be overwritten by the (older) copy we just downloaded.
  const keep = new Set(S.dirty);

  // 1) push anything that was edited but never reached the server (offline edits)
  if (S.dirty.size) await flush();

  // 2) replace everything else with the server's copy
  wipeSyncedKeys(keep);
  for (const [k, v] of Object.entries(data.items)) if (!keep.has(k)) setRaw(k, v);

  setStatus(S.dirty.size ? "offline" : "idle");
  return user;
}

/** Push pending edits, then forget the session and local copies. */
export async function shutdown({ wipe = true } = {}) {
  try {
    clearTimeout(S.timer);
    S.flushing = false;
    await Promise.race([flush(), new Promise((r) => setTimeout(r, 4000))]);
  } catch (e) {}
  S.active = false;
  if (wipe) {
    wipeSyncedKeys();
    removeRaw(QUEUE_KEY);
    removeRaw(USER_KEY);
  }
  removeRaw(TOKEN_KEY);
  S.dirty.clear();
}

/**
 * "Sync now": waits for a save that is already running, then pushes whatever is still pending.
 * Used by the "Check server" button and right before publishing, so the database always holds
 * your latest edits first.
 */
export async function syncNow() {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let round = 0; round < 6; round++) {
    clearTimeout(S.timer);
    for (let i = 0; i < 80 && S.flushing; i++) await sleep(100);
    if (!S.dirty.size || !S.active) break;
    await flush();
  }
  return getSyncInfo();
}

/** "Check server" button: what the database really holds for this user. */
export const fetchServerSummary = () => api.get("/sync/summary");

export const hasToken = () => !!getToken();
export { API_BASE };