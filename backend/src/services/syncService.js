/**
 * Sync service
 * ------------
 * The React frontend keeps all of its state in localStorage under well-known
 * keys. This service translates between those keys and proper MongoDB
 * collections so the frontend can be backed by the database without rewriting
 * the 14k-line editor:
 *
 *   localStorage key                              -> stored in
 *   ---------------------------------------------------------------------------
 *   sites_clone_recent_sites / _trash_sites       -> Site (one document per site)
 *   sites_clone_<font|colours|header|hero...>_<id> -> SiteTheme (typed: one document per site)
 *   sites_clone_pages_<siteId>                    -> Page (one document per page, with its blocks)
 *   sites_clone_custom_domain_/subdomain_<id>     -> SiteSetting (+ Site.customDomain)
 *   sites_clone_favorite_sites / _templates       -> UserPreference (typed favourites)
 *   sites_clone_form_responses_<siteId>_<blockId> -> FormResponse
 *   electro_store_customers / _orders / _activity -> ElectroCustomer / Order / Activity
 *   cms_admin_users                               -> StaffMember
 *   cms_admin_audit_logs                          -> AuditLog
 *   everything else the app uses (favourites,     -> UserData (generic key/value)
 *   settings, uploaded logos, carts, template
 *   block edits ...)
 *
 * Every row is scoped to the authenticated user (`owner`).
 */
const Site = require("../models/Site");
const SiteSetting = require("../models/SiteSetting");
const SiteTheme = require("../models/SiteTheme");
const Page = require("../models/Page");
const UserPreference = require("../models/UserPreference");
const editorStore = require("./editorStore");
const UserData = require("../models/UserData");
const FormResponse = require("../models/FormResponse");
const ElectroCustomer = require("../models/ElectroCustomer");
const ElectroOrder = require("../models/ElectroOrder");
const ElectroActivity = require("../models/ElectroActivity");
const AuditLog = require("../models/AuditLog");
const StaffMember = require("../models/StaffMember");
const PublishedSite = require("../models/PublishedSite");
const SiteCollaborator = require("../models/SiteCollaborator");
const { autoVersionBeforeOverwrite } = require("./versionService");
const { deleteSiteDependents } = require("./cascade");

// --- Key classification -------------------------------------------------------

const RECENT_KEY = "sites_clone_recent_sites";
const TRASH_KEY = "sites_clone_trash_sites";
const FORM_PREFIX = "sites_clone_form_responses_";

// Per-site editor settings: sites_clone_<suffix>_<siteId>
const SITE_SETTING_SUFFIXES = [
  "logo",
  "site_bg",
  "header_data",
  "show_header",
  "hero_data",
  "active_template",
  "theme_font",
  "title_size",
  "font_weight",
  "font_style",
  "body_size",
  "text_color",
  "show_hero",
  "hero_title_pos",
  "hero_subtitle_pos",
  "hero_badge_pos",
  "hero_buttons_pos",
  "hero_sitename_pos",
  "hero_spotlight_pos",
  "custom_domain",
  "subdomain",
  "pages",
  "mode",
  "cart_bg",
  "cart_text",
  "toast_bg",
  "toast_text",
];
const SITE_SETTING_RE = new RegExp(
  "^sites_clone_(" +
    [...SITE_SETTING_SUFFIXES]
      .sort((a, b) => b.length - a.length)
      .map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|") +
    ")_(.+)$"
);

// Anything else with one of these prefixes is stored in the generic KV table.
const KV_PREFIXES = [
  "sites_clone_",
  "cms_",
  "electro_store_",
  "canva_user_",
  "saffron_",
  "princess_jewels_",
  "taj_dining_",
];
const SAFE_KEY_RE = /^[A-Za-z0-9_\-:.]{1,200}$/;
const MAX_VALUE_BYTES = 8 * 1024 * 1024;

function isAllowedKey(key) {
  return typeof key === "string" && SAFE_KEY_RE.test(key) && KV_PREFIXES.some((p) => key.startsWith(p));
}

// --- Collection-backed keys ---------------------------------------------------

function parsePlacedAt(item) {
  const d = new Date(`${item.date || ""}T${item.time || "00:00"}:00`);
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

const COLLECTIONS = {
  electro_store_customers: {
    Model: ElectroCustomer,
    dbId: "customerId",
    idField: "id",
    extract: (i) => ({
      name: String(i.name || ""),
      email: String(i.email || "").toLowerCase(),
      phone: String(i.phone || ""),
      tier: String(i.tier || ""),
      status: String(i.status || ""),
      loyaltyPoints: Number(i.loyaltyPoints) || 0,
    }),
  },
  electro_store_orders: {
    Model: ElectroOrder,
    dbId: "orderId",
    idField: "orderId",
    extract: (i) => ({
      customerId: String(i.customerId || ""),
      customerName: String(i.customerName || ""),
      totalAmount: Number(i.totalAmount) || 0,
      paymentStatus: String(i.paymentStatus || ""),
      shippingStatus: String(i.shippingStatus || ""),
      placedAt: parsePlacedAt(i),
    }),
  },
  electro_store_activity_logs: {
    Model: ElectroActivity,
    dbId: "activityId",
    idField: "id",
    extract: (i) => ({ customerId: String(i.customerId || ""), action: String(i.action || "") }),
  },
  cms_admin_audit_logs: {
    Model: AuditLog,
    dbId: "logId",
    idField: "id",
    extract: (i) => ({
      actor: String(i.actor || ""),
      action: String(i.action || ""),
      severity: String(i.severity || "info"),
      ip: String(i.ip || ""),
    }),
  },
  cms_admin_users: {
    Model: StaffMember,
    dbId: "staffId",
    idField: "id",
    extract: (i) => ({
      name: String(i.name || ""),
      email: String(i.email || "").toLowerCase(),
      role: String(i.role || ""),
    }),
  },
};

/** The id field of each collection-backed key (sent to the client as `meta`). */
const COLLECTION_META = Object.fromEntries(
  Object.entries(COLLECTIONS).map(([key, c]) => [key, c.idField])
);

/** Resolves a key to its collection definition (incl. dynamic form-response keys). */
function resolveCollection(key) {
  if (COLLECTIONS[key]) return { ...COLLECTIONS[key], scope: {}, ordered: true };

  if (typeof key === "string" && key.startsWith(FORM_PREFIX) && SAFE_KEY_RE.test(key)) {
    const rest = key.slice(FORM_PREFIX.length);
    const cut = rest.lastIndexOf("_");
    const siteClientId = cut > 0 ? rest.slice(0, cut) : rest || "default";
    const blockId = cut > 0 ? rest.slice(cut + 1) : "";
    return {
      Model: FormResponse,
      dbId: "submissionId",
      idField: "id",
      ordered: false,
      scope: { storageKey: key, siteClientId, blockId },
      extract: (i) => ({
        answers: Array.isArray(i.answers) ? i.answers : [],
        submittedAt: i.submittedAt && !Number.isNaN(new Date(i.submittedAt).getTime()) ? new Date(i.submittedAt) : new Date(),
      }),
    };
  }
  return null;
}

async function applyCollection(owner, key, { upserts = [], order = [], deletes = [] }) {
  const c = resolveCollection(key);
  if (!c) throw new Error(`Unknown collection key: ${key}`);

  const baseFilter = { owner, ...(c.scope.storageKey ? { storageKey: c.scope.storageKey } : {}) };
  const seqBase = Date.now();
  const seqById = new Map(order.map((id, i) => [String(id), seqBase - i]));
  const ops = [];

  for (const item of upserts) {
    if (!item || typeof item !== "object") continue;
    const id = item[c.idField];
    if (id === undefined || id === null || id === "") continue;
    const sid = String(id);
    const set = { ...c.extract(item), ...c.scope, data: item };
    if (c.ordered && seqById.has(sid)) set.seq = seqById.get(sid);
    ops.push({
      updateOne: { filter: { ...baseFilter, [c.dbId]: sid }, update: { $set: set }, upsert: true },
    });
  }

  if (c.ordered) {
    const upserted = new Set(upserts.map((i) => String(i && i[c.idField])));
    for (const [sid, seq] of seqById) {
      if (upserted.has(sid)) continue;
      ops.push({ updateOne: { filter: { ...baseFilter, [c.dbId]: sid }, update: { $set: { seq } } } });
    }
  }

  if (ops.length) await c.Model.bulkWrite(ops, { ordered: false });
  if (deletes.length) {
    await c.Model.deleteMany({ ...baseFilter, [c.dbId]: { $in: deletes.map(String) } });
  }
}

async function clearCollection(owner, key) {
  const c = resolveCollection(key);
  if (!c) return;
  await c.Model.deleteMany({ owner, ...(c.scope.storageKey ? { storageKey: c.scope.storageKey } : {}) });
}

// --- Sites ----------------------------------------------------------------------

const asClientId = (id) => String(id);
const fromClientId = (cid) => (/^\d{1,15}$/.test(cid) ? Number(cid) : cid);

function siteToDoc(obj) {
  const {
    id, // eslint-disable-line no-unused-vars
    title,
    pageTitle,
    thumb,
    templateId,
    heroColor,
    heroImage,
    heroVideo,
    siteBgColor,
    blocks,
    ...rest
  } = obj;
  return {
    title: String(title || "Untitled site"),
    pageTitle: pageTitle === undefined || pageTitle === null ? "" : String(pageTitle),
    thumb: String(thumb || "blank"),
    templateId: templateId ? String(templateId) : null,
    heroColor: String(heroColor || "#2f3b40"),
    heroImage: heroImage || null,
    heroVideo: heroVideo || null,
    siteBgColor: String(siteBgColor || "#ffffff"),
    blocks: blocks === undefined ? [] : blocks,
    extra: rest,
  };
}

function docToSite(doc) {
  return {
    id: fromClientId(doc.clientId),
    title: doc.title,
    thumb: doc.thumb,
    pageTitle: doc.pageTitle,
    heroColor: doc.heroColor,
    heroImage: doc.heroImage || null,
    ...(doc.heroVideo ? { heroVideo: doc.heroVideo } : {}),
    blocks: doc.blocks || [],
    siteBgColor: doc.siteBgColor,
    ...(doc.templateId ? { templateId: doc.templateId } : {}),
    ...(doc.extra || {}),
  };
}

/**
 * payload: { recent?: {upserts, order}, trash?: {upserts, order}, deletes?: [ids] }
 * `deletes` is computed by the client (sites that vanished from trash entirely)
 * so a stale/cleared list can never wipe sites by accident.
 */
async function applySites(owner, { recent, trash, deletes = [] }) {
  const now = Date.now();
  const ops = [];

  if (recent) {
    for (const obj of recent.upserts || []) {
      if (!obj || obj.id === undefined || obj.id === null) continue;
      ops.push({
        updateOne: {
          filter: { owner, clientId: asClientId(obj.id) },
          update: {
            $set: { ...siteToDoc(obj), isTrashed: false, trashedAt: null },
            $setOnInsert: { lastOpenedAt: new Date(now) },
          },
          upsert: true,
        },
      });
    }
    (recent.order || []).forEach((id, i) => {
      ops.push({
        updateOne: {
          filter: { owner, clientId: asClientId(id), isTrashed: false },
          update: { $set: { lastOpenedAt: new Date(now - i * 1000) } },
        },
      });
    });
  }

  if (trash) {
    for (const obj of trash.upserts || []) {
      if (!obj || obj.id === undefined || obj.id === null) continue;
      ops.push({
        updateOne: {
          filter: { owner, clientId: asClientId(obj.id) },
          update: { $set: { ...siteToDoc(obj), isTrashed: true, trashedAt: new Date(now) } },
          upsert: true,
        },
      });
    }
  }

  // keep a copy of the previous state of sites that are about to be overwritten (rate limited)
  if (recent && (recent.upserts || []).length) {
    await autoVersionBeforeOverwrite(owner, recent.upserts.filter((o) => o && o.id !== undefined).map((o) => o.id));
  }

  if (ops.length) await Site.bulkWrite(ops, { ordered: true });

  if (deletes.length) {
    const ids = deletes.map(asClientId);
    // Only ever hard-delete sites that are actually in the trash.
    const doomed = await Site.find({ owner, clientId: { $in: ids }, isTrashed: true }).select("clientId").lean();
    const doomedIds = doomed.map((d) => d.clientId);
    if (doomedIds.length) {
      await Site.deleteMany({ owner, clientId: { $in: doomedIds }, isTrashed: true });
      await deleteSiteDependents(owner, doomed);
    }
  }
}

// --- Per-site settings + generic key/value ----------------------------------

const FAV_SITES_KEY = "sites_clone_favorite_sites";
const FAV_TEMPLATES_KEY = "sites_clone_favorite_templates";

async function setFavorites(owner, key, str) {
  let arr;
  try {
    arr = JSON.parse(str);
  } catch (e) {
    throw new Error(`${key} is not valid JSON`);
  }
  if (!Array.isArray(arr)) throw new Error(`${key} must be an array`);
  const ids = [...new Set(arr.map((x) => String(x)))].slice(0, 500);
  const field = key === FAV_SITES_KEY ? "favoriteSiteIds" : "favoriteTemplateIds";
  await UserPreference.updateOne({ user: owner }, { $set: { [field]: ids } }, { upsert: true });
}

async function setItem(owner, key, value) {
  if (!isAllowedKey(key)) throw new Error(`Key not allowed: ${key}`);
  const str = typeof value === "string" ? value : JSON.stringify(value);
  if (Buffer.byteLength(str, "utf8") > MAX_VALUE_BYTES) throw new Error(`Value too large for ${key}`);

  if (key === FAV_SITES_KEY || key === FAV_TEMPLATES_KEY) return setFavorites(owner, key, str);

  const m = key.match(SITE_SETTING_RE);
  if (m) {
    const [, settingKey, siteClientId] = m;
    await editorStore.setSettingBySuffix(owner, siteClientId, settingKey, str);
    if (settingKey === "custom_domain") await mirrorCustomDomain(owner, siteClientId, str);
    return;
  }

  await UserData.updateOne({ owner, key }, { $set: { value: str } }, { upsert: true });
}

async function removeItem(owner, key) {
  if (!isAllowedKey(key)) return;
  if (key === FAV_SITES_KEY || key === FAV_TEMPLATES_KEY) return setFavorites(owner, key, "[]");
  const m = key.match(SITE_SETTING_RE);
  if (m) {
    const [, settingKey, siteClientId] = m;
    await editorStore.removeSettingBySuffix(owner, siteClientId, settingKey);
    if (settingKey === "custom_domain") await mirrorCustomDomain(owner, siteClientId, "");
    return;
  }
  await UserData.deleteOne({ owner, key });
}

/** Keep Site.customDomain (used by the public by-domain lookup) in step. */
async function mirrorCustomDomain(owner, siteClientId, raw) {
  const cleaned = String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/+$/, "");
  try {
    if (cleaned) await Site.updateOne({ owner, clientId: siteClientId }, { $set: { customDomain: cleaned } });
    else await Site.updateOne({ owner, clientId: siteClientId }, { $unset: { customDomain: 1 } });
  } catch (err) {
    if (err.code !== 11000) throw err; // domain already used by another site: keep the setting only
  }
}

// --- Public API of the service ------------------------------------------------

/** Builds the complete localStorage image for one user. */
async function buildBootstrap(owner) {
  const items = {};

  const [sites, settings, kv, themes, pages, prefs] = await Promise.all([
    Site.find({ owner }).sort({ lastOpenedAt: -1 }).lean(),
    SiteSetting.find({ owner }).lean(),
    UserData.find({ owner }).lean(),
    SiteTheme.find({ owner }).lean(),
    Page.find({ owner }).sort({ position: 1, createdAt: 1 }).lean(),
    UserPreference.findOne({ user: owner }).lean(),
  ]);

  const recent = sites.filter((s) => !s.isTrashed).map(docToSite);
  const trash = sites
    .filter((s) => s.isTrashed)
    .sort((a, b) => new Date(b.trashedAt || 0) - new Date(a.trashedAt || 0))
    .map(docToSite);
  if (recent.length) items[RECENT_KEY] = JSON.stringify(recent);
  if (trash.length) items[TRASH_KEY] = JSON.stringify(trash);

  // plain / legacy settings first, typed data afterwards so it always wins
  for (const s of settings) items[`sites_clone_${s.key}_${s.siteClientId}`] = s.value;
  for (const t of themes) Object.assign(items, editorStore.themeToItems(t, t.siteClientId));
  const pagesBySite = {};
  for (const pg of pages) (pagesBySite[pg.siteClientId] = pagesBySite[pg.siteClientId] || []).push(editorStore.docToPage(pg));
  for (const [cid, list] of Object.entries(pagesBySite)) items[`sites_clone_pages_${cid}`] = JSON.stringify(list);
  for (const row of kv) items[row.key] = row.value;
  if (prefs) {
    if (prefs.favoriteSiteIds && prefs.favoriteSiteIds.length) items[FAV_SITES_KEY] = JSON.stringify(prefs.favoriteSiteIds.map(fromClientId));
    if (prefs.favoriteTemplateIds && prefs.favoriteTemplateIds.length) items[FAV_TEMPLATES_KEY] = JSON.stringify(prefs.favoriteTemplateIds);
  }

  // Fixed collections
  await Promise.all(
    Object.entries(COLLECTIONS).map(async ([key, c]) => {
      const rows = await c.Model.find({ owner }).sort({ seq: -1, createdAt: -1 }).lean();
      if (rows.length) items[key] = JSON.stringify(rows.map((r) => r.data));
    })
  );

  // Form responses (one localStorage key per form block)
  const responses = await FormResponse.find({ owner }).sort({ submittedAt: -1 }).lean();
  const byKey = {};
  for (const r of responses) (byKey[r.storageKey] = byKey[r.storageKey] || []).push(r.data);
  for (const [k, list] of Object.entries(byKey)) items[k] = JSON.stringify(list);

  return {
    items,
    meta: { collections: COLLECTION_META, formResponsesPrefix: FORM_PREFIX, recentKey: RECENT_KEY, trashKey: TRASH_KEY },
  };
}

/**
 * Applies a batch of changes. Each change is processed independently so one
 * bad change never blocks the rest. Returns per-change errors.
 */
async function applyChanges(owner, changes) {
  const errors = [];
  let applied = 0;

  for (let index = 0; index < changes.length; index++) {
    const ch = changes[index];
    try {
      switch (ch && ch.op) {
        case "set":
          if (ch.key === RECENT_KEY || ch.key === TRASH_KEY) break; // handled via "sites"
          await setItem(owner, ch.key, ch.value);
          break;
        case "remove":
          // Removing the site lists is never a delete signal (the UI clears them on crashes).
          if (ch.key === RECENT_KEY || ch.key === TRASH_KEY) break;
          if (resolveCollection(ch.key)) await clearCollection(owner, ch.key);
          else await removeItem(owner, ch.key);
          break;
        case "sites":
          await applySites(owner, ch);
          break;
        case "collection":
          await applyCollection(owner, ch.key, ch);
          break;
        default:
          throw new Error(`Unknown op: ${ch && ch.op}`);
      }
      applied++;
    } catch (err) {
      errors.push({ index, key: ch && ch.key, message: err.message });
    }
  }
  return { applied, errors };
}

module.exports = {
  buildBootstrap,
  applyChanges,
  docToSite,
  fromClientId,
  isAllowedKey,
  SITE_SETTING_SUFFIXES,
  COLLECTION_META,
  FORM_PREFIX,
};
