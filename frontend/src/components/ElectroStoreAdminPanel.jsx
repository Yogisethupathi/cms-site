import React, { useState, useEffect, useMemo } from "react";
import { getPortalUrl } from "@shared/utils/portalUrls.js";
import {
  Users,
  User,
  ShoppingBag,
  TrendingUp,
  ShieldCheck,
  Search,
  Filter,
  Plus,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  Calendar,
  Clock,
  MapPin,
  Phone,
  Mail,
  Award,
  CreditCard,
  Truck,
  CheckCircle2,
  AlertCircle,
  Package,
  RotateCcw,
  Download,
  FileText,
  Printer,
  Sparkles,
  Smartphone,
  Tv,
  Laptop,
  Headphones,
  SlidersHorizontal,
  X,
  Eye,
  Edit,
  Trash2,
  ShieldAlert,
  ArrowUpRight,
  Store,
  Layers,
  Activity,
  Tag,
  Check,
  Send,
  MessageSquare,
  Menu,
  LogOut,
  LayoutDashboard
} from "lucide-react";
import StoreAdminLoginPage from "./admin/StoreAdminLoginPage.jsx";
import StoreAdminSidebar from "./admin/StoreAdminSidebar.jsx";
import StoreAdminDashboard from "./admin/StoreAdminDashboard.jsx";
import {
  getStoreAdmin,
  logoutStoreAdmin,
  subscribeStoreAdmin,
} from "../utils/storeAdminAuth.js";
import { getCurrentUser, isSuperAdmin } from "../utils/adminAuth.js";
import {
  getElectroCustomers,
  getElectroOrders,
  getElectroActivity,
  getElectroAnalytics,
  addElectroCustomer,
  updateElectroCustomer,
  deleteElectroCustomer,
  addElectroOrder,
  updateOrderStatus,
  addCustomerNote,
  resetToSampleElectroData,
  subscribeElectroData
} from "../utils/electroStoreAdminData.js";
import { apiGet } from "@shared/utils/apiClient.js";
import { toast } from "../utils/toast.js";

const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export default function ElectroStoreAdminPanel({
  onClose,
  isModal = false,
  siteTitle = "Voltix Electronics Flagship",
  initialTab = "dashboard",
}) {
  const [currentAdmin, setCurrentAdmin] = useState(() => getStoreAdmin());
  const [activeTab, setActiveTab] = useState(initialTab); // "dashboard" | "customers" | "orders" | "warranties" | "activity" | "analytics" | "settings"
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Real-time Store Admin session subscription
  useEffect(() => {
    const unsub = subscribeStoreAdmin((user) => {
      setCurrentAdmin(user);
    });
    return unsub;
  }, []);
  const [customers, setCustomers] = useState(() => getElectroCustomers());
  const [orders, setOrders] = useState(() => getElectroOrders());
  const [activity, setActivity] = useState(() => getElectroActivity());
  const [analytics, setAnalytics] = useState(() => getElectroAnalytics());

  // Search and Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTier, setSelectedTier] = useState("all");
  const [sortBy, setSortBy] = useState("spend_desc"); // "spend_desc" | "orders_desc" | "recent" | "name_asc"
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");

  // Selected Customer for Deep-Dive Modal
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Modals
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [isCreateOrderOpen, setIsCreateOrderOpen] = useState(false);
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState(null);

  // New Note Input inside customer modal
  const [newNoteText, setNewNoteText] = useState("");

  // Real-time synchronization
  useEffect(() => {
    const unsub = subscribeElectroData((data) => {
      setCustomers(data.customers);
      setOrders(data.orders);
      setActivity(data.activity);
      setAnalytics(data.analytics);

      // Keep selected customer in sync if modal is open
      if (selectedCustomer) {
        const fresh = data.customers.find((c) => c.id === selectedCustomer.id);
        if (fresh) setSelectedCustomer(fresh);
      }
    });
    return unsub;
  }, [selectedCustomer]);

  // Synchronize live customer accounts from MongoDB database (/api/customers)
  useEffect(() => {
    apiGet("/api/customers")
      .then((res) => {
        if (res?.success && Array.isArray(res.customers)) {
          setCustomers((prev) => {
            const existingIds = new Set(prev.map((c) => c.id || c.email));
            const existingEmails = new Set(prev.map((c) => (c.email || "").toLowerCase()));
            const incoming = res.customers
              .filter((c) => !existingEmails.has((c.email || "").toLowerCase()))
              .map((c) => ({
                id: c.customerId || c._id,
                name: c.name,
                email: c.email,
                phone: c.phone || "+91 98000 00000",
                avatar: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80`,
                tier: c.tier || "Store Member",
                status: c.status ? (c.status.charAt(0).toUpperCase() + c.status.slice(1)) : "Active",
                verified: true,
                joinedDate: c.joinedDate || new Date().toISOString().slice(0, 10),
                lastActive: "Just now",
                address: Array.isArray(c.addresses) && c.addresses[0] ? c.addresses[0] : {
                  street: "Registered online customer",
                  city: "Store Portal",
                  state: c.siteName || "Published Site",
                  pincode: "110001",
                  country: "India",
                },
                loyaltyPoints: c.loyaltyPoints || 50,
                preferredCategories: ["Electronics", "Store Catalog"],
                notes: [
                  { id: `note_${Date.now()}`, text: `Registered via ${c.siteName || "published website"} customer portal.`, date: new Date().toISOString().slice(0, 10), author: "System" }
                ],
                devicesRegistered: [],
                recentViews: [],
              }));

            return incoming.length > 0 ? [...prev, ...incoming] : prev;
          });
        }
      })
      .catch(() => {});
  }, []);

  // Derived customer metrics
  const customerStatsMap = useMemo(() => {
    const map = {};
    customers.forEach((c) => {
      const custOrders = orders.filter((o) => o.customerId === c.id);
      const totalSpend = custOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
      map[c.id] = {
        totalOrders: custOrders.length,
        totalSpend,
        avgOrder: custOrders.length > 0 ? Math.round(totalSpend / custOrders.length) : 0,
        lastOrder: custOrders[0] || null,
      };
    });
    return map;
  }, [customers, orders]);

  // Filtered & Sorted Customers
  const filteredCustomers = useMemo(() => {
    return customers
      .filter((c) => {
        const matchesSearch =
          c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.phone.includes(searchQuery) ||
          c.address.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.id.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesTier =
          selectedTier === "all" ||
          (selectedTier === "vip" && c.tier.includes("VIP")) ||
          (selectedTier === "gold" && c.tier.includes("Gold")) ||
          (selectedTier === "prime" && c.tier.includes("Prime")) ||
          (selectedTier === "new" && c.tier.includes("New"));

        return matchesSearch && matchesTier;
      })
      .sort((a, b) => {
        const aStats = customerStatsMap[a.id] || { totalSpend: 0, totalOrders: 0 };
        const bStats = customerStatsMap[b.id] || { totalSpend: 0, totalOrders: 0 };

        if (sortBy === "spend_desc") return bStats.totalSpend - aStats.totalSpend;
        if (sortBy === "orders_desc") return bStats.totalOrders - aStats.totalOrders;
        if (sortBy === "name_asc") return a.name.localeCompare(b.name);
        return new Date(b.joinedDate) - new Date(a.joinedDate);
      });
  }, [customers, searchQuery, selectedTier, sortBy, customerStatsMap]);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesSearch =
        o.orderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (o.trackingNumber && o.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (o.items && o.items.some((it) => it.name.toLowerCase().includes(searchQuery.toLowerCase())));

      const matchesStatus =
        orderStatusFilter === "all" ||
        o.shippingStatus.toLowerCase() === orderStatusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [orders, searchQuery, orderStatusFilter]);

  // Handle Note Submission
  const handleAddNote = (e) => {
    e.preventDefault();
    if (!newNoteText.trim() || !selectedCustomer) return;
    addCustomerNote(selectedCustomer.id, newNoteText.trim(), "Store Admin");
    setNewNoteText("");
    toast.success("Admin note appended to customer history");
  };

  // Status Shift Handler
  const handleUpdateStatus = (orderId, nextStatus) => {
    updateOrderStatus(orderId, nextStatus);
    toast.success(`Order #${orderId} marked as ${nextStatus}`);
  };

  // Export CSV
  const handleExportCustomersCSV = () => {
    const headers = ["ID,Name,Email,Phone,Tier,City,Total_Orders,Total_Spend_INR,Joined_Date\n"];
    const rows = customers.map((c) => {
      const st = customerStatsMap[c.id] || { totalSpend: 0, totalOrders: 0 };
      return `"${c.id}","${c.name}","${c.email}","${c.phone}","${c.tier}","${c.address.city}",${st.totalOrders},${st.totalSpend},"${c.joinedDate}"`;
    });
    const blob = new Blob([headers.concat(rows.join("\n"))], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `electronics_store_customers_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Customer registry exported to CSV");
  };

  // If unauthenticated, present dedicated Store Admin Login Page!
  if (!currentAdmin) {
    return (
      <StoreAdminLoginPage
        onLoginSuccess={(user) => setCurrentAdmin(user)}
        onCancel={onClose}
        siteTitle={siteTitle}
      />
    );
  }

  return (
    <div className={`flex bg-[#070a12] text-slate-100 font-sans antialiased overflow-hidden ${isModal ? "h-full max-h-[92vh] rounded-3xl border border-slate-800 shadow-2xl" : "min-h-screen"}`}>
      
      {/* ── STORE ADMIN SIDE BAR ── */}
      <StoreAdminSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        currentUser={currentAdmin}
        onLogout={() => {
          logoutStoreAdmin();
          setCurrentAdmin(null);
          toast.info("Logged out of Store Admin");
        }}
        onExit={onClose}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapsed={() => setIsSidebarCollapsed((prev) => !prev)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        counts={{
          customersCount: customers.length,
          ordersCount: orders.length,
        }}
      />

      {/* ── MAIN STORE WORKSPACE ── */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto bg-[#0b0f17]">
        {/* ── 1. Top Cybernetic Header ── */}
        <header className="shrink-0 bg-[#0e1422] border-b border-slate-800/80 px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 md:hidden cursor-pointer"
              title="Open Navigation"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 flex items-center justify-center text-slate-950 shadow-lg shadow-emerald-500/20 shrink-0">
              <Store className="w-5 h-5 font-black" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-black tracking-tight text-white flex items-center gap-2">
                  Electronics Store Admin
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Live Sync
                  </span>
                </h1>
              </div>
              <p className="text-xs text-slate-400">
                Customer Data, Order History &amp; Warranty Registry · <span className="text-slate-300 font-medium">{siteTitle}</span>
              </p>
            </div>
          </div>

          {/* Global Action Buttons */}
          <div className="flex items-center gap-2">
            {/* Quick Switch to Site User Panel (Customer Portal) */}
            <a
              href="#store-user"
              className="px-3 py-2 text-xs font-bold rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
              title="Open Customer / User Portal for Voltix Store"
            >
              <User className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Customer Portal</span>
            </a>

            {/* Quick Switch to Platform Super Admin (Only for Super Admin) */}
            {isSuperAdmin(getCurrentUser()) && (
              <a
                href={getPortalUrl("superadmin")}
                className="px-3 py-2 text-xs font-bold rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/30 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                title="Open Platform Super Admin Console"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Super Admin</span>
              </a>
            )}

            <button
              type="button"
              onClick={handleExportCustomersCSV}
              className="px-3 py-2 text-xs font-semibold rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-white border border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer"
              title="Export CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden md:inline">Export CSV</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAddCustomerOpen(true)}
              className="px-3.5 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 transition-all shadow-md shadow-emerald-500/20 flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>Add Customer</span>
            </button>

            <button
              type="button"
              onClick={() => setIsCreateOrderOpen(true)}
              className="px-3.5 py-2 text-xs font-bold rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white transition-all shadow-md shadow-cyan-600/20 flex items-center gap-1.5 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New Order</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (window.confirm("Reset customer & order database to fresh sample dataset?")) {
                  resetToSampleElectroData();
                  toast.success("Reset to factory demo database!");
                }
              }}
              className="p-2 text-xs rounded-xl bg-slate-800/60 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              title="Reset Sample Records"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            {/* Logout button */}
            <button
              type="button"
              onClick={() => {
                logoutStoreAdmin();
                setCurrentAdmin(null);
                toast.info("Signed out of Store Admin");
              }}
              className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 border border-slate-800 transition-colors cursor-pointer"
              title="Sign Out of Store Admin"
            >
              <LogOut className="w-4 h-4" />
            </button>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors ml-1 cursor-pointer"
                title="Close Admin Panel"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </header>

        {/* ── 2. Metric KPI Cards Banner (Shown on subpages) ── */}
        {activeTab !== "dashboard" && (
          <section className="bg-[#0e1422]/60 border-b border-slate-800/60 px-6 py-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="bg-[#121929] border border-slate-800/80 rounded-2xl p-3.5">
                <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                  <span>Total Revenue</span>
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="text-lg font-black text-white font-mono">{money(analytics.totalRevenue)}</div>
                <div className="text-[10px] text-emerald-400 font-medium mt-0.5">+18.4% this month</div>
              </div>

              <div className="bg-[#121929] border border-slate-800/80 rounded-2xl p-3.5">
                <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                  <span>Customers</span>
                  <Users className="w-3.5 h-3.5 text-cyan-400" />
                </div>
                <div className="text-lg font-black text-white font-mono">{analytics.totalCustomers}</div>
                <div className="text-[10px] text-cyan-400 font-medium mt-0.5">{analytics.vipCustomersCount} High Tier VIPs</div>
              </div>

              <div className="bg-[#121929] border border-slate-800/80 rounded-2xl p-3.5">
                <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                  <span>Total Orders</span>
                  <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <div className="text-lg font-black text-white font-mono">{analytics.totalOrders}</div>
                <div className="text-[10px] text-amber-400 font-medium mt-0.5">{analytics.pendingOrders} Active Deliveries</div>
              </div>

              <div className="bg-[#121929] border border-slate-800/80 rounded-2xl p-3.5">
                <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                  <span>Avg Order (AOV)</span>
                  <Award className="w-3.5 h-3.5 text-purple-400" />
                </div>
                <div className="text-lg font-black text-white font-mono">{money(analytics.avgOrderValue)}</div>
                <div className="text-[10px] text-purple-400 font-medium mt-0.5">High basket value</div>
              </div>

              <div className="bg-[#121929] border border-slate-800/80 rounded-2xl p-3.5">
                <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                  <span>Warranties Active</span>
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                </div>
                <div className="text-lg font-black text-white font-mono">14 ProtectPlus</div>
                <div className="text-[10px] text-teal-400 font-medium mt-0.5">Zero claim defaults</div>
              </div>

              <div className="bg-[#121929] border border-slate-800/80 rounded-2xl p-3.5">
                <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                  <span>Delivery Success</span>
                  <Truck className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="text-lg font-black text-white font-mono">98.2%</div>
                <div className="text-[10px] text-slate-400 font-medium mt-0.5">BlueDart &amp; Delhivery</div>
              </div>
            </div>
          </section>
        )}

        {/* ── 3. Navigation Search & Filter Strip (Shown on subpages) ── */}
        {activeTab !== "dashboard" && (
          <div className="border-b border-slate-800/80 px-6 py-2.5 bg-[#0b0f17] flex items-center justify-between gap-4">
            <div className="text-xs font-bold text-slate-300 flex items-center gap-2">
              <span className="text-emerald-400 capitalize">{activeTab} View</span>
              <span className="text-slate-500">·</span>
              <span className="text-slate-400 font-normal">
                {activeTab === "customers" ? `${customers.length} Registered Buyers` : activeTab === "orders" ? `${orders.length} Logged Shipments` : "Store Telemetry"}
              </span>
            </div>

            <div className="relative min-w-[240px] max-w-[340px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={activeTab === "customers" ? "Search customer, email, city..." : "Search orders, tracking, IMEI..."}
                className="w-full bg-[#121929] border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-500 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  ×
                </button>
              )}
            </div>
          </div>
        )}

      {/* ── 4. Main Body Content Based on Active Tab ── */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        
        {/* ============================================================== */}
        {/* TAB 0: STORE EXECUTIVE DASHBOARD                               */}
        {/* ============================================================== */}
        {activeTab === "dashboard" && (
          <StoreAdminDashboard
            analytics={analytics}
            customers={customers}
            orders={orders}
            activity={activity}
            onNavigateTab={setActiveTab}
            onOpenAddCustomer={() => setIsAddCustomerOpen(true)}
            onOpenCreateOrder={() => setIsCreateOrderOpen(true)}
            onExportCSV={handleExportCustomersCSV}
            onResetData={() => {
              if (window.confirm("Reset customer & order database to fresh sample dataset?")) {
                resetToSampleElectroData();
                toast.success("Reset to factory demo database!");
              }
            }}
            onSelectCustomer={(c) => setSelectedCustomer(c)}
          />
        )}

        {/* ============================================================== */}
        {/* TAB A: CUSTOMER DIRECTORY (CUSTOMER DATA & PROFILES)          */}
        {/* ============================================================== */}
        {activeTab === "customers" && (
          <div className="space-y-4">
            
            {/* Filter Pills & Sorting Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#111726]/60 p-3 rounded-2xl border border-slate-800/80">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">Segment:</span>
                {[
                  { id: "all", label: "All Customers" },
                  { id: "vip", label: "💎 VIP Platinum" },
                  { id: "gold", label: "⭐ Gold Member" },
                  { id: "prime", label: "⚡ Prime Buyer" },
                  { id: "new", label: "🆕 New Customer" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTier(t.id)}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      selectedTier === t.id
                        ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                        : "bg-slate-800/50 text-slate-400 hover:text-slate-200 border border-transparent"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-[#121929] border border-slate-700/80 text-slate-200 rounded-xl px-2.5 py-1 text-xs outline-none focus:border-cyan-500"
                >
                  <option value="spend_desc">Highest Lifetime Spend</option>
                  <option value="orders_desc">Most Orders Placed</option>
                  <option value="recent">Recently Joined</option>
                  <option value="name_asc">Name (A–Z)</option>
                </select>
              </div>
            </div>

            {/* Customers Data Grid / Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCustomers.map((cust) => {
                const stats = customerStatsMap[cust.id] || { totalSpend: 0, totalOrders: 0, avgOrder: 0 };
                const isVip = cust.tier.includes("VIP");
                const isGold = cust.tier.includes("Gold");

                return (
                  <div
                    key={cust.id}
                    onClick={() => setSelectedCustomer(cust)}
                    className="group bg-[#111726] hover:bg-[#151d30] border border-slate-800/80 hover:border-cyan-500/50 rounded-2xl p-5 transition-all shadow-lg hover:shadow-cyan-500/5 cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      {/* Customer Top Bar */}
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={cust.avatar}
                            alt={cust.name}
                            className="w-11 h-11 rounded-2xl object-cover border border-slate-700 shadow-sm"
                          />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h3 className="font-extrabold text-sm text-white group-hover:text-cyan-400 transition-colors">
                                {cust.name}
                              </h3>
                              {cust.verified && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" title="Verified Customer" />
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400 block font-mono">{cust.id}</span>
                          </div>
                        </div>

                        {/* Tier Pill */}
                        <span
                          className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                            isVip
                              ? "bg-purple-500/10 text-purple-300 border-purple-500/30"
                              : isGold
                              ? "bg-amber-500/10 text-amber-300 border-amber-500/30"
                              : "bg-cyan-500/10 text-cyan-300 border-cyan-500/30"
                          }`}
                        >
                          {cust.tier}
                        </span>
                      </div>

                      {/* Contact & Location Strip */}
                      <div className="space-y-1 text-xs text-slate-400 mb-4 bg-[#0d121e] p-2.5 rounded-xl border border-slate-800/50">
                        <div className="flex items-center gap-2 truncate">
                          <Mail className="w-3 h-3 text-slate-500 shrink-0" />
                          <span className="truncate">{cust.email}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="w-3 h-3 text-slate-500 shrink-0" />
                          <span>{cust.phone}</span>
                        </div>
                        <div className="flex items-center gap-2 truncate">
                          <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                          <span className="truncate">{cust.address.city}, {cust.address.state}</span>
                        </div>
                      </div>

                      {/* Financial / Order Stats Bar */}
                      <div className="grid grid-cols-3 gap-2 text-center bg-[#0d121e]/80 py-2.5 px-2 rounded-xl border border-slate-800/60 mb-3 font-mono">
                        <div>
                          <div className="text-[10px] text-slate-500 uppercase">Spend</div>
                          <div className="text-xs font-black text-emerald-400">{money(stats.totalSpend)}</div>
                        </div>
                        <div className="border-x border-slate-800">
                          <div className="text-[10px] text-slate-500 uppercase">Orders</div>
                          <div className="text-xs font-black text-white">{stats.totalOrders}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-500 uppercase">AOV</div>
                          <div className="text-xs font-black text-cyan-400">{money(stats.avgOrder)}</div>
                        </div>
                      </div>

                      {/* Preferred categories tags */}
                      <div className="flex flex-wrap gap-1 mb-2">
                        {cust.preferredCategories.map((cat, i) => (
                          <span key={i} className="text-[9.5px] bg-slate-800/80 text-slate-300 px-2 py-0.5 rounded-md font-medium">
                            {cat}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Bottom Action Footer */}
                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                      <span className="text-[11px] text-slate-500">Active {cust.lastActive}</span>
                      <div className="flex items-center gap-1 text-cyan-400 group-hover:translate-x-1 transition-transform font-bold text-xs">
                        <span>View History &amp; Profile</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredCustomers.length === 0 && (
              <div className="text-center py-16 bg-[#111726] rounded-2xl border border-slate-800 text-slate-400">
                <Users className="w-10 h-10 mx-auto text-slate-600 mb-2" />
                <h4 className="font-bold text-base text-white">No customers matched your filter</h4>
                <p className="text-xs text-slate-500 mt-1">Try adjusting the search query or selecting "All Customers"</p>
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB B: ALL ORDERS & PURCHASE HISTORY                           */}
        {/* ============================================================== */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            
            {/* Status Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#111726]/60 p-3 rounded-2xl border border-slate-800/80">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">Status:</span>
                {[
                  { id: "all", label: "All Orders" },
                  { id: "delivered", label: "Delivered" },
                  { id: "in transit", label: "In Transit" },
                  { id: "processing", label: "Processing" },
                  { id: "out for delivery", label: "Out for Delivery" },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setOrderStatusFilter(s.id)}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      orderStatusFilter === s.id
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        : "bg-slate-800/50 text-slate-400 hover:text-slate-200 border border-transparent"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="text-xs text-slate-400">
                Showing <span className="font-bold text-white">{filteredOrders.length}</span> electronics purchases
              </div>
            </div>

            {/* Orders Table */}
            <div className="bg-[#111726] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 bg-[#0d121e] text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                      <th className="py-3 px-4">Order ID &amp; Date</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Electronics Items</th>
                      <th className="py-3 px-4 font-mono">Amount</th>
                      <th className="py-3 px-4">Payment Method</th>
                      <th className="py-3 px-4">Delivery Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-400">
                          <Package className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                          <div className="text-sm font-semibold text-slate-300">No orders recorded yet</div>
                          <div className="text-[11px] text-slate-500">Orders placed by customers will appear here in real-time.</div>
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((ord) => {
                        const isDelivered = ord.shippingStatus === "Delivered";
                        const isTransit = ord.shippingStatus === "In Transit";
                        const isProcessing = ord.shippingStatus === "Processing";

                        return (
                          <tr key={ord.orderId} className="hover:bg-slate-800/40 transition-colors">
                            <td className="py-3 px-4 font-mono">
                              <span className="font-bold text-white block">{ord.orderId}</span>
                              <span className="text-[10px] text-slate-500">{ord.date} · {ord.time}</span>
                            </td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => {
                                  const c = customers.find((x) => x.id === ord.customerId);
                                  if (c) setSelectedCustomer(c);
                                }}
                                className="font-bold text-cyan-400 hover:underline block text-left"
                              >
                                {ord.customerName}
                              </button>
                              <span className="text-[10px] text-slate-500 font-mono">{ord.customerId}</span>
                            </td>
                            <td className="py-3 px-4 max-w-[280px]">
                              <div className="space-y-1">
                                {ord.items.map((it, idx) => (
                                  <div key={idx} className="flex items-center gap-1.5 truncate">
                                    <span className="text-[10px] font-bold px-1 rounded bg-slate-800 text-slate-300 font-mono">
                                      {it.qty}x
                                    </span>
                                    <span className="truncate text-slate-200">{it.name}</span>
                                  </div>
                                ))}
                              </div>
                            </td>
                            <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                              {money(ord.totalAmount)}
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-slate-300 block">{ord.paymentMethod}</span>
                              <span className="text-[10px] text-emerald-400 font-medium">✓ {ord.paymentStatus}</span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                    isDelivered
                                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                                      : isTransit
                                      ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/30"
                                      : isProcessing
                                      ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                                      : "bg-purple-500/10 text-purple-400 border-purple-500/30"
                                  }`}
                                >
                                  {ord.shippingStatus}
                                </span>
                                
                                {/* Quick Inline Status Changer */}
                                <select
                                  value={ord.shippingStatus}
                                  onChange={(e) => handleUpdateStatus(ord.orderId, e.target.value)}
                                  className="bg-[#0b0f17] border border-slate-700 text-slate-300 rounded px-1.5 py-0.5 text-[10px] outline-none"
                                >
                                  <option value="Processing">Processing</option>
                                  <option value="In Transit">In Transit</option>
                                  <option value="Out for Delivery">Out for Delivery</option>
                                  <option value="Delivered">Delivered</option>
                                  <option value="Cancelled">Cancelled</option>
                                </select>
                              </div>
                              {ord.trackingNumber && (
                                <span className="text-[10px] text-slate-500 block font-mono mt-0.5">
                                  {ord.trackingCarrier}: {ord.trackingNumber}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => setSelectedInvoiceOrder(ord)}
                                className="px-2.5 py-1 text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-cyan-400 rounded-lg border border-slate-700 transition-colors inline-flex items-center gap-1"
                              >
                                <FileText className="w-3 h-3" />
                                <span>Tax Invoice</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB C: LIVE ACTIVITY STREAM                                    */}
        {/* ============================================================== */}
        {activeTab === "activity" && (
          <div className="max-w-4xl mx-auto space-y-4">
            <div className="bg-[#111726] border border-slate-800 rounded-2xl p-6">
              <h3 className="font-extrabold text-base text-white mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4 text-amber-400" />
                Store Activity &amp; Customer Interactions Stream
              </h3>

              <div className="space-y-4">
                {activity.map((act) => (
                  <div key={act.id} className="flex items-start gap-3 p-3.5 rounded-xl bg-[#0d121e] border border-slate-800/80">
                    <div className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center text-cyan-400 shrink-0 font-bold text-xs mt-0.5">
                      ⚡
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-extrabold text-white">{act.customerName}</span>
                        <span className="text-slate-500 text-[10px] font-mono">{act.timestamp}</span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{act.details}</p>
                      <span className="text-[10px] text-slate-500 font-mono mt-1 block uppercase tracking-wider">
                        Event: {act.action}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB D: WARRANTY & DEVICE REGISTRY                             */}
        {/* ============================================================== */}
        {activeTab === "warranties" && (
          <div className="space-y-4 max-w-5xl mx-auto">
            <div className="bg-[#111726] border border-slate-800 rounded-3xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-teal-400" />
                    ProtectPlus Active Warranty Ledger
                  </h3>
                  <p className="text-xs text-slate-400">
                    Devices registered with active multi-year coverage and zero default claims
                  </p>
                </div>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-teal-500/15 text-teal-300 border border-teal-500/30">
                  14 Devices Covered
                </span>
              </div>

              <div className="space-y-2.5">
                {customers.flatMap((c) =>
                  (c.devicesRegistered || []).map((dev, idx) => (
                    <div
                      key={`${c.id}-${idx}`}
                      className="p-3.5 bg-[#0d121e] border border-slate-800 rounded-2xl flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center font-bold">
                          🛡️
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white">{dev.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            Serial: {dev.serial || dev.imei} · Registered to: {c.name}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          Active until {dev.warrantyUntil}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB E: SALES ANALYTICS & REVENUE                               */}
        {/* ============================================================== */}
        {activeTab === "analytics" && (
          <div className="space-y-5 max-w-5xl mx-auto">
            <div className="bg-[#111726] border border-slate-800 rounded-3xl p-6">
              <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                Sales &amp; Catalog Insights
              </h3>
              <p className="text-xs text-slate-400 mb-6">
                Category performance, average basket value, and logistics turn-around
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-[#0d121e] rounded-2xl border border-slate-800">
                  <span className="text-xs text-slate-400">Total Store Revenue</span>
                  <div className="text-xl font-black text-white font-mono mt-1">₹24,39,198</div>
                  <span className="text-[10px] text-emerald-400 font-medium">+18.4% monthly velocity</span>
                </div>
                <div className="p-4 bg-[#0d121e] rounded-2xl border border-slate-800">
                  <span className="text-xs text-slate-400">Average Order Value</span>
                  <div className="text-xl font-black text-white font-mono mt-1">₹3,04,900</div>
                  <span className="text-[10px] text-purple-400 font-medium">Premium electronics basket</span>
                </div>
                <div className="p-4 bg-[#0d121e] rounded-2xl border border-slate-800">
                  <span className="text-xs text-slate-400">Delivery Success Rate</span>
                  <div className="text-xl font-black text-white font-mono mt-1">98.2%</div>
                  <span className="text-[10px] text-cyan-400 font-medium">BlueDart &amp; Delhivery</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB F: STORE SETTINGS                                          */}
        {/* ============================================================== */}
        {activeTab === "settings" && (
          <div className="max-w-4xl mx-auto space-y-4">
            <div className="bg-[#111726] border border-slate-800 rounded-3xl p-6 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Store className="w-5 h-5 text-cyan-400" />
                Store Operations Settings
              </h3>
              <p className="text-xs text-slate-400">
                Configure store identity, fulfillment partners, and customer notifications
              </p>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 bg-[#0d121e] rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-white">Store Identity</div>
                    <div className="text-slate-400">Voltix Electronics Flagship Marketplace</div>
                  </div>
                  <span className="text-emerald-400 font-mono">Live</span>
                </div>

                <div className="p-3.5 bg-[#0d121e] rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-white">Logistics Couriers</div>
                    <div className="text-slate-400">BlueDart Air Express &amp; Delhivery Surface</div>
                  </div>
                  <span className="text-cyan-400 font-mono">Connected</span>
                </div>

                <div className="p-3.5 bg-[#0d121e] rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-white">Warranty Protocol</div>
                    <div className="text-slate-400">ProtectPlus 2-Year Extended Device Coverage</div>
                  </div>
                  <span className="text-teal-400 font-mono">Active</span>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>
      </div>

      {/* ========================================================================= */}
      {/* 5. CUSTOMER DETAIL DEEP-DIVE MODAL (COMPREHENSIVE DATA & ORDER HISTORY)   */}
      {/* ========================================================================= */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-[#0e1422] border border-slate-700/80 w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="bg-[#121929] border-b border-slate-800 px-6 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <img
                  src={selectedCustomer.avatar}
                  alt={selectedCustomer.name}
                  className="w-12 h-12 rounded-2xl object-cover border border-slate-700 shadow-md"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-black text-white">{selectedCustomer.name}</h2>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/30">
                      {selectedCustomer.tier}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-mono">
                    ID: {selectedCustomer.id} · Member since {selectedCustomer.joinedDate}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="w-9 h-9 rounded-xl border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-slate-300">
              
              {/* Row 1: Contact Details & Location Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-[#111726] p-3.5 rounded-2xl border border-slate-800 space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Contact Information</span>
                  <div className="font-semibold text-white">{selectedCustomer.email}</div>
                  <div className="text-slate-400">{selectedCustomer.phone}</div>
                </div>

                <div className="bg-[#111726] p-3.5 rounded-2xl border border-slate-800 space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Primary Delivery Address</span>
                  <div className="text-slate-200">{selectedCustomer.address.street}</div>
                  <div className="text-slate-400">{selectedCustomer.address.city}, {selectedCustomer.address.state} - {selectedCustomer.address.pincode}</div>
                </div>

                <div className="bg-[#111726] p-3.5 rounded-2xl border border-slate-800 space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Loyalty &amp; Spending</span>
                  <div className="text-emerald-400 font-black font-mono text-base">
                    {money(customerStatsMap[selectedCustomer.id]?.totalSpend || 0)}
                  </div>
                  <div className="text-cyan-400 text-[11px] font-medium">
                    ★ {selectedCustomer.loyaltyPoints} Tech SuperCoins
                  </div>
                </div>
              </div>

              {/* Row 2: Customer's Orders & Purchase History */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-emerald-400" />
                    Complete Purchase &amp; Order History ({orders.filter((o) => o.customerId === selectedCustomer.id).length})
                  </h3>
                  <span className="text-[11px] text-slate-400">All serial numbers &amp; invoices recorded</span>
                </div>

                <div className="space-y-3">
                  {orders.filter((o) => o.customerId === selectedCustomer.id).length === 0 ? (
                    <div className="p-4 rounded-xl bg-[#0d121e] border border-slate-800 text-center text-xs text-slate-400">
                      No purchase history recorded for this customer yet.
                    </div>
                  ) : (
                    orders
                      .filter((o) => o.customerId === selectedCustomer.id)
                      .map((ord) => (
                      <div
                        key={ord.orderId}
                        className="bg-[#111726] border border-slate-800 rounded-2xl p-4 space-y-3 hover:border-slate-700 transition-colors"
                      >
                        {/* Order Header */}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
                          <div className="flex items-center gap-2 font-mono">
                            <span className="font-extrabold text-white text-sm">{ord.orderId}</span>
                            <span className="text-slate-500">· {ord.date} {ord.time}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                              {ord.shippingStatus}
                            </span>
                            <button
                              type="button"
                              onClick={() => setSelectedInvoiceOrder(ord)}
                              className="px-2 py-1 text-[10px] font-bold bg-slate-800 hover:bg-slate-700 text-cyan-400 rounded-lg transition-colors flex items-center gap-1"
                            >
                              <Printer className="w-3 h-3" />
                              <span>View Tax Invoice</span>
                            </button>
                          </div>
                        </div>

                        {/* Order Item Details */}
                        <div className="space-y-2">
                          {ord.items.map((it, idx) => (
                            <div key={idx} className="flex items-center justify-between gap-3 bg-[#0d121e] p-2.5 rounded-xl border border-slate-800/50">
                              <div className="flex items-center gap-3">
                                {it.image ? (
                                  <img src={it.image} alt={it.name} className="w-9 h-9 rounded-lg object-cover border border-slate-700" />
                                ) : (
                                  <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400 font-bold">
                                    📱
                                  </div>
                                )}
                                <div>
                                  <div className="font-bold text-slate-100">{it.name}</div>
                                  <div className="text-[10px] text-slate-400 font-mono">
                                    SN / IMEI: {it.serial || "Registered on system"} · {it.warranty || "1-Yr Warranty"}
                                  </div>
                                </div>
                              </div>
                              <div className="text-right font-mono">
                                <div className="font-black text-white">{money(it.price * it.qty)}</div>
                                <div className="text-[10px] text-slate-500">{it.qty} unit(s)</div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Order Footer & Tracking */}
                        <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 pt-1 font-mono">
                          <div>
                            Payment: <span className="text-white font-semibold">{ord.paymentMethod}</span> ({ord.paymentStatus})
                          </div>
                          <div>
                            Total Amount: <span className="text-emerald-400 font-extrabold text-sm">{money(ord.totalAmount)}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Row 3: Registered Devices & ProtectPlus Warranty */}
              <div className="bg-[#111726] border border-slate-800 rounded-2xl p-4 space-y-2.5">
                <h4 className="font-extrabold text-xs text-white flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                  Active Registered Devices &amp; Extended Warranties
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedCustomer.devicesRegistered?.map((dev, i) => (
                    <div key={i} className="p-2.5 rounded-xl bg-[#0d121e] border border-slate-800 text-xs">
                      <div className="font-bold text-white">{dev.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        Serial: {dev.serial || dev.imei}
                      </div>
                      <div className="text-[10px] text-teal-400 font-medium mt-0.5">
                        Warranty Active Until: {dev.warrantyUntil}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Row 4: Admin Internal Notes */}
              <div className="bg-[#111726] border border-slate-800 rounded-2xl p-4 space-y-3">
                <h4 className="font-extrabold text-xs text-white flex items-center gap-2">
                  <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                  Store Internal Notes &amp; Preferences
                </h4>

                <div className="space-y-2">
                  {selectedCustomer.notes?.map((n) => (
                    <div key={n.id} className="p-2.5 rounded-xl bg-[#0d121e] border border-slate-800/80 text-xs">
                      <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                        <span className="font-bold text-slate-400">{n.author}</span>
                        <span>{n.date}</span>
                      </div>
                      <p className="text-slate-300">{n.text}</p>
                    </div>
                  ))}
                </div>

                {/* Add Note Form */}
                <form onSubmit={handleAddNote} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder="Add private staff note regarding customer preferences..."
                    className="flex-1 bg-[#0d121e] border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Send className="w-3 h-3" />
                    <span>Add Note</span>
                  </button>
                </form>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="bg-[#121929] border-t border-slate-800 px-6 py-3.5 flex items-center justify-between text-xs text-slate-400">
              <span className="text-[11px]">Last active {selectedCustomer.lastActive}</span>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold cursor-pointer"
              >
                Close Customer Profile
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. TAX INVOICE VIEWER MODAL (PRINTABLE / REALISTIC ELECTRONIC GST BILL)   */}
      {/* ========================================================================= */}
      {selectedInvoiceOrder && (
        <div className="fixed inset-0 z-[220] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white text-slate-900 border border-slate-300 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col my-8">
            
            {/* Top Toolbar */}
            <div className="bg-slate-100 border-b border-slate-200 px-6 py-3 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600">Electronic Tax Invoice · GST Compliant</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 text-xs font-bold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Invoice</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedInvoiceOrder(null)}
                  className="w-8 h-8 rounded-lg border border-slate-300 flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Invoice Printable Area */}
            <div className="p-8 space-y-6 text-xs text-slate-800 font-sans">
              
              {/* Invoice Header */}
              <div className="flex items-start justify-between border-b border-slate-200 pb-5">
                <div>
                  <h2 className="text-2xl font-black tracking-tight text-slate-950 font-serif">VOLTIX ELECTRONICS</h2>
                  <p className="text-[11px] text-slate-500 mt-0.5">Authorized Apple, Sony &amp; Samsung Commercial Partner</p>
                  <p className="text-[11px] text-slate-500">GSTIN: 27AABCU9603R1ZM · CIN: U72900MH2021PTC362810</p>
                  <p className="text-[11px] text-slate-500">Express Gadget Distribution Hub, Andheri East, Mumbai 400069</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-black font-mono text-emerald-700">TAX INVOICE</div>
                  <div className="text-xs font-mono font-bold text-slate-700">{selectedInvoiceOrder.invoiceNumber || "INV-ELX-9901"}</div>
                  <div className="text-[11px] text-slate-500 mt-1">Date: {selectedInvoiceOrder.date}</div>
                  <div className="text-[11px] text-slate-500">Order ID: #{selectedInvoiceOrder.orderId}</div>
                </div>
              </div>

              {/* Billed To / Shipped To */}
              <div className="grid grid-cols-2 gap-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Billed To (Customer):</div>
                  <div className="font-extrabold text-sm text-slate-900">{selectedInvoiceOrder.customerName}</div>
                  <div className="text-slate-600 mt-0.5">{selectedInvoiceOrder.deliveryAddress}</div>
                  <div className="text-slate-600 text-[11px] mt-1">Customer ID: {selectedInvoiceOrder.customerId}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Dispatch Details:</div>
                  <div className="text-slate-700">Courier: <span className="font-bold">{selectedInvoiceOrder.trackingCarrier || "BlueDart Express"}</span></div>
                  <div className="text-slate-700">Tracking: <span className="font-mono font-bold text-emerald-700">{selectedInvoiceOrder.trackingNumber || "N/A"}</span></div>
                  <div className="text-slate-700">Payment: <span className="font-bold">{selectedInvoiceOrder.paymentMethod}</span></div>
                </div>
              </div>

              {/* Items Table */}
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-300 text-slate-600 uppercase text-[10px] font-bold">
                    <th className="py-2">Item Description</th>
                    <th className="py-2">HSN</th>
                    <th className="py-2 text-center">Qty</th>
                    <th className="py-2 text-right">Unit Rate</th>
                    <th className="py-2 text-right">Total Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {selectedInvoiceOrder.items?.map((it, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5">
                        <span className="font-bold text-slate-900 block">{it.name}</span>
                        <span className="text-[10px] text-slate-500 font-mono">Serial: {it.serial || "Recorded on Central Warranty Server"}</span>
                      </td>
                      <td className="py-2.5 text-slate-500 font-mono">8528</td>
                      <td className="py-2.5 text-center font-mono">{it.qty}</td>
                      <td className="py-2.5 text-right font-mono">{money(it.price)}</td>
                      <td className="py-2.5 text-right font-mono font-bold">{money(it.price * it.qty)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Totals Calculation */}
              <div className="border-t-2 border-slate-300 pt-3 flex justify-end">
                <div className="w-64 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Taxable Subtotal:</span>
                    <span className="font-mono font-semibold">{money(selectedInvoiceOrder.subtotal || selectedInvoiceOrder.totalAmount * 0.82)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>CGST + SGST (18%):</span>
                    <span className="font-mono font-semibold">{money(selectedInvoiceOrder.gst || selectedInvoiceOrder.totalAmount * 0.18)}</span>
                  </div>
                  {selectedInvoiceOrder.discount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Store Promo Discount:</span>
                      <span className="font-mono font-bold">- {money(selectedInvoiceOrder.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-black border-t border-slate-300 pt-2 text-slate-950">
                    <span>Net Total:</span>
                    <span className="font-mono text-emerald-700">{money(selectedInvoiceOrder.totalAmount)}</span>
                  </div>
                </div>
              </div>

              {/* Invoice Footer Seal */}
              <div className="border-t border-slate-200 pt-4 flex items-center justify-between text-[10px] text-slate-500">
                <div>
                  <p className="font-bold text-slate-700">Warranty &amp; Service Terms:</p>
                  <p>1-Year Official Warranty. Extended ProtectPlus claimable at any authorized brand service centre.</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-700">For Voltix Electronics Ltd.</p>
                  <p className="font-serif italic mt-1 text-slate-600">[Digitally Signed &amp; Certified]</p>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. ADD NEW CUSTOMER MODAL                                                 */}
      {/* ========================================================================= */}
      {isAddCustomerOpen && (
        <AddCustomerModal
          onClose={() => setIsAddCustomerOpen(false)}
          onAdd={(data) => {
            addElectroCustomer(data);
            setIsAddCustomerOpen(false);
            toast.success(`Customer ${data.name} added to directory!`);
          }}
        />
      )}

      {/* ========================================================================= */}
      {/* 8. CREATE NEW ORDER MODAL                                                 */}
      {/* ========================================================================= */}
      {isCreateOrderOpen && (
        <CreateOrderModal
          customers={customers}
          onClose={() => setIsCreateOrderOpen(false)}
          onAdd={(data) => {
            addElectroOrder(data);
            setIsCreateOrderOpen(false);
            toast.success(`Order created and recorded in customer history!`);
          }}
        />
      )}

    </div>
  );
}

// ----------------- Helper Subcomponents -----------------

function AddCustomerModal({ onClose, onAdd }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    tier: "New Customer",
    street: "",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400001",
    preferredCategories: "Smartphones, Audio",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) {
      toast.error("Please fill required fields (Name & Email)");
      return;
    }
    onAdd({
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      tier: formData.tier,
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80",
      verified: true,
      address: {
        street: formData.street.trim() || "Commercial District",
        city: formData.city.trim(),
        state: formData.state.trim(),
        pincode: formData.pincode.trim(),
        country: "India",
      },
      preferredCategories: formData.preferredCategories.split(",").map((s) => s.trim()).filter(Boolean),
    });
  };

  return (
    <div className="fixed inset-0 z-[230] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#111726] border border-slate-700 w-full max-w-lg rounded-3xl p-6 shadow-2xl text-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="font-extrabold text-base text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-cyan-400" />
            Add Electronics Store Customer
          </h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 font-bold mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Sameer Khanna"
                className="w-full bg-[#0d121e] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-bold mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="sameer@example.com"
                className="w-full bg-[#0d121e] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 font-bold mb-1">Phone Number</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98200 12345"
                className="w-full bg-[#0d121e] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-bold mb-1">Customer Tier</label>
              <select
                value={formData.tier}
                onChange={(e) => setFormData({ ...formData, tier: e.target.value })}
                className="w-full bg-[#0d121e] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-500"
              >
                <option value="New Customer">New Customer</option>
                <option value="Prime Buyer">Prime Buyer</option>
                <option value="Gold Member">Gold Member</option>
                <option value="VIP Platinum">VIP Platinum</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-400 font-bold mb-1">Street Address</label>
            <input
              type="text"
              value={formData.street}
              onChange={(e) => setFormData({ ...formData, street: e.target.value })}
              placeholder="Apartment, building, street..."
              className="w-full bg-[#0d121e] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-400 font-bold mb-1">City</label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full bg-[#0d121e] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-bold mb-1">State</label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="w-full bg-[#0d121e] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-bold mb-1">Pincode</label>
              <input
                type="text"
                value={formData.pincode}
                onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                className="w-full bg-[#0d121e] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold shadow-md cursor-pointer"
            >
              Save Customer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CreateOrderModal({ customers, onClose, onAdd }) {
  const [selectedCustId, setSelectedCustId] = useState(customers[0]?.id || "");
  const [productPreset, setProductPreset] = useState("apple-iphone-15");
  const [customPrice, setCustomPrice] = useState(134900);
  const [paymentMethod, setPaymentMethod] = useState("HDFC No-Cost EMI (12M)");
  const [shippingStatus, setShippingStatus] = useState("Processing");

  const PRESETS = [
    { id: "apple-iphone-15", name: "Apple iPhone 15 Pro (128GB Natural Titanium)", category: "Smartphones", price: 134900, image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=400&q=75" },
    { id: "sony-bravia-oled", name: "Sony Bravia 55\" 4K Google TV OLED", category: "Televisions", price: 139990, image: "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=400&q=75" },
    { id: "macbook-air-m3", name: "Apple MacBook Air 13\" M3 (16GB RAM, 512GB)", category: "Laptops", price: 134900, image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=400&q=75" },
    { id: "dyson-purifier", name: "Dyson Pure Cool Air Purifier Tower", category: "Appliances", price: 39900, image: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=400&q=75" },
    { id: "bose-headphones", name: "Bose QuietComfort Ultra Wireless Headphones", category: "Audio", price: 35900, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=75" },
  ];

  const handleSelectPreset = (e) => {
    const val = e.target.value;
    setProductPreset(val);
    const item = PRESETS.find((p) => p.id === val);
    if (item) setCustomPrice(item.price);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cust = customers.find((c) => c.id === selectedCustId);
    if (!cust) return;

    const item = PRESETS.find((p) => p.id === productPreset) || PRESETS[0];

    onAdd({
      customerId: cust.id,
      customerName: cust.name,
      customerEmail: cust.email,
      store: "Voltix Electronics Flagship",
      items: [
        {
          id: item.id,
          name: item.name,
          category: item.category,
          price: Number(customPrice),
          qty: 1,
          image: item.image,
          serial: `SN-VOLT-${Math.floor(10000 + Math.random() * 90000)}`,
          warranty: "1 Year Comprehensive Brand Warranty + ProtectPlus"
        }
      ],
      subtotal: Number(customPrice),
      gst: Math.round(Number(customPrice) * 0.18),
      totalAmount: Number(customPrice),
      paymentMethod,
      paymentStatus: "Paid",
      shippingStatus,
      trackingCarrier: "BlueDart Express",
      trackingNumber: `BD-${Math.floor(10000000 + Math.random() * 90000000)}`,
      deliveryAddress: `${cust.address.street}, ${cust.address.city} ${cust.address.pincode}`,
    });
  };

  return (
    <div className="fixed inset-0 z-[230] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#111726] border border-slate-700 w-full max-w-lg rounded-3xl p-6 shadow-2xl text-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="font-extrabold text-base text-white flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-emerald-400" />
            Create Customer Order
          </h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-slate-400 font-bold mb-1">Select Customer</label>
            <select
              value={selectedCustId}
              onChange={(e) => setSelectedCustId(e.target.value)}
              className="w-full bg-[#0d121e] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-500 font-medium"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.email}) · {c.address.city}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-400 font-bold mb-1">Electronics Item</label>
            <select
              value={productPreset}
              onChange={handleSelectPreset}
              className="w-full bg-[#0d121e] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-500 font-medium"
            >
              {PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — ₹{p.price.toLocaleString("en-IN")}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 font-bold mb-1">Price (₹ INR)</label>
              <input
                type="number"
                value={customPrice}
                onChange={(e) => setCustomPrice(e.target.value)}
                className="w-full bg-[#0d121e] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-bold mb-1">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full bg-[#0d121e] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-500"
              >
                <option value="HDFC No-Cost EMI (12M)">HDFC No-Cost EMI (12M)</option>
                <option value="UPI Instant (GPay / PhonePe)">UPI Instant (GPay / PhonePe)</option>
                <option value="Credit Card (Visa / Amex)">Credit Card (Visa / Amex)</option>
                <option value="Cash on Delivery">Cash on Delivery</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-400 font-bold mb-1">Initial Shipping Status</label>
            <select
              value={shippingStatus}
              onChange={(e) => setShippingStatus(e.target.value)}
              className="w-full bg-[#0d121e] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-500"
            >
              <option value="Processing">Processing</option>
              <option value="In Transit">In Transit</option>
              <option value="Out for Delivery">Out for Delivery</option>
              <option value="Delivered">Delivered</option>
            </select>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold shadow-md cursor-pointer"
            >
              Create Order
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
