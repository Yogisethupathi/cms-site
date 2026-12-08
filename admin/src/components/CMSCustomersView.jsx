import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Users,
  Search,
  Globe,
  Mail,
  Phone,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  MapPin,
  ShoppingBag,
  FileText,
  X,
  CreditCard,
  Building2,
  Calendar,
  Store,
  RefreshCw,
  Sparkles,
  Check,
  Filter,
} from "lucide-react";
import { apiGet } from "@shared/utils/apiClient.js";
import { AdminErrorElement, AdminNoDataElement } from "./AdminStateNotice.jsx";

export default function CMSCustomersView({
  customers: initialCustomersProp = null,
  websites = [],
  orders = [],
  onSelectCustomer,
  onRefresh,
  darkMode = false,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSiteFilter, setSelectedSiteFilter] = useState("all");
  const [inspectedCustomer, setInspectedCustomer] = useState(null);
  const [liveCustomers, setLiveCustomers] = useState(() =>
    Array.isArray(initialCustomersProp) ? initialCustomersProp : []
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [lastRefreshedAt, setLastRefreshedAt] = useState(() => new Date());

  // Function to fetch customers from MongoDB API
  const fetchCustomersFromBackend = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await apiGet("/api/customers");
      if (res?.success && Array.isArray(res.customers)) {
        const mapped = res.customers.map((c) => ({
          id: c.customerId || c._id,
          _id: c._id,
          customerId: c.customerId,
          name: c.name,
          email: c.email,
          phone: c.phone || "",
          company: c.company || "",
          tier: c.tier || "Store Customer",
          status: c.status ? (c.status.charAt(0).toUpperCase() + c.status.slice(1)) : "Active",
          initials: c.initials || "CU",
          joinedDate: c.joinedDate || new Date(c.createdAt || Date.now()).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
          assignedWebsiteIds: c.assignedWebsites || (c.siteClientId && c.siteClientId !== "global" ? [c.siteClientId] : []),
          siteClientId: c.siteClientId || "global",
          siteName: c.siteName || "",
          domain: c.domain || "",
          addresses: c.addresses || [],
          ordersCount: c.ordersCount || 0,
          totalSpend: c.totalSpend || "₹0",
        }));

        setLiveCustomers(mapped);
        setFetchError("");
        setLastRefreshedAt(new Date());
      } else {
        setFetchError("Unable to load customer accounts from backend.");
      }
    } catch (err) {
      setFetchError(err?.message || "Failed to fetch customer accounts from backend.");
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  // Fetch on mount and when initialCustomersProp changes
  useEffect(() => {
    fetchCustomersFromBackend();
    const interval = setInterval(() => {
      fetchCustomersFromBackend();
    }, 4000);
    return () => clearInterval(interval);
  }, [fetchCustomersFromBackend]);

  useEffect(() => {
    if (Array.isArray(initialCustomersProp)) {
      setLiveCustomers(initialCustomersProp);
    }
  }, [initialCustomersProp]);

  const handleManualRefresh = async () => {
    await fetchCustomersFromBackend();
    if (onRefresh) onRefresh();
  };

  // Derive unique published sites for the filter dropdown
  const siteFilterOptions = useMemo(() => {
    const map = new Map();
    websites.forEach((w) => {
      if (w.id && w.name) map.set(w.id, w.name);
    });
    liveCustomers.forEach((c) => {
      if (c.siteClientId && c.siteClientId !== "global" && !map.has(c.siteClientId)) {
        map.set(c.siteClientId, c.siteName || c.siteClientId);
      }
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [websites, liveCustomers]);

  // Filter customers by search term and published site filter
  const filteredCustomers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return liveCustomers.filter((c) => {
      const matchesSearch =
        !q ||
        (c.name && c.name.toLowerCase().includes(q)) ||
        (c.email && c.email.toLowerCase().includes(q)) ||
        (c.phone && c.phone.toLowerCase().includes(q)) ||
        (c.company && c.company.toLowerCase().includes(q)) ||
        (c.siteName && c.siteName.toLowerCase().includes(q)) ||
        (c.domain && c.domain.toLowerCase().includes(q)) ||
        (c.customerId && c.customerId.toLowerCase().includes(q));

      if (!matchesSearch) return false;

      if (selectedSiteFilter === "all") return true;

      const matchesAssigned = Array.isArray(c.assignedWebsiteIds) && c.assignedWebsiteIds.includes(selectedSiteFilter);
      const matchesClient = c.siteClientId === selectedSiteFilter;
      const matchesSiteName = c.siteName && c.siteName.toLowerCase().includes(selectedSiteFilter.toLowerCase());

      return matchesAssigned || matchesClient || matchesSiteName;
    });
  }, [liveCustomers, searchTerm, selectedSiteFilter]);

  const getCustomerOrders = (cust) => {
    return orders.filter(
      (o) =>
        o.customerId === cust.id ||
        o.customerId === cust.customerId ||
        (o.customerEmail && o.customerEmail.toLowerCase() === cust.email.toLowerCase())
    );
  };

  const resolveCustomerSiteLabel = (cust) => {
    if (cust.siteName) return cust.siteName;
    if (cust.domain) return cust.domain;
    if (Array.isArray(cust.assignedWebsiteIds) && cust.assignedWebsiteIds.length > 0) {
      const match = websites.find((w) => cust.assignedWebsiteIds.includes(w.id));
      if (match) return match.name;
    }
    if (cust.siteClientId && cust.siteClientId !== "global") {
      const match = websites.find((w) => w.id === cust.siteClientId);
      return match ? match.name : cust.siteClientId;
    }
    return "Published Storefront";
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* ── HEADER & SEARCH / FILTER CONTROLS ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 bg-white p-3.5 sm:p-5 rounded-2xl border border-[#d8e1ea] shadow-xs">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-base sm:text-xl font-bold tracking-tight text-[#0a0a0a]">
              Customer Details & Published Site Accounts
            </h1>
            <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              MongoDB Connected
            </span>
          </div>
          <p className="text-[11px] sm:text-xs text-[#6b6b6b] mt-0.5">
            Real-time customer profiles created across published website storefronts ({liveCustomers.length} total registered accounts)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Published Site Selector Filter */}
          <div className="relative flex-1 sm:flex-initial min-w-[150px]">
            <select
              value={selectedSiteFilter}
              onChange={(e) => setSelectedSiteFilter(e.target.value)}
              className="w-full sm:w-auto pl-2.5 sm:pl-3 pr-7 sm:pr-8 py-1.5 text-xs rounded-xl border border-[#d8e1ea] bg-[#f8fafc] text-[#0f172a] font-medium outline-none cursor-pointer hover:border-slate-400 focus:border-[#0a0a0a] transition-all"
            >
              <option value="all">All Published Stores</option>
              {siteFilterOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name}
                </option>
              ))}
            </select>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-60">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8c8c8c]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, email, store..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#d8e1ea] bg-[#f8fafc] text-[#0a0a0a] placeholder-[#8c8c8c] outline-none transition-all focus:border-[#0a0a0a] focus:bg-white"
            />
          </div>

          {/* Refresh from Backend Button */}
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#d8e1ea] bg-white hover:bg-[#f1f5f9] text-[#0f172a] text-xs font-semibold shadow-2xs transition-all cursor-pointer disabled:opacity-50"
            title="Refresh customer accounts from MongoDB database"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-slate-600 ${isRefreshing ? "animate-spin text-indigo-600" : ""}`} />
            <span className="hidden sm:inline">{isRefreshing ? "Syncing..." : "Refresh"}</span>
          </button>
        </div>
      </div>

      {/* ── ERROR STATE ── */}
      {fetchError && (
        <AdminErrorElement
          title="Unable to load customer accounts"
          message={fetchError}
          onRetry={handleManualRefresh}
          compact
        />
      )}

      {/* ── CUSTOMER CARDS GRID ── */}
      {filteredCustomers.length === 0 ? (
        <AdminNoDataElement
          icon={Users}
          title={
            searchTerm || selectedSiteFilter !== "all"
              ? "No matching customer accounts"
              : "No customer accounts found"
          }
          message={
            searchTerm || selectedSiteFilter !== "all"
              ? "No customers match your search query or published site filter."
              : "No users or customer profiles exist yet. Registered storefront customers will appear here."
          }
          actionLabel={searchTerm || selectedSiteFilter !== "all" ? "Reset Filters" : undefined}
          onAction={
            searchTerm || selectedSiteFilter !== "all"
              ? () => {
                  setSearchTerm("");
                  setSelectedSiteFilter("all");
                }
              : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {filteredCustomers.map((cust) => {
            const assignedSites = websites.filter((w) =>
              Array.isArray(cust.assignedWebsiteIds)
                ? cust.assignedWebsiteIds.includes(w.id)
                : w.assignedCustomerId === cust.id
            );
            const custOrders = getCustomerOrders(cust);
            const storeLabel = resolveCustomerSiteLabel(cust);

            return (
              <div
                key={cust.id || cust._id || cust.email}
                className="bg-white border border-[#d8e1ea] rounded-2xl p-3 sm:p-4 transition-all hover:border-[#141414]/30 hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  {/* Top Bar: Published Site Badge & Tier */}
                  <div className="flex items-center justify-between gap-2 mb-2.5 sm:mb-3">
                    <span className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg bg-indigo-50/80 border border-indigo-100 text-[10px] font-bold text-indigo-700 truncate max-w-[140px] sm:max-w-[170px]">
                      <Store className="w-3 h-3 shrink-0" />
                      <span className="truncate">{storeLabel}</span>
                    </span>

                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                      {cust.tier || "Store Member"}
                    </span>
                  </div>

                  {/* Customer Identity */}
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                      {cust.initials || "CU"}
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[#0a0a0a] truncate">{cust.name}</div>
                      <div className="text-xs text-[#6b6b6b] truncate">{cust.company || "Store Customer"}</div>
                    </div>
                  </div>

                  {/* Customer Contact & Meta Details */}
                  <div className="mt-2.5 sm:mt-3 pt-2.5 sm:pt-3 border-t border-[#edf2f7] space-y-1.5 text-xs text-[#64748b]">
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" />
                      <span className="truncate text-slate-700 font-medium">{cust.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" />
                      <span className="truncate font-mono text-slate-700">
                        {cust.phone || "No phone provided"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" />
                      <span className="truncate text-slate-500">Joined {cust.joinedDate || "Recent"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ShoppingBag className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" />
                      <span className="text-slate-700">
                        {custOrders.length || cust.ordersCount || 0} order(s) on file · Spend:{" "}
                        <span className="font-semibold text-slate-900">{cust.totalSpend || "₹0"}</span>
                      </span>
                    </div>
                  </div>

                  {/* Assigned Website / Store Domain */}
                  {(cust.domain || assignedSites.length > 0) && (
                    <div className="mt-2.5 sm:mt-3 pt-2 sm:pt-2.5 border-t border-[#edf2f7]">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-[#94a3b8] mb-1">
                        Store Domain
                      </div>
                      <div className="flex items-center justify-between gap-2 p-1.5 sm:p-2 rounded-lg bg-[#f8fafc] border border-[#e2e8f0] text-xs text-[#0f172a]">
                        <span className="font-mono text-[11px] truncate min-w-0 text-indigo-900">
                          {cust.domain || (assignedSites[0] && assignedSites[0].domain) || "storefront.marqwon.live"}
                        </span>
                        <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded shrink-0">
                          Connected
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Action Buttons */}
                <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-[#edf2f7] flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setInspectedCustomer(cust)}
                    className="flex-1 py-1.5 px-2.5 sm:px-3 rounded-xl border border-[#d8e1ea] hover:bg-[#f1f5f9] text-[#0f172a] font-semibold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <Users className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                    <span className="truncate">Customer Details</span>
                  </button>
                  {onSelectCustomer && (
                    <button
                      type="button"
                      onClick={() => onSelectCustomer(cust)}
                      className="py-1.5 px-2.5 sm:px-3 rounded-xl bg-[#0f172a] hover:bg-black text-white font-semibold text-xs transition-all flex items-center justify-center gap-1 cursor-pointer shadow-2xs shrink-0"
                      title="Switch Admin scope to this customer"
                    >
                      <span>Scope</span>
                      <ExternalLink className="w-3 h-3 text-white/80" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── CUSTOMER DETAILS & ORDER HISTORY MODAL ── */}
      {inspectedCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setInspectedCustomer(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl sm:rounded-3xl bg-white p-4 sm:p-6 md:p-7 shadow-2xl relative max-h-[90vh] overflow-y-auto text-[#0f172a] border border-[#d8e1ea] select-none"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setInspectedCustomer(null)}
              className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 p-2 rounded-xl text-[#64748b] hover:text-[#0f172a] hover:bg-slate-100 cursor-pointer transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Profile Header */}
            <div className="flex items-start sm:items-center gap-3 sm:gap-4 pb-4 sm:pb-5 border-b border-[#e2e8f0] pr-8">
              <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white flex items-center justify-center font-bold text-base sm:text-lg shadow-sm shrink-0">
                {inspectedCustomer.initials || "CU"}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-[#0f172a] truncate">{inspectedCustomer.name}</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-800 border border-slate-200 shrink-0">
                    {inspectedCustomer.tier || "Store Member"}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                    {inspectedCustomer.status || "Active"}
                  </span>
                </div>
                <p className="text-xs text-[#64748b] mt-0.5">
                  {inspectedCustomer.company || "Retail Store Customer"} • Joined{" "}
                  {inspectedCustomer.joinedDate || "Recent"}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748b] mt-1.5">
                  <span className="flex items-center gap-1 font-medium text-slate-700 break-all">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {inspectedCustomer.email}
                  </span>
                  {inspectedCustomer.phone && (
                    <>
                      <span className="hidden sm:inline">•</span>
                      <span className="flex items-center gap-1 font-mono text-slate-700">
                        <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {inspectedCustomer.phone}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Published Site Storefront Origin Card */}
            <div className="mt-4 sm:mt-5 p-3 sm:p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Store className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span className="text-xs font-bold text-indigo-950">Published Website Storefront Origin</span>
                </div>
                <span className="text-[10px] font-bold bg-white text-indigo-700 px-2 py-0.5 rounded-full border border-indigo-200">
                  Live Account
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 mt-3 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-semibold text-indigo-400 block">Store Name</span>
                  <span className="font-bold text-indigo-900">{resolveCustomerSiteLabel(inspectedCustomer)}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-indigo-400 block">Store Domain</span>
                  <span className="font-mono text-[11px] text-indigo-900 font-semibold truncate block">
                    {inspectedCustomer.domain || "storefront.marqwon.live"}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-indigo-400 block">Customer ID</span>
                  <span className="font-mono text-[11px] text-slate-600 truncate block">
                    {inspectedCustomer.customerId || inspectedCustomer.id}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-indigo-400 block">Account Status</span>
                  <span className="font-bold text-emerald-700">Verified Active</span>
                </div>
              </div>
            </div>

            {/* Saved Delivery Addresses */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#0f172a] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-600" />
                  <span>Saved Delivery Addresses ({inspectedCustomer.addresses?.length || 0})</span>
                </div>
              </div>
              {inspectedCustomer.addresses && inspectedCustomer.addresses.length > 0 ? (
                <div className="space-y-2">
                  {inspectedCustomer.addresses.map((addr, idx) => (
                    <div
                      key={addr.id || idx}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#0f172a]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">{addr.label || `Address #${idx + 1}`}</span>
                        {addr.isDefault && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-slate-600 mt-1">
                        {addr.street}, {addr.city}, {addr.state} - {addr.postalCode || addr.pincode}
                      </p>
                      {addr.phone && <p className="text-slate-500 text-[11px] mt-0.5">Contact: {addr.phone}</p>}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
                  No saved delivery addresses on file yet. Addresses added during checkout will sync here.
                </div>
              )}
            </div>

            {/* Order History */}
            <div className="mt-6">
              <div className="text-xs font-bold uppercase tracking-wider text-[#0f172a] mb-2 flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5 text-slate-600" />
                <span>
                  Order History ({getCustomerOrders(inspectedCustomer).length || inspectedCustomer.ordersCount || 0})
                </span>
              </div>
              {getCustomerOrders(inspectedCustomer).length > 0 ? (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {getCustomerOrders(inspectedCustomer).map((order) => (
                    <div
                      key={order.id}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-slate-900">{order.id}</div>
                        <div className="text-[11px] text-slate-500">
                          {order.date || "Recent"} · {order.itemsCount || 1} item(s)
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-slate-900">{order.total || order.amount}</div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          {order.status || "Completed"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
                  No orders placed yet. Orders made by this customer on the published site will appear here.
                </div>
              )}
            </div>

            {/* Close Button */}
            <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setInspectedCustomer(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
              >
                Done Inspecting
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
