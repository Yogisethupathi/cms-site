// ─────────────────────────────────────────────────────────────
// Unified Customer Portal & Admin CMS Data Service
// Single source of truth for Customers, Orders, Invoices, Returns & Payments
// Strictly in-memory React state architecture - No MongoDB, LocalStorage, or SessionStorage
// ─────────────────────────────────────────────────────────────

import { CANONICAL_CMS_PRODUCTS } from "./unifiedStockData.js";

// ─────────────────────────────────────────────────────────────
// 1. CANONICAL CUSTOMERS (Preserving existing and extending)
// ─────────────────────────────────────────────────────────────
export const CANONICAL_CMS_CUSTOMERS = [];

// ─────────────────────────────────────────────────────────────
// 2. CANONICAL ORDERS (Preserving existing, extending with invoices & return requests)
// ─────────────────────────────────────────────────────────────
export const CANONICAL_CMS_ORDERS = [];

export const CANONICAL_CMS_PAYMENTS = [];

// Helper to look up products in catalog for wishlist
export function getProductById(productId) {
  return CANONICAL_CMS_PRODUCTS.find((p) => p.id === productId) || null;
}

