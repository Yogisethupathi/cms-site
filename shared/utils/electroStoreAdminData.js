// Electronics Store Admin Data Store & MongoDB Persistence Service
// Syncs customers, orders, device warranties, activity logs with /api/electro/*
import { apiGet, apiPost, apiPatch, apiDelete, getStoredAccessToken } from "./apiClient.js";

const EVENT_NAME = "electro_store_data_updated";

// Storefront Customers — populated strictly from live MongoDB /api/electro/* API
const INITIAL_CUSTOMERS = [];

// Initial orders: strictly real orders placed by shoppers
const INITIAL_ORDERS = [];

// Initial activity logs: empty, populated on live actions
const INITIAL_ACTIVITY = [];

// Helper: Broadcast changes
function notifyChanges() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  }
}

// ----------------- Public API -----------------

let memoryElectroCustomers = [...INITIAL_CUSTOMERS];
let memoryElectroOrders = [...INITIAL_ORDERS];
let memoryElectroActivity = [...INITIAL_ACTIVITY];
let hasHydratedElectro = false;

export async function hydrateElectroStoreFromServer() {
  if (typeof window === "undefined" || !getStoredAccessToken()) return;
  try {
    const [cRes, oRes, aRes] = await Promise.allSettled([
      apiGet("/api/electro/customers"),
      apiGet("/api/electro/orders"),
      apiGet("/api/electro/activity"),
    ]);
    if (cRes.status === "fulfilled" && Array.isArray(cRes.value?.customers)) {
      memoryElectroCustomers = cRes.value.customers;
    }
    if (oRes.status === "fulfilled" && Array.isArray(oRes.value?.orders)) {
      memoryElectroOrders = oRes.value.orders;
    }
    if (aRes.status === "fulfilled" && Array.isArray(aRes.value?.activity)) {
      memoryElectroActivity = aRes.value.activity;
    }
    notifyChanges();
  } catch {}
}

function ensureElectroHydrated() {
  if (typeof window !== "undefined" && !hasHydratedElectro && getStoredAccessToken()) {
    hasHydratedElectro = true;
    hydrateElectroStoreFromServer();
  }
}

export function getElectroCustomers() {
  ensureElectroHydrated();
  return memoryElectroCustomers;
}

export function saveElectroCustomers(customers) {
  memoryElectroCustomers = Array.isArray(customers) ? customers : [];
  notifyChanges();
}

export function getElectroOrders() {
  ensureElectroHydrated();
  return memoryElectroOrders;
}

export function saveElectroOrders(orders) {
  memoryElectroOrders = Array.isArray(orders) ? orders : [];
  notifyChanges();
}

export function getElectroActivity() {
  ensureElectroHydrated();
  return memoryElectroActivity;
}

export function addElectroCustomer(newCustomer) {
  const current = getElectroCustomers();
  const id = newCustomer.id || `CUST-ELX-${Date.now().toString().slice(-4)}`;
  const created = {
    ...newCustomer,
    id,
    joinedDate: newCustomer.joinedDate || new Date().toISOString().slice(0, 10),
    lastActive: "Just now",
    loyaltyPoints: newCustomer.loyaltyPoints || 100,
    status: newCustomer.status || "Active",
    tier: newCustomer.tier || "New Customer",
    notes: newCustomer.notes || [],
    devicesRegistered: newCustomer.devicesRegistered || [],
    recentViews: newCustomer.recentViews || []
  };
  saveElectroCustomers([created, ...current]);
  if (typeof window !== "undefined" && getStoredAccessToken()) {
    apiPost("/api/electro/customers", created).catch(() => {});
  }
  addElectroActivity({
    customerId: created.id,
    customerName: created.name,
    action: "CUSTOMER_ONBOARDED",
    details: `Added new customer ${created.name} (${created.email}) with tier ${created.tier}.`,
    type: "info"
  });
  return created;
}

export function updateElectroCustomer(id, patch) {
  const current = getElectroCustomers();
  const updated = current.map((c) => (c.id === id ? { ...c, ...patch, lastActive: "Just now" } : c));
  saveElectroCustomers(updated);
  if (typeof window !== "undefined" && getStoredAccessToken()) {
    apiPatch(`/api/electro/customers/${encodeURIComponent(id)}`, patch).catch(() => {});
  }
  return updated.find((c) => c.id === id);
}

export function deleteElectroCustomer(id) {
  const current = getElectroCustomers();
  const target = current.find((c) => c.id === id);
  const updated = current.filter((c) => c.id !== id);
  saveElectroCustomers(updated);
  if (typeof window !== "undefined" && getStoredAccessToken()) {
    apiDelete(`/api/electro/customers/${encodeURIComponent(id)}`).catch(() => {});
  }
  if (target) {
    addElectroActivity({
      customerId: id,
      customerName: target.name,
      action: "CUSTOMER_ARCHIVED",
      details: `Customer account ${target.name} (${id}) was archived by admin.`,
      type: "warning"
    });
  }
  return updated;
}

export function addElectroOrder(orderData) {
  const orders = getElectroOrders();
  const orderId = orderData.orderId || `ELX-${Math.floor(10000 + Math.random() * 90000)}`;
  const invoiceNumber = `INV-ELX-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const totalAmount =
    orderData.totalAmount ||
    orderData.items?.reduce((s, it) => s + (Number(it.unitPrice || it.price) || 0) * (it.qty || 1), 0) ||
    0;

  const newOrder = {
    ...orderData,
    totalAmount,
    orderId,
    invoiceNumber,
    date: orderData.date || new Date().toISOString().slice(0, 10),
    time: orderData.time || new Date().toTimeString().slice(0, 5),
    shippingStatus: orderData.shippingStatus || "Processing",
    paymentStatus: orderData.paymentStatus || "Paid",
  };

  saveElectroOrders([newOrder, ...orders]);
  if (typeof window !== "undefined" && getStoredAccessToken()) {
    apiPost("/api/electro/orders", newOrder).catch(() => {});
  }

  if (orderData.customerId || orderData.customerEmail) {
    const customers = getElectroCustomers();
    const existing = customers.find(
      (c) => c.id === orderData.customerId || (c.email && c.email.toLowerCase() === String(orderData.customerEmail).toLowerCase())
    );
    if (existing) {
      const addedPoints = Math.round((newOrder.totalAmount || 0) * 0.01);
      const updatedCustomers = customers.map((c) => {
        if (c.id === existing.id) {
          const totalSpendSoFar = (c.totalSpend || 0) + (newOrder.totalAmount || 0);
          let newTier = c.tier;
          if (totalSpendSoFar > 250000) newTier = "VIP Platinum";
          else if (totalSpendSoFar > 100000) newTier = "Gold Member";
          else if (totalSpendSoFar > 30000) newTier = "Prime Buyer";
          return { ...c, lastActive: "Just now", loyaltyPoints: (c.loyaltyPoints || 0) + addedPoints, tier: newTier };
        }
        return c;
      });
      saveElectroCustomers(updatedCustomers);
    }
  }

  addElectroActivity({
    customerId: newOrder.customerId || "N/A",
    customerName: newOrder.customerName || "Store Visitor",
    action: "ORDER_PLACED",
    details: `Placed order #${newOrder.orderId} containing ${newOrder.items?.length || 1} electronics item(s) total ₹${(newOrder.totalAmount || 0).toLocaleString("en-IN")}.`,
    type: "info"
  });
  return newOrder;
}

export function updateOrderStatus(orderId, nextStatus, trackingInfo = "") {
  const orders = getElectroOrders();
  const target = orders.find((o) => o.orderId === orderId);
  if (!target) return null;

  const updated = orders.map((o) => {
    if (o.orderId === orderId) {
      return {
        ...o,
        shippingStatus: nextStatus,
        ...(nextStatus === "Delivered" ? { deliveredOn: new Date().toISOString().slice(0, 10) } : {}),
        ...(trackingInfo ? { trackingNumber: trackingInfo } : {})
      };
    }
    return o;
  });
  saveElectroOrders(updated);
  if (typeof window !== "undefined" && getStoredAccessToken()) {
    apiPatch(`/api/electro/orders/${encodeURIComponent(orderId)}/status`, { shippingStatus: nextStatus, trackingNumber: trackingInfo }).catch(() => {});
  }

  addElectroActivity({
    customerId: target.customerId,
    customerName: target.customerName,
    action: `STATUS_UPDATED_${nextStatus.toUpperCase()}`,
    details: `Order #${orderId} status shifted to "${nextStatus}". Tracking: ${trackingInfo || target.trackingNumber || "N/A"}`,
    type: nextStatus === "Delivered" ? "success" : "info"
  });

  return updated.find((o) => o.orderId === orderId);
}

export function addCustomerNote(customerId, text, author = "Admin") {
  const customers = getElectroCustomers();
  const updated = customers.map((c) => {
    if (c.id === customerId) {
      const notes = c.notes || [];
      return {
        ...c,
        notes: [...notes, { id: `note_${Date.now()}`, text, date: new Date().toISOString().slice(0, 10), author }]
      };
    }
    return c;
  });
  saveElectroCustomers(updated);
  if (typeof window !== "undefined" && getStoredAccessToken()) {
    apiPost(`/api/electro/customers/${encodeURIComponent(customerId)}/notes`, { text, author }).catch(() => {});
  }
}

export function addElectroActivity(activity) {
  const logs = getElectroActivity();
  const entry = {
    id: `act_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    timestamp: "Just now",
    ...activity
  };
  memoryElectroActivity = [entry, ...logs.slice(0, 49)];
  notifyChanges();
}

export function getCustomerOrders(customerId) {
  return getElectroOrders().filter((o) => o.customerId === customerId);
}

export function getElectroAnalytics() {
  const customers = getElectroCustomers();
  const orders = getElectroOrders();

  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const totalOrders = orders.length;
  const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;
  const deliveredOrders = orders.filter((o) => o.shippingStatus === "Delivered").length;
  const pendingOrders = orders.filter((o) => o.shippingStatus === "Processing" || o.shippingStatus === "In Transit" || o.shippingStatus === "Out for Delivery").length;

  const categoryBreakdown = {};
  orders.forEach((o) => {
    (o.items || []).forEach((item) => {
      const cat = item.category || "Other";
      categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + (item.price * (item.qty || 1));
    });
  });

  const vipCustomersCount = customers.filter((c) => c.tier.includes("VIP") || c.tier.includes("Gold")).length;

  return {
    totalCustomers: customers.length,
    totalOrders,
    totalRevenue,
    avgOrderValue,
    deliveredOrders,
    pendingOrders,
    categoryBreakdown,
    vipCustomersCount
  };
}

export function resetToSampleElectroData() {
  memoryElectroCustomers = [...INITIAL_CUSTOMERS];
  memoryElectroOrders = [...INITIAL_ORDERS];
  memoryElectroActivity = [...INITIAL_ACTIVITY];
  notifyChanges();
  return true;
}

export function subscribeElectroData(callback) {
  if (typeof window === "undefined") return () => {};
  ensureElectroHydrated();
  const handler = () => {
    callback({
      customers: getElectroCustomers(),
      orders: getElectroOrders(),
      activity: getElectroActivity(),
      analytics: getElectroAnalytics()
    });
  };
  window.addEventListener(EVENT_NAME, handler);
  return () => {
    window.removeEventListener(EVENT_NAME, handler);
  };
}
