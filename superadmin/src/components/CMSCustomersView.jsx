import React, { useState, useMemo, useEffect, useCallback } from "react";
import { apiGet } from "@shared/utils/apiClient.js";
import { getPortalUrl } from "@shared/utils/portalUrls.js";
import {
  Users,
  Search,
  Globe,
  Mail,
  Phone,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Plus,
  Building,
  Calendar,
  Sparkles,
  ShoppingBag,
  Layers,
  UserCheck,
} from "lucide-react";

export const INITIAL_CUSTOMERS = [
  {
    id: "cust_rahul",
    name: "Rahul Kapoor",
    email: "rahul.kapoor@kapoorhospitality.in",
    role: "customer",
    company: "Kapoor Hospitality Group",
    phone: "+91 98201 55410",
    avatarBg: "from-blue-600 to-indigo-700",
    initials: "RK",
    joinedDate: "Jan 12, 2024",
    status: "Active",
    tier: "VIP Platinum",
    totalSpend: "₹4,82,000",
    assignedWebsites: [
      { id: "site_punjab_grill", name: "Punjab Grill Gourmet", domain: "punjabgrill.com", type: "Restaurant & Catering", orders: 156 },
      { id: "site_rameshwaram", name: "The Rameshwaram Cafe", domain: "rameshwaramcafe.com", type: "QuickService Culinary", orders: 98 },
    ],
  },
  {
    id: "cust_meera",
    name: "Meera Singhania",
    email: "meera.singhania@princessjewels.com",
    role: "customer",
    company: "Singhania Luxury Retail",
    phone: "+91 98110 44921",
    avatarBg: "from-rose-600 to-pink-700",
    initials: "MS",
    joinedDate: "Feb 05, 2024",
    status: "Active",
    tier: "Diamond VIP",
    totalSpend: "₹12,45,000",
    assignedWebsites: [
      { id: "site_princess_jewels", name: "Princess Jewels", domain: "princessjewels.com", type: "Bridal Jewellery Flagship", orders: 342 },
    ],
  },
  {
    id: "cust_aarav",
    name: "Aarav Mehta",
    email: "aarav.mehta@voltixstore.in",
    role: "customer",
    company: "Voltix Electronics Enterprises",
    phone: "+91 97412 88390",
    avatarBg: "from-cyan-600 to-teal-700",
    initials: "AM",
    joinedDate: "Mar 01, 2024",
    status: "Active",
    tier: "Enterprise Gold",
    totalSpend: "₹8,90,000",
    assignedWebsites: [
      { id: "site_voltix_electronics", name: "ElectroMart (Voltix)", domain: "electromart.com", type: "Consumer Electronics", orders: 287 },
    ],
  },
  {
    id: "cust_priya",
    name: "Priya Sundaram",
    email: "priya.s@tajdining.com",
    role: "customer",
    company: "Heritage Landmarks Group",
    phone: "+91 98450 11234",
    avatarBg: "from-amber-600 to-orange-700",
    initials: "PS",
    joinedDate: "Apr 18, 2024",
    status: "Active",
    tier: "Heritage VIP",
    totalSpend: "₹3,20,000",
    assignedWebsites: [
      { id: "site_taj_dining", name: "Taj Dining Landmarks", domain: "tajdining.com", type: "Luxury Dining & Banquets", orders: 64 },
    ],
  },
];

export default function CMSCustomersView({ onNavigateTab }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [customersList, setCustomersList] = useState(INITIAL_CUSTOMERS);

  const fetchLiveCustomers = useCallback(async () => {
    try {
      const res = await apiGet("/api/customers");
      if (res?.success && Array.isArray(res.customers)) {
        const mapped = res.customers.map((c) => ({
          id: c.customerId || c._id,
          name: c.name,
          email: c.email,
          phone: c.phone || "",
          company: c.company || c.siteName || "Store Customer",
          status: c.status ? (c.status.charAt(0).toUpperCase() + c.status.slice(1)) : "Active",
          tier: c.tier || "Store Member",
          totalSpend: c.totalSpend || "₹0",
          initials: c.initials || "CU",
          avatarBg: c.avatarBg || "from-blue-600 to-indigo-700",
          joinedDate: c.joinedDate || new Date(c.createdAt || Date.now()).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
          assignedWebsites: Array.isArray(c.assignedWebsites) && c.assignedWebsites.length > 0
            ? c.assignedWebsites.map((s) => typeof s === "object" ? s : { id: s, name: c.siteName || s, domain: c.domain || "" })
            : (c.siteClientId && c.siteClientId !== "global" ? [{ id: c.siteClientId, name: c.siteName || c.siteClientId, domain: c.domain || "" }] : []),
        }));
        const existingEmails = new Set(mapped.map((c) => (c.email || "").toLowerCase()));
        const unmerged = INITIAL_CUSTOMERS.filter((c) => !existingEmails.has((c.email || "").toLowerCase()));
        setCustomersList([...mapped, ...unmerged]);
      }
    } catch (e) {}
  }, []);

  useEffect(() => {
    fetchLiveCustomers();
  }, [fetchLiveCustomers]);

  const filteredCustomers = useMemo(() => {
    return customersList.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.phone.includes(searchTerm);
      const matchesStatus = statusFilter === "all" || c.status.toLowerCase() === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    });
  }, [customersList, searchTerm, statusFilter]);

  return (
    <div className="space-y-6">
      {/* ── HEADER BANNER ── */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-2xs">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    Registered Customers & Accounts
                  </h1>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    Admin Oversight
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Platform owner oversight of registered client accounts, website tenants, contact details and active subscriptions.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search customers or companies..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-blue-500/40"
              />
            </div>
          </div>
        </div>

        {/* Status Filters */}
        <div className="flex items-center justify-between pt-4 text-xs">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                statusFilter === "all"
                  ? "bg-slate-900 text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              All Clients ({INITIAL_CUSTOMERS.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("active")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                statusFilter === "active"
                  ? "bg-slate-900 text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              Active ({INITIAL_CUSTOMERS.filter((c) => c.status === "Active").length})
            </button>
          </div>

          <span className="text-slate-400 font-medium hidden sm:inline">
            Showing {filteredCustomers.length} client accounts
          </span>
        </div>
      </div>

      {/* ── CUSTOMER CARDS GRID ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredCustomers.map((cust) => (
          <div
            key={cust.id}
            className="p-6 rounded-3xl bg-white border border-slate-200/90 text-slate-900 flex flex-col justify-between hover:border-slate-300 hover:shadow-xs transition-all shadow-2xs"
          >
            <div>
              {/* Header with Avatar & Tier */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-2xl bg-gradient-to-tr ${cust.avatarBg} text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0`}
                  >
                    {cust.initials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm sm:text-base text-slate-900 truncate">
                      {cust.name}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 truncate mt-0.5">
                      <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{cust.company}</span>
                    </div>
                  </div>
                </div>

                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                  {cust.status}
                </span>
              </div>

              {/* Badges / Metrics */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-semibold border border-blue-200 text-[10px]">
                  {cust.tier}
                </span>
                <span className="text-slate-500 text-[11px] font-mono">
                  Spend: <strong className="text-slate-900 font-semibold">{cust.totalSpend}</strong>
                </span>
              </div>

              {/* Contact Info */}
              <div className="mt-3.5 space-y-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
                <div className="flex items-center gap-2 truncate">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <a
                    href={`mailto:${cust.email}`}
                    className="truncate hover:text-blue-600 transition-colors"
                  >
                    {cust.email}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{cust.phone}</span>
                </div>
              </div>

              {/* Assigned Websites */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  <span>Assigned CMS Websites</span>
                  <span className="text-slate-500 font-mono">
                    {cust.assignedWebsites.length} Active
                  </span>
                </div>

                <div className="space-y-1.5">
                  {cust.assignedWebsites.map((site) => (
                    <div
                      key={site.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="font-semibold text-slate-800 truncate flex items-center gap-1.5">
                          <Globe className="w-3 h-3 text-blue-600 shrink-0" />
                          <span className="truncate">{site.name}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono truncate">
                          {site.domain}
                        </div>
                      </div>

                      <span className="text-[10px] text-emerald-700 font-semibold px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 shrink-0">
                        {site.orders} Orders
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-[10px] text-slate-400 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>Since {cust.joinedDate}</span>
              </span>
              <a
                href={getPortalUrl("admin")}
                className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-semibold cursor-pointer transition-colors"
              >
                <span>CMS Scope</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
