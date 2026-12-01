// ─────────────────────────────────────────────────────────────
// Unified Multi-Store Product & Stock Telemetry Service
// Single source of truth for both Admin Panel (5174) & Super Admin (5175)
// ─────────────────────────────────────────────────────────────

import { apiGet, apiPost, apiPatch, apiDelete, getStoredAccessToken } from "./apiClient.js";

export const CMS_PRODUCTS_KEY = "marqwon_cms_products_registry";
export const CMS_PRODUCTS_EVENT = "marqwon_cms_products_updated";

// Canonical products registry — empty by default; populated strictly from live MongoDB /api/inventory
export const CANONICAL_CMS_PRODUCTS = [];

/**
 * Standardize and derive product status accurately based on stock vs minStock
 */
export function deriveProductStatus(stock, minStock) {
  const qty = Number(stock) || 0;
  const min = Number(minStock) || 0;
  if (qty <= 0) return "out_of_stock";
  if (qty <= min) return "low_stock";
  return "in_stock";
}

// Reactive in-memory inventory store backed by MongoDB (/api/inventory)
let memoryProductsCache = [];
let hasHydratedInventory = false;
let inventoryChannel = null;

if (typeof window !== "undefined" && "BroadcastChannel" in window) {
  try {
    inventoryChannel = new BroadcastChannel("marqwon_inventory_channel");
    inventoryChannel.addEventListener("message", (e) => {
      if (e.data?.type === "INVENTORY_UPDATED" && Array.isArray(e.data.products)) {
        memoryProductsCache = e.data.products;
        window.dispatchEvent(new CustomEvent(CMS_PRODUCTS_EVENT, { detail: memoryProductsCache }));
      }
    });
  } catch {}
}

function broadcastProducts(normalized, postChannel = true) {
  memoryProductsCache = normalized;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(CMS_PRODUCTS_EVENT, { detail: normalized }));
    if (postChannel && inventoryChannel) {
      try {
        inventoryChannel.postMessage({ type: "INVENTORY_UPDATED", products: normalized });
      } catch {}
    }
  }
}

export async function hydrateProductsFromAPI() {
  if (typeof window === "undefined" || !getStoredAccessToken()) {
    return memoryProductsCache;
  }
  try {
    const res = await apiGet("/api/inventory");
    if (res?.success && Array.isArray(res.products)) {
      hasHydratedInventory = true;
      const normalized = res.products.map((p) => ({ ...p, status: deriveProductStatus(p.stock, p.minStock) }));
      broadcastProducts(normalized, false);
      return normalized;
    }
  } catch (err) {
    console.warn("[unifiedStockData] Failed hydrating inventory from MongoDB:", err.message);
  }
  return memoryProductsCache;
}

/**
 * Synchronous reader of in-memory inventory state (kicks off MongoDB hydration on first call).
 */
export function getStoredProducts() {
  if (typeof window !== "undefined" && !hasHydratedInventory && getStoredAccessToken()) {
    hasHydratedInventory = true;
    hydrateProductsFromAPI();
  }
  return memoryProductsCache.map((p) => ({
    ...p,
    status: deriveProductStatus(p.stock, p.minStock),
  }));
}

export function saveStoredProducts(list) {
  const normalized = (Array.isArray(list) ? list : []).map((p) => ({
    ...p,
    status: deriveProductStatus(p.stock, p.minStock),
  }));
  broadcastProducts(normalized, true);
}

/**
 * Update a specific product's inventory stock quantity and persist in MongoDB.
 */
export function updateProductStock(productId, newStock) {
  const products = getStoredProducts();
  const quantity = Math.max(0, parseInt(newStock, 10) || 0);

  const updated = products.map((prod) => {
    if (prod.id === productId) {
      return {
        ...prod,
        stock: quantity,
        status: deriveProductStatus(quantity, prod.minStock),
        lastRestocked: "Just now",
      };
    }
    return prod;
  });

  saveStoredProducts(updated);
  if (typeof window !== "undefined" && getStoredAccessToken()) {
    apiPatch(`/api/inventory/${encodeURIComponent(productId)}/stock`, { stock: quantity }).catch((err) => {
      console.warn("[unifiedStockData] Stock update failed:", err.message);
    });
  }
  return updated;
}

/**
 * Add a new product to the unified catalog and persist in MongoDB.
 */
export function addStoredProduct(productInput = {}) {
  const products = getStoredProducts();
  const stock = Math.max(0, parseInt(productInput.stock, 10) || 0);
  const minStock = Math.max(1, parseInt(productInput.minStock, 10) || 5);
  const price = Math.max(0, Number(productInput.price) || 0);
  const mrpPrice = productInput.mrpPrice ? Math.max(0, Number(productInput.mrpPrice) || 0) : null;
  const websiteId = productInput.websiteId || "global";
  const websiteName = productInput.websiteName || "Online Store";
  const cleanName = String(productInput.name || "New Product").trim();
  const autoSku =
    String(productInput.sku || "").trim().toUpperCase() ||
    `SKU-${Date.now().toString().slice(-5)}`;

  const newProduct = {
    id: productInput.id || `prod_custom_${Date.now()}`,
    sku: autoSku,
    name: cleanName,
    category: String(productInput.category || "General").trim(),
    subcategory: String(productInput.subcategory || "").trim(),
    brand: String(productInput.brand || "").trim(),
    websiteId,
    websiteName,
    price,
    mrpPrice,
    currency: productInput.currency || "INR",
    stock,
    minStock,
    status: deriveProductStatus(stock, minStock),
    image:
      String(productInput.image || "").trim() ||
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=300&q=80",
    description: String(productInput.description || "").trim(),
    visibility: productInput.visibility || "Active",
    isCustom: true,
    lastRestocked: "Just now",
    promotions: productInput.promotions || {
      dealOfTheDay: false,
      whatsHot: false,
      latestLaunches: false,
      regularProduct: true,
    },
    dealDetails: productInput.dealDetails || {
      discountPercentage: 0,
      dealPrice: price,
      startDate: null,
      expiryDate: null,
      dealBadge: "",
    },
    promotionalBadge: String(productInput.promotionalBadge || "").trim(),
    displayPriority: Number(productInput.displayPriority) || 0,
  };

  const updated = [newProduct, ...products];
  saveStoredProducts(updated);
  if (typeof window !== "undefined" && getStoredAccessToken()) {
    apiPost("/api/inventory", newProduct).catch((err) => {
      console.warn("[unifiedStockData] Failed saving product to MongoDB:", err.message);
    });
  }
  return updated;
}

/**
 * Update an existing product in the unified catalog & MongoDB.
 */
export function updateStoredProduct(productId, updates = {}) {
  const products = getStoredProducts();
  const existing = products.find((p) => p.id === productId);
  if (!existing) return products;

  const stock = updates.stock !== undefined ? Math.max(0, parseInt(updates.stock, 10) || 0) : existing.stock;
  const minStock = updates.minStock !== undefined ? Math.max(1, parseInt(updates.minStock, 10) || 5) : existing.minStock;
  const price = updates.price !== undefined ? Math.max(0, Number(updates.price) || 0) : existing.price;

  const updatedProduct = {
    ...existing,
    ...updates,
    id: productId,
    stock,
    minStock,
    price,
    status: deriveProductStatus(stock, minStock),
    promotions: updates.promotions ? { ...existing.promotions, ...updates.promotions } : existing.promotions,
    dealDetails: updates.dealDetails ? { ...existing.dealDetails, ...updates.dealDetails } : existing.dealDetails,
    promotionalBadge: updates.promotionalBadge !== undefined ? updates.promotionalBadge : existing.promotionalBadge,
    displayPriority: updates.displayPriority !== undefined ? Number(updates.displayPriority) || 0 : existing.displayPriority,
  };

  const updated = products.map((p) => (p.id === productId ? updatedProduct : p));
  saveStoredProducts(updated);
  if (typeof window !== "undefined" && getStoredAccessToken()) {
    apiPut(`/api/inventory/${encodeURIComponent(productId)}`, updatedProduct).catch((err) => {
      console.warn("[unifiedStockData] Failed updating product in MongoDB:", err.message);
    });
  }
  return updated;
}

/**
 * Remove a product from the unified catalog & MongoDB.
 */
export function deleteStoredProduct(productId) {
  const products = getStoredProducts();
  const updated = products.filter((p) => p.id !== productId);
  saveStoredProducts(updated);
  if (typeof window !== "undefined" && getStoredAccessToken()) {
    apiDelete(`/api/inventory/${encodeURIComponent(productId)}`).catch((err) => {
      console.warn("[unifiedStockData] Failed deleting product from MongoDB:", err.message);
    });
  }
  return updated;
}

export function subscribeProductStock(callback) {
  if (typeof window === "undefined") return () => {};
  hydrateProductsFromAPI().then((list) => {
    if (list) callback(list);
  });
  const handleCustom = (e) => {
    callback(e.detail || getStoredProducts());
  };
  window.addEventListener(CMS_PRODUCTS_EVENT, handleCustom);
  return () => {
    window.removeEventListener(CMS_PRODUCTS_EVENT, handleCustom);
  };
}

/**
 * Centralized, unified metrics calculation for products & stocks
 */
export function calculateUnifiedStockMetrics(productsList) {
  const products = Array.isArray(productsList)
    ? productsList
    : getStoredProducts();

  const totalProducts = products.length;

  const inStockList = products.filter((p) => p.status === "in_stock");
  const lowStockList = products.filter((p) => p.status === "low_stock");
  const outOfStockList = products.filter((p) => p.status === "out_of_stock");

  const inStockCount = inStockList.length;
  const lowStockCount = lowStockList.length;
  const outOfStockCount = outOfStockList.length;

  const inStockUnits = inStockList.reduce((acc, p) => acc + (Number(p.stock) || 0), 0);
  const lowStockUnits = lowStockList.reduce((acc, p) => acc + (Number(p.stock) || 0), 0);
  const outOfStockUnits = 0;

  const totalUnits = inStockUnits + lowStockUnits;
  const totalValuation = products.reduce(
    (acc, p) => acc + (Number(p.stock) || 0) * (Number(p.price) || 0),
    0
  );

  const healthRatio = totalProducts > 0
    ? Math.round((inStockCount / totalProducts) * 100)
    : 100;

  const attentionRequired = lowStockCount + outOfStockCount;

  return {
    totalProducts,
    totalUnits,
    totalValuation,
    inStockCount,
    lowStockCount,
    outOfStockCount,
    inStockUnits,
    lowStockUnits,
    outOfStockUnits,
    healthRatio,
    attentionRequired,
    inStockList,
    lowStockList,
    outOfStockList,
  };
}
