// Centralized Multi-Website CMS Tracker Data Service
// MongoDB-backed via /api/cms/*, /api/inventory, and /api/enquiries
import { apiGet, apiPost, getStoredAccessToken } from "./apiClient.js";

const CMS_WEBSITES_KEY = "marqwon_cms_websites_registry";
const CMS_ORDERS_KEY = "marqwon_cms_orders_registry";
const CMS_ENQUIRIES_KEY = "marqwon_cms_enquiries_registry";
const CMS_AUDIT_LOGS_KEY = "marqwon_cms_audit_logs_registry";
const CMS_NOTIFICATIONS_KEY = "marqwon_cms_notifications_registry";
const CMS_PRODUCTS_KEY = "marqwon_cms_products_registry";

import {
  CANONICAL_CMS_CUSTOMERS,
  CANONICAL_CMS_ORDERS,
  CANONICAL_CMS_PAYMENTS,
} from "@shared/utils/customerPortalData.js";

// Canonical seed customers matching user's real project & customer portal
export const INITIAL_CMS_CUSTOMERS = CANONICAL_CMS_CUSTOMERS;
export const INITIAL_CMS_PAYMENTS = CANONICAL_CMS_PAYMENTS;

// Initial websites, orders, enquiries & logs are strictly live from MongoDB (no dummy data)
export const INITIAL_CMS_WEBSITES = [];
export const INITIAL_CMS_ORDERS = CANONICAL_CMS_ORDERS;
export const INITIAL_CMS_ENQUIRIES = [];
export const INITIAL_CMS_AUDIT_LOGS = [];

// ─────────────────────────────────────────────────────────────
// Client-side Local Storage & Backend API Bridge
// ─────────────────────────────────────────────────────────────

export function enforceOneWebsitePerUser(websites) {
  if (!Array.isArray(websites)) return [];
  const usedOwners = new Set();
  return websites.map((site) => {
    const ownerId = site?.assignedCustomerId;
    if (!ownerId) return site;
    if (usedOwners.has(ownerId)) {
      return {
        ...site,
        assignedCustomerId: null,
        assignedCustomerName: "Unassigned",
      };
    }
    usedOwners.add(ownerId);
    return site;
  });
}

let memoryWebsites = [];
let memoryOrders = [];
let memoryEnquiries = [];
let memoryAuditLogs = [];
let hasHydratedTracker = false;

export async function hydrateCMSTrackerFromServer() {
  if (typeof window === "undefined" || !getStoredAccessToken()) return;
  try {
    const [wRes, oRes, eRes, lRes] = await Promise.allSettled([
      apiGet("/api/cms/websites"),
      apiGet("/api/cms/orders"),
      apiGet("/api/cms/enquiries"),
      apiGet("/api/cms/audit-logs"),
    ]);
    if (wRes.status === "fulfilled" && Array.isArray(wRes.value?.websites)) {
      memoryWebsites = enforceOneWebsitePerUser(
        wRes.value.websites.map((w) => ({ ...w, id: w.externalId || w._id }))
      );
    }
    if (oRes.status === "fulfilled" && Array.isArray(oRes.value?.orders)) {
      memoryOrders = oRes.value.orders;
    }
    if (eRes.status === "fulfilled" && Array.isArray(eRes.value?.enquiries)) {
      memoryEnquiries = eRes.value.enquiries;
    }
    if (lRes.status === "fulfilled" && Array.isArray(lRes.value?.logs)) {
      memoryAuditLogs = lRes.value.logs;
    }
  } catch {}
}

function ensureTrackerHydrated() {
  if (typeof window !== "undefined" && !hasHydratedTracker && getStoredAccessToken()) {
    hasHydratedTracker = true;
    hydrateCMSTrackerFromServer();
  }
}

export function getStoredWebsites() {
  ensureTrackerHydrated();
  return enforceOneWebsitePerUser(memoryWebsites);
}

export function saveStoredWebsites(list) {
  memoryWebsites = Array.isArray(list) ? list : [];
}

export function getStoredOrders() {
  ensureTrackerHydrated();
  return memoryOrders;
}

export function saveStoredOrders(list) {
  memoryOrders = Array.isArray(list) ? list : [];
}

export function getStoredEnquiries() {
  ensureTrackerHydrated();
  return memoryEnquiries;
}

export function saveStoredEnquiries(list) {
  memoryEnquiries = Array.isArray(list) ? list : [];
}

export function getStoredAuditLogs() {
  ensureTrackerHydrated();
  return memoryAuditLogs;
}

export function addAuditLogEntry(action, target, actor, status, details) {
  const entry = {
    id: "log_" + Date.now(),
    action,
    target,
    actor: actor || "Super Admin",
    status: status || "info",
    timestamp: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }),
    details: details || "",
  };
  memoryAuditLogs = [entry, ...memoryAuditLogs.slice(0, 49)];
  if (typeof window !== "undefined" && getStoredAccessToken()) {
    apiPost("/api/cms/audit-logs", {
      action,
      category: "system",
      actorName: actor || "Super Admin",
      targetName: target || "",
      details: { text: details || "", status: status || "info" },
    }).catch(() => {});
  }
  return entry;
}

/**
 * Filter websites based on user role and customer assignment.
 * SECURITY & PLAN RULE: Non-super-admin users only get 1 website!
 */
export function filterWebsitesByRole(websites, user) {
  if (!user || user.role === "super_admin") {
    return websites;
  }
  return websites.filter((site) => site.assignedCustomerId === user.id).slice(0, 1);
}

// ─────────────────────────────────────────────────────────────
// Products & Stock Management Registry
// Associated with customer websites & inventory levels
// ─────────────────────────────────────────────────────────────

export const INITIAL_CMS_PRODUCTS = [];

import {
  CANONICAL_CMS_PRODUCTS,
  getStoredProducts as getUnifiedProducts,
  saveStoredProducts as saveUnifiedProducts,
  updateProductStock as updateUnifiedStock,
  addStoredProduct as addUnifiedProduct,
  updateStoredProduct as updateUnifiedProduct,
  deleteStoredProduct as deleteUnifiedProduct,
  deriveProductStatus,
} from "@shared/utils/unifiedStockData.js";

export function getStoredProducts() {
  return getUnifiedProducts();
}

export function saveStoredProducts(list) {
  saveUnifiedProducts(list);
}

export function updateProductStock(productId, newStock) {
  const updated = updateUnifiedStock(productId, newStock);
  const updatedProduct = updated.find((p) => p.id === productId);

  if (updatedProduct) {
    addAuditLogEntry(
      "PRODUCT_STOCK_UPDATED",
      `${updatedProduct.name} (${updatedProduct.sku})`,
      "Inventory Manager",
      updatedProduct.status === "low_stock" || updatedProduct.status === "out_of_stock" ? "warning" : "success",
      `Stock adjusted to ${updatedProduct.stock} units (Status: ${updatedProduct.status}).`
    );
  }

  return updated;
}

export function addProduct(productInput) {
  const updated = addUnifiedProduct(productInput);
  const created = updated[0];
  if (created) {
    addAuditLogEntry(
      "PRODUCT_ADDED",
      `${created.name} (${created.sku})`,
      "Inventory Manager",
      "success",
      `Added to ${created.websiteName} at ₹${Number(created.price).toLocaleString("en-IN")} (${created.stock} units).`
    );
  }
  return updated;
}

export function updateProduct(productId, updates) {
  const updated = updateUnifiedProduct(productId, updates);
  const prod = updated.find((p) => p.id === productId);
  if (prod) {
    addAuditLogEntry(
      "PRODUCT_UPDATED",
      `${prod.name} (${prod.sku})`,
      "Inventory Manager",
      "success",
      `Updated product details and promotional visibility for ${prod.name}.`
    );
  }
  return updated;
}

export function deleteProduct(productId) {
  const before = getUnifiedProducts().find((p) => p.id === productId);
  const updated = deleteUnifiedProduct(productId);
  if (before) {
    addAuditLogEntry(
      "PRODUCT_DELETED",
      `${before.name} (${before.sku})`,
      "Inventory Manager",
      "warning",
      `Removed product from ${before.websiteName} inventory.`
    );
  }
  return updated;
}

/**
 * Filter products based on user role and customer assignment.
 * SECURITY: If customer, strictly return ONLY their assigned websites' products!
 */
export function filterProductsByRole(products, user) {
  if (!user || user.role === "super_admin") {
    return products;
  }
  const assignedIds = new Set((user.assignedWebsiteIds || []).slice(0, 1));
  return products.filter((p) => assignedIds.has(p.websiteId));
}
