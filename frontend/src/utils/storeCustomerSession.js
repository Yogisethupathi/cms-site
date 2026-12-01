// Shared Storefront Customer Session, MongoDB Customer Profile & Delivery Address Sync
// Persists customers, addresses & active delivery locations in MongoDB via /api/customers & /api/auth

import { CANONICAL_CMS_CUSTOMERS } from "@shared/utils/customerPortalData.js";
import { apiGet, apiPost, apiPut, setStoredAccessToken } from "@shared/utils/apiClient.js";

const STORE_SESSION_KEY = "marqwon_store_customer_session";

export const STORE_SESSION_EVENT = "marqwon_store_customer_changed";
export const STORE_ADDRESS_EVENT = "marqwon_store_address_changed";
export const DEMO_CUSTOMER_PASSWORD = "";

// Pure in-memory customer session without localStorage or sessionStorage
let memoryCurrentCustomer = null;
let memoryAddresses = [];
let memoryActiveLocation = null;
let memoryCustomers = [...CANONICAL_CMS_CUSTOMERS];
let hasHydratedAddresses = false;
let hasHydratedLocation = false;

function safeParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function makeInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CU";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function emitEvent(name, detail) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(name, { detail }));
  }
}

export async function fetchLiveCustomersFromBackend() {
  try {
    const res = await apiGet("/api/customers");
    if (res?.success && Array.isArray(res.customers)) {
      const mapped = res.customers.map((c) => ({
        id: c.customerId || c._id,
        _id: c._id,
        customerId: c.customerId || c._id,
        name: c.name,
        email: c.email,
        phone: c.phone || "",
        company: c.company || "",
        tier: c.tier || "Store Member",
        status: c.status ? (c.status.charAt(0).toUpperCase() + c.status.slice(1)) : "Active",
        initials: c.initials || makeInitials(c.name),
        joinedDate: c.joinedDate || new Date(c.createdAt || Date.now()).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
        siteClientId: c.siteClientId || "global",
        siteName: c.siteName || "Online Store",
        domain: c.domain || "",
        addresses: c.addresses || [],
        ordersCount: c.ordersCount || 0,
        totalSpend: c.totalSpend || "₹0",
      }));
      const mongoEmails = new Set(mapped.map((m) => m.email.toLowerCase()));
      const rest = memoryCustomers.filter((m) => !mongoEmails.has(m.email.toLowerCase()));
      memoryCustomers = [...mapped, ...rest];
      return memoryCustomers;
    }
  } catch (err) {
    console.warn("Could not fetch customers from backend:", err);
  }
  return memoryCustomers;
}

export async function hydrateCustomerAddressesFromServer(siteId = "global") {
  if (typeof window === "undefined") return [];
  try {
    const res = await apiGet(`/api/customers/addresses?siteId=${encodeURIComponent(siteId)}`);
    if (res?.success && Array.isArray(res.addresses)) {
      memoryAddresses = res.addresses.map((a) => ({ ...a, id: a.addressId || a._id, postalCode: a.pincode }));
      emitEvent(STORE_ADDRESS_EVENT, { addresses: memoryAddresses, location: memoryActiveLocation });
      return memoryAddresses;
    }
  } catch {}
  return memoryAddresses;
}

export async function hydrateActiveLocationFromServer(siteId = "global") {
  if (typeof window === "undefined") return null;
  try {
    const res = await apiGet(`/api/customers/active-location?siteId=${encodeURIComponent(siteId)}`);
    if (res?.success && res.location) {
      memoryActiveLocation = { ...res.location, id: res.location.addressId || res.location._id, postalCode: res.location.pincode };
      emitEvent(STORE_ADDRESS_EVENT, { location: memoryActiveLocation });
      return memoryActiveLocation;
    }
  } catch {}
  return memoryActiveLocation;
}

export function getRegisteredStoreAccounts() {
  return memoryCustomers;
}

export function getSavedAddressesMap() {
  const session = getStoreUserSession();
  const key = session?.id || "__guest_pending__";
  return { [key]: memoryAddresses };
}

export function getMergedCustomers() {
  const session = getStoreUserSession();
  return memoryCustomers.map((cust) => {
    const baseList = cust.addresses || [];
    if (session && session.id === cust.id && memoryAddresses.length > 0) {
      return { ...cust, addresses: memoryAddresses };
    }
    return { ...cust, addresses: baseList };
  });
}

export function getStoreUserSession() {
  // Pure in-memory customer session without localStorage or sessionStorage
  return memoryCurrentCustomer;
}

export function setStoreUserSession(customer) {
  if (!customer) {
    memoryCurrentCustomer = null;
    emitEvent(STORE_SESSION_EVENT, { user: null });
    return null;
  }
  const clean = {
    id: customer.id || customer._id || customer.customerId,
    _id: customer._id || customer.id,
    customerId: customer.customerId || customer.id || customer._id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone || "",
    company: customer.company || "",
    tier: customer.tier || "VIP Platinum",
    initials: customer.initials || makeInitials(customer.name),
    role: "customer",
    joinedDate: customer.joinedDate || new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
    siteClientId: customer.siteClientId || "global",
    siteName: customer.siteName || "Online Store",
    domain: customer.domain || "",
    addresses: customer.addresses || [],
    ordersCount: customer.ordersCount || 0,
    totalSpend: customer.totalSpend || "₹0",
  };

  memoryCurrentCustomer = clean;

  // Explicitly purge web storage to guarantee NO localStorage or sessionStorage is used for customer data
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem(STORE_SESSION_KEY);
      sessionStorage.removeItem(STORE_SESSION_KEY);
    } catch {}
  }

  emitEvent(STORE_SESSION_EVENT, { user: clean });
  return clean;
}

export function clearStoreUserSession() {
  memoryCurrentCustomer = null;
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem(STORE_SESSION_KEY);
      sessionStorage.removeItem(STORE_SESSION_KEY);
      setStoredAccessToken("");
    } catch {}
  }
  emitEvent(STORE_SESSION_EVENT, { user: null });
}

export async function loginStoreCustomer({ email, password }) {
  const normEmail = String(email || "").trim().toLowerCase();
  if (!normEmail || !password) {
    return { success: false, error: "Please enter both email and password." };
  }

  try {
    const data = await apiPost("/api/auth/login", { email: normEmail, password, app: "frontend" }, { headers: { Authorization: "" } });
    if (data?.success && data?.user) {
      if (data.token) setStoredAccessToken(data.token);

      // Fetch customer directly from MongoDB via HTTP GET (no localStorage)
      let mongoCustomer = null;
      try {
        const getRes = await apiGet(`/api/customers?email=${encodeURIComponent(normEmail)}`);
        if (getRes?.success && Array.isArray(getRes.customers) && getRes.customers.length > 0) {
          mongoCustomer = getRes.customers.find((c) => c.email.toLowerCase() === normEmail) || getRes.customers[0];
        }
      } catch {}

      const mapped = {
        id: mongoCustomer?.customerId || mongoCustomer?._id || data.user._id || data.user.id,
        _id: mongoCustomer?._id || data.user._id,
        customerId: mongoCustomer?.customerId || `cust_${data.user._id}`,
        name: mongoCustomer?.name || data.user.name || normEmail.split("@")[0],
        email: mongoCustomer?.email || data.user.email || normEmail,
        tier: mongoCustomer?.tier || "VIP Platinum",
        initials: mongoCustomer?.initials || makeInitials(mongoCustomer?.name || data.user.name || normEmail),
        phone: mongoCustomer?.phone || data.user.phone || "",
        company: mongoCustomer?.company || data.user.company || "",
        siteClientId: mongoCustomer?.siteClientId || "site_voltix_electronics",
        siteName: mongoCustomer?.siteName || "Voltix Electronics Flagship",
        domain: mongoCustomer?.domain || "voltixstore.in",
        addresses: mongoCustomer?.addresses || [],
        wishlistProductIds: [],
        ordersCount: mongoCustomer?.ordersCount || 0,
        totalSpend: mongoCustomer?.totalSpend || "₹0",
        joinedDate: mongoCustomer?.joinedDate || new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      };

      const session = setStoreUserSession(mapped);
      await apiPost("/api/customers/addresses/merge-guest", {}).catch(() => {});
      await Promise.all([hydrateCustomerAddressesFromServer(), hydrateActiveLocationFromServer()]);
      return { success: true, user: session };
    }
    return { success: false, error: data?.message || "Invalid email or password." };
  } catch (err) {
    return {
      success: false,
      error: err.message || "Invalid store customer credentials.",
    };
  }
}

export async function registerStoreCustomer({
  name,
  email,
  phone = "",
  company = "",
  password,
  siteId = "",
  siteClientId = "",
  siteName = "",
  domain = "",
  tier = "VIP Platinum",
}) {
  const cleanName = String(name || "").trim();
  const normEmail = String(email || "").trim().toLowerCase();
  if (!cleanName) return { success: false, error: "Full name is required." };
  if (!normEmail || !normEmail.includes("@")) return { success: false, error: "Please enter a valid email address." };
  if (!password || String(password).length < 6) {
    return { success: false, error: "Password must be at least 6 characters." };
  }

  // Detect site context from environment if omitted
  let resolvedSiteId = siteId || siteClientId;
  let resolvedSiteName = siteName;
  let resolvedDomain = domain;

  if (typeof window !== "undefined") {
    const hash = window.location.hash || "";
    const path = window.location.pathname || "";
    if (!resolvedSiteId) {
      if (hash.includes("princess") || path.includes("princess")) {
        resolvedSiteId = "site_princess_jewels";
        resolvedSiteName = resolvedSiteName || "Princess Jewels";
        resolvedDomain = resolvedDomain || "princessjewels.com";
      } else {
        resolvedSiteId = "site_voltix_electronics";
        resolvedSiteName = resolvedSiteName || "Voltix Electronics Flagship";
        resolvedDomain = resolvedDomain || "voltixstore.in";
      }
    }
  }

  try {
    // 1. Send data to MongoDB via backend HTTP POST without leaking admin auth tokens
    const postRes = await apiPost(
      "/api/customers",
      {
        name: cleanName,
        email: normEmail,
        phone: String(phone || "").trim(),
        company: String(company || "").trim(),
        siteId: resolvedSiteId,
        siteClientId: resolvedSiteId,
        siteName: resolvedSiteName,
        domain: resolvedDomain,
        tier,
        password,
      },
      { headers: { Authorization: "" } }
    );

    // Also register user auth credentials in backend
    await apiPost(
      "/api/auth/register",
      {
        name: cleanName,
        email: normEmail,
        password,
        phone,
        company,
        role: "customer",
        siteId: resolvedSiteId,
        siteClientId: resolvedSiteId,
        siteName: resolvedSiteName,
        domain: resolvedDomain,
      },
      { headers: { Authorization: "" } }
    ).catch(() => {});

    // 2. Fetch the persisted customer data from MongoDB via backend HTTP GET
    const getRes = await apiGet(`/api/customers?email=${encodeURIComponent(normEmail)}`);
    let mongoCustomer = null;
    if (getRes?.success && Array.isArray(getRes.customers) && getRes.customers.length > 0) {
      mongoCustomer = getRes.customers.find((c) => c.email.toLowerCase() === normEmail) || getRes.customers[0];
    } else if (postRes?.customer) {
      mongoCustomer = postRes.customer;
    }

    if (!mongoCustomer) {
      return { success: false, error: "Account could not be confirmed from MongoDB." };
    }

    const newCustomer = {
      id: mongoCustomer.customerId || mongoCustomer._id || `cust_${Date.now()}`,
      _id: mongoCustomer._id,
      customerId: mongoCustomer.customerId || mongoCustomer._id,
      name: mongoCustomer.name || cleanName,
      email: mongoCustomer.email || normEmail,
      phone: mongoCustomer.phone || String(phone || "").trim(),
      company: mongoCustomer.company || String(company || "").trim(),
      role: "customer",
      tier: mongoCustomer.tier || tier,
      initials: mongoCustomer.initials || makeInitials(cleanName),
      joinedDate: mongoCustomer.joinedDate || new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      status: "Active",
      siteClientId: mongoCustomer.siteClientId || resolvedSiteId,
      siteName: mongoCustomer.siteName || resolvedSiteName,
      domain: mongoCustomer.domain || resolvedDomain,
      assignedWebsites: [resolvedSiteId],
      addresses: mongoCustomer.addresses || [],
      totalSpend: mongoCustomer.totalSpend || "₹0",
      ordersCount: mongoCustomer.ordersCount || 0,
    };

    // 3. Store purely in React/memory state (strictly NO localStorage or sessionStorage)
    memoryCustomers = [newCustomer, ...memoryCustomers.filter((c) => c.email !== normEmail)];
    const session = setStoreUserSession(newCustomer);
    return { success: true, user: session, customer: newCustomer };
  } catch (err) {
    return { success: false, error: err.message || "Unable to create account in MongoDB." };
  }
}

export function getActiveDeliveryLocation() {
  if (typeof window !== "undefined" && !hasHydratedLocation) {
    hasHydratedLocation = true;
    hydrateActiveLocationFromServer();
  }
  if (memoryActiveLocation && (memoryActiveLocation.postalCode || memoryActiveLocation.pincode || memoryActiveLocation.city)) {
    return memoryActiveLocation;
  }
  const session = getStoreUserSession();
  if (session) {
    const cust = getMergedCustomers().find((c) => c.id === session.id);
    const def = cust?.addresses?.find((a) => a.isDefault) || cust?.addresses?.[0];
    if (def) return def;
  }
  return null;
}

export function setActiveDeliveryLocation(addressObj) {
  memoryActiveLocation = addressObj || null;
  if (typeof window !== "undefined") {
    emitEvent(STORE_ADDRESS_EVENT, { location: memoryActiveLocation });
    apiPut("/api/customers/active-location", {
      ...(addressObj || {}),
      pincode: addressObj?.postalCode || addressObj?.pincode || "",
    }).catch(() => {});
  }
}

export function saveStorefrontAddress(addressInput, explicitCustomerId = null) {
  const session = getStoreUserSession();
  const targetCustomerId = explicitCustomerId || session?.id || "__guest_pending__";
  const created = {
    id: addressInput.id || `addr_${Date.now()}`,
    label: String(addressInput.label || "Home").trim() || "Home",
    isDefault: addressInput.isDefault !== false,
    street: String(addressInput.street || "").trim(),
    city: String(addressInput.city || "").trim(),
    state: String(addressInput.state || "").trim(),
    postalCode: String(addressInput.postalCode || addressInput.pincode || "").trim(),
    pincode: String(addressInput.postalCode || addressInput.pincode || "").trim(),
    country: addressInput.country || "India",
    phone: String(addressInput.phone || session?.phone || "").trim(),
  };

  memoryAddresses = created.isDefault
    ? [created, ...memoryAddresses.map((a) => ({ ...a, isDefault: false }))]
    : [...memoryAddresses, created];

  if (typeof window !== "undefined") {
    apiPost("/api/customers/addresses", created).catch(() => {});
  }

  if (created.isDefault || !getActiveDeliveryLocation()) {
    setActiveDeliveryLocation(created);
  } else {
    emitEvent(STORE_ADDRESS_EVENT, { location: getActiveDeliveryLocation(), addresses: memoryAddresses });
  }

  return { address: created, addresses: memoryAddresses, customerId: targetCustomerId };
}

export function setCustomerAddressesForId(customerId, addresses) {
  if (!customerId) return;
  memoryAddresses = Array.isArray(addresses) ? addresses : [];
  if (!hasHydratedAddresses) hasHydratedAddresses = true;
  const session = getStoreUserSession();
  if (!session || session.id === customerId) {
    const nextDefault = memoryAddresses.find((a) => a.isDefault) || memoryAddresses[0] || null;
    setActiveDeliveryLocation(nextDefault);
  } else {
    emitEvent(STORE_ADDRESS_EVENT, { customerId, addresses: memoryAddresses });
  }
}
