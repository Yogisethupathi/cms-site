// Unified Cart Store for website ordering and CMS templates
// Persists permanently in MongoDB via /api/carts/:siteId with multi-component live sync

import { apiGet, apiPut, apiDelete, apiPost } from "@shared/utils/apiClient.js";

const CART_EVENT = "sites_clone_cart_updated";
const memoryCarts = new Map();
const hydratedSites = new Set();
let cartChannel = null;

if (typeof window !== "undefined" && "BroadcastChannel" in window) {
  try {
    cartChannel = new BroadcastChannel("sites_clone_cart_channel");
    cartChannel.addEventListener("message", (e) => {
      if (e.data?.type === "CART_UPDATED" && e.data.siteId) {
        const norm = normalizeSiteId(e.data.siteId);
        memoryCarts.set(norm, e.data.items || []);
        window.dispatchEvent(new CustomEvent(CART_EVENT, { detail: { siteId: norm, items: e.data.items || [] } }));
      }
    });
  } catch {}
}

export function normalizeSiteId(siteId) {
  if (!siteId) return "default";
  const s = String(siteId).trim();
  return s.length > 0 ? s : "default";
}

function getBrandAliasKeys(norm) {
  const lower = norm.toLowerCase();
  const keys = [norm];
  if (lower === "saravana-bhavan" || lower.includes("saravana")) keys.push("saravana-bhavan");
  if (lower === "punjab-grill" || lower.includes("punjab") || lower.includes("indian grill")) keys.push("punjab-grill");
  if (lower === "rameshwaram-cafe" || lower.includes("rameshwaram")) keys.push("rameshwaram-cafe");
  if (lower === "daryaganj" || lower.includes("daryaganj")) keys.push("daryaganj");
  if (lower === "princess-jewelery" || lower.includes("princess") || lower.includes("jewel")) keys.push("princess-jewelery");
  return Array.from(new Set(keys));
}

export function getCartKey(siteId) {
  return `sites_clone_cart_${normalizeSiteId(siteId)}`;
}

export async function hydrateCartFromServer(siteId) {
  if (typeof window === "undefined") return [];
  const keys = getBrandAliasKeys(normalizeSiteId(siteId));
  for (const k of keys) {
    try {
      const res = await apiGet(`/api/carts/${encodeURIComponent(k)}`);
      if (res?.success && Array.isArray(res.items) && res.items.length > 0) {
        memoryCarts.set(normalizeSiteId(siteId), res.items);
        window.dispatchEvent(new CustomEvent(CART_EVENT, { detail: { siteId: normalizeSiteId(siteId), items: res.items } }));
        return res.items;
      }
    } catch {}
  }
  return memoryCarts.get(normalizeSiteId(siteId)) || [];
}

export function getCartItems(siteId) {
  const norm = normalizeSiteId(siteId);
  const keys = getBrandAliasKeys(norm);
  if (typeof window !== "undefined" && !hydratedSites.has(norm)) {
    hydratedSites.add(norm);
    hydrateCartFromServer(norm);
  }
  for (const k of keys) {
    const cached = memoryCarts.get(k);
    if (Array.isArray(cached) && cached.length > 0) return cached;
  }
  if (typeof window !== "undefined") {
    for (const k of keys) {
      try {
        const raw = localStorage.getItem(`sites_clone_cart_${k}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            memoryCarts.set(k, parsed);
            return parsed;
          }
        }
      } catch {}
    }
  }
  return [];
}

export function saveCartItems(siteId, items) {
  const norm = normalizeSiteId(siteId);
  const list = Array.isArray(items) ? items : [];
  const keys = getBrandAliasKeys(norm);
  for (const k of keys) {
    memoryCarts.set(k, list);
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(CART_EVENT, { detail: { siteId: norm, items: list } }));
    if (cartChannel) {
      try {
        cartChannel.postMessage({ type: "CART_UPDATED", siteId: norm, items: list });
      } catch {}
    }
    for (const k of keys) {
      apiPut(`/api/carts/${encodeURIComponent(k)}`, { items: list }).catch((err) => {
        console.warn("[cartStore] Failed saving cart to MongoDB:", err.message);
      });
    }
  }
}

export async function mergeGuestCartAfterLogin(siteId = "default") {
  try {
    const res = await apiPost(`/api/carts/${encodeURIComponent(normalizeSiteId(siteId))}/merge-guest`, {});
    if (res?.success && Array.isArray(res.items)) {
      memoryCarts.set(normalizeSiteId(siteId), res.items);
      window.dispatchEvent(new CustomEvent(CART_EVENT, { detail: { siteId: normalizeSiteId(siteId), items: res.items } }));
      return res.items;
    }
  } catch {}
  return getCartItems(siteId);
}

export function addToCart(siteId, dish) {
  const norm = normalizeSiteId(siteId);
  const current = getCartItems(norm);
  const existingIdx = current.findIndex((item) => item.id === dish.id);
  let updated;
  if (existingIdx >= 0) {
    updated = current.map((item, idx) =>
      idx === existingIdx ? { ...item, qty: (item.qty || 1) + 1 } : item
    );
  } else {
    updated = [
      ...current,
      {
        id: dish.id,
        name: dish.name,
        tamilName: dish.tamilName || "",
        price: parseFloat(String(dish.price || "0").replace(/[^0-9.]/g, "")) || Number(dish.numericPrice) || 100,
        priceUsd: dish.priceUsd || "",
        numericPrice: parseFloat(String(dish.price || "0").replace(/[^0-9.]/g, "")) || 100,
        image: dish.image,
        qty: 1,
        tags: dish.tags || [],
      },
    ];
  }
  saveCartItems(norm, updated);
  return updated;
}

export function updateCartQty(siteId, dishId, delta) {
  const norm = normalizeSiteId(siteId);
  const current = getCartItems(norm);
  const updated = current
    .map((item) => {
      if (item.id === dishId) {
        const nextQty = (item.qty || 1) + delta;
        return nextQty > 0 ? { ...item, qty: nextQty } : null;
      }
      return item;
    })
    .filter(Boolean);
  saveCartItems(norm, updated);
  return updated;
}

export function removeFromCart(siteId, dishId) {
  const norm = normalizeSiteId(siteId);
  const current = getCartItems(norm);
  const updated = current.filter((item) => item.id !== dishId);
  saveCartItems(norm, updated);
  return updated;
}

export function clearCart(siteId) {
  const norm = normalizeSiteId(siteId);
  const keys = getBrandAliasKeys(norm);
  for (const k of keys) {
    memoryCarts.set(k, []);
    if (typeof window !== "undefined") {
      apiDelete(`/api/carts/${encodeURIComponent(k)}`).catch(() => {});
    }
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(CART_EVENT, { detail: { siteId: norm, items: [] } }));
  }
  return [];
}

export function subscribeCart(siteId, callback) {
  if (typeof window === "undefined") return () => {};
  const targetSiteId = siteId ? normalizeSiteId(siteId).toLowerCase() : null;
  hydrateCartFromServer(siteId || "default").then((items) => {
    if (items && items.length > 0) callback(items);
  });
  const handler = (e) => {
    const eventSiteId = e.detail?.siteId ? normalizeSiteId(e.detail.siteId).toLowerCase() : null;
    const matches =
      !targetSiteId ||
      !eventSiteId ||
      targetSiteId === eventSiteId ||
      (targetSiteId.includes("saravana") && eventSiteId.includes("saravana")) ||
      (targetSiteId.includes("punjab") && eventSiteId.includes("punjab")) ||
      (targetSiteId.includes("daryaganj") && eventSiteId.includes("daryaganj")) ||
      ((targetSiteId.includes("princess") || targetSiteId.includes("jewel")) && (eventSiteId.includes("princess") || eventSiteId.includes("jewel")));
    if (matches) {
      callback(e.detail?.items ? e.detail.items : getCartItems(siteId));
    }
  };
  window.addEventListener(CART_EVENT, handler);
  return () => {
    window.removeEventListener(CART_EVENT, handler);
  };
}
