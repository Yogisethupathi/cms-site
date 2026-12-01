import React, { useState, useEffect, useMemo } from "react";
import {
  Globe,
  CheckCircle2,
  ShoppingCart,
  Clock,
  Layers,
  AlertTriangle,
  Users,
  TrendingUp,
  Activity,
  Plus,
  ArrowRight,
  ExternalLink,
  RefreshCw,
  UtensilsCrossed,
  ShieldCheck,
  Zap,
  Package,
  Layout,
  HardDrive,
  Pencil,
  Eye,
  PieChart,
  BarChart3,
  ArrowUpRight,
  ShoppingBag,
  Boxes,
  Tag,
  Sparkles,
} from "lucide-react";
import {
  getStoredProducts,
  calculateUnifiedStockMetrics,
  subscribeProductStock,
} from "@shared/utils/unifiedStockData.js";
import { ScrollLetterReveal } from "@shared/scrollcraft";
import RevenueChart from "./RevenueChart.jsx";
import { AdminNoDataElement } from "./AdminStateNotice.jsx";

const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export default function CMSDashboardOverview({
  websites = [],
  orders = [],
  enquiries = [],
  products = [],
  userSites = [],
  currentUser,
  onOpenAddModal,
  onSelectWebsite,
  onSelectView,
  onSyncWebsite,
  onOpenEditor,
  onOpenLivePreview,
  darkMode = false,
}) {
  const isSuperAdmin = currentUser?.role === "super_admin";

  // Reactive unified products state (backed strictly by props / API)
  const [activeProducts, setActiveProducts] = useState(() =>
    Array.isArray(products) ? products : []
  );

  // Cross-component and storage subscription
  useEffect(() => {
    const unsubscribe = subscribeProductStock((updatedList) => {
      if (Array.isArray(updatedList)) setActiveProducts(updatedList);
    });
    return unsubscribe;
  }, []);

  // Update when prop changes
  useEffect(() => {
    setActiveProducts(Array.isArray(products) ? products : []);
  }, [products]);

  // Unified single-source-of-truth metrics
  const unifiedStock = useMemo(() => {
    return calculateUnifiedStockMetrics(activeProducts);
  }, [activeProducts]);

  // Dimension controls: "status" | "category" | "storefront"
  const [pieMode, setPieMode] = useState("status");
  // Basis control: "skus" | "units" (unifies SKU proportion vs unit proportion)
  const [metricBasis, setMetricBasis] = useState("skus");
  const [hoveredSliceIndex, setHoveredSliceIndex] = useState(null);

  // Overall websites and orders metrics
  const totalWebsites = websites.length;
  const activeWebsites = websites.filter(
    (w) => w.connectionStatus === "connected"
  ).length;

  const totalOrders = orders.length;
  const totalEnquiries = enquiries.length;
  const totalUserSites = userSites.length;

  // ─────────────────────────────────────────────────────────────
  // PIE CHART DATASET BUILDER (By Status / Category / Storefront)
  // ─────────────────────────────────────────────────────────────
  const pieDataset = useMemo(() => {
    if (pieMode === "status") {
      return [
        {
          id: "in_stock",
          label: "In Stock (Healthy)",
          skus: unifiedStock.inStockCount,
          units: unifiedStock.inStockUnits,
          color: "#10b981", // emerald-500
          bgColor: "bg-emerald-50",
          textColor: "text-emerald-700",
          borderColor: "border-emerald-200",
          desc: "Inventory levels above reorder thresholds",
        },
        {
          id: "low_stock",
          label: "Low Stock Alert",
          skus: unifiedStock.lowStockCount,
          units: unifiedStock.lowStockUnits,
          color: "#f59e0b", // amber-500
          bgColor: "bg-amber-50",
          textColor: "text-amber-700",
          borderColor: "border-amber-200",
          desc: "SKUs below minimum safety buffer",
        },
        {
          id: "out_of_stock",
          label: "Out of Stock (Depleted)",
          skus: unifiedStock.outOfStockCount,
          units: unifiedStock.outOfStockUnits,
          color: "#f43f5e", // rose-500
          bgColor: "bg-rose-50",
          textColor: "text-rose-700",
          borderColor: "border-rose-200",
          desc: "Depleted inventory requiring replenishment",
        },
      ];
    }

    if (pieMode === "category") {
      const categoryMap = {};
      const colors = [
        "#2563eb", // blue-600
        "#0284c7", // sky-600
        "#7c3aed", // purple-600
        "#e11d48", // rose-600
        "#f59e0b", // amber-500
        "#059669", // emerald-600
        "#d97706", // amber-600
        "#4f46e5", // indigo-600
      ];

      activeProducts.forEach((prod) => {
        const cat = prod.category || "General";
        if (!categoryMap[cat]) {
          categoryMap[cat] = {
            id: cat,
            label: cat,
            skus: 0,
            units: 0,
            desc: `${prod.websiteName || "Store"} SKU catalog`,
          };
        }
        categoryMap[cat].skus += 1;
        categoryMap[cat].units += Number(prod.stock) || 0;
      });

      return Object.values(categoryMap).map((cat, idx) => ({
        ...cat,
        color: colors[idx % colors.length],
        bgColor: "bg-slate-50",
        textColor: "text-slate-800",
        borderColor: "border-slate-200",
      }));
    }

    // pieMode === "storefront"
    const storeMap = {};
    const storeColors = [
      "#2563eb", // Voltix (blue)
      "#e11d48", // Princess Jewels (rose)
      "#f59e0b", // Rameshwaram Cafe (amber)
      "#059669", // Punjab Grill (emerald)
      "#7c3aed", // Home Essentials (purple)
    ];

    activeProducts.forEach((prod) => {
      const storeName = prod.websiteName || "Unassigned Store";
      if (!storeMap[storeName]) {
        storeMap[storeName] = {
          id: prod.websiteId || storeName,
          label: storeName,
          skus: 0,
          units: 0,
          desc: "Storefront catalog allocation",
        };
      }
      storeMap[storeName].skus += 1;
      storeMap[storeName].units += Number(prod.stock) || 0;
    });

    return Object.values(storeMap).map((store, idx) => ({
      ...store,
      color: storeColors[idx % storeColors.length],
      bgColor: "bg-slate-50",
      textColor: "text-slate-800",
      borderColor: "border-slate-200",
    }));
  }, [pieMode, unifiedStock, activeProducts]);

  // Donut SVG geometry calculations
  const donutRadius = 72;
  const donutCircumference = 2 * Math.PI * donutRadius; // ~452.39

  // Calculate divisor and slice shares based on metricBasis (SKUs vs Units)
  const totalDivisor = useMemo(() => {
    if (metricBasis === "units") {
      const sum = pieDataset.reduce((acc, d) => acc + d.units, 0);
      return Math.max(1, sum);
    }
    const sum = pieDataset.reduce((acc, d) => acc + d.skus, 0);
    return Math.max(1, sum);
  }, [metricBasis, pieDataset]);

  let accumulatedPercent = 0;
  const pieSlices = pieDataset.map((item) => {
    const value = metricBasis === "units" ? item.units : item.skus;
    const share = (value / totalDivisor) * 100;
    const strokeDasharray = `${(share / 100) * donutCircumference} ${donutCircumference}`;
    const strokeDashoffset = -((accumulatedPercent / 100) * donutCircumference);
    accumulatedPercent += share;
    return {
      ...item,
      share: share.toFixed(1),
      strokeDasharray,
      strokeDashoffset,
    };
  });

  // Recent orders (last 4)
  const recentOrders = useMemo(() => {
    return [...orders]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 4);
  }, [orders]);

  // Recent enquiries / reservations (last 4)
  const recentEnquiries = useMemo(() => {
    return [...enquiries]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 4);
  }, [enquiries]);

  // Low stock alert items (up to 4)
  const alertProducts = useMemo(() => {
    return [...activeProducts]
      .filter((p) => p.status === "low_stock" || p.status === "out_of_stock")
      .slice(0, 4);
  }, [activeProducts]);

  return (
    <div className="space-y-6">
      {/* ── 1. HEADER BANNER (Claymorphism & Anti-AI Slop) ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
        <div>
          <div className="flex items-center gap-2">
            <ScrollLetterReveal
              as="h1"
              text="Platform Operational Dashboard"
              className="text-xl sm:text-[22px] font-semibold tracking-tight text-[#0f172a]"
              mode="words"
            />
          </div>
          <ScrollLetterReveal
            as="p"
            text="Real-time unified multi-tenant monitoring across connected CMS websites, product catalog inventories, and orders."
            className="text-xs text-[#64748b] mt-0.5"
            delayMs={80}
            mode="words"
          />
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {isSuperAdmin && onOpenAddModal && (
            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-2 px-3.5 py-2 clay-btn-primary text-xs font-medium cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-white" />
              <span>Add CMS Website</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onSelectView("products")}
            className="inline-flex items-center gap-2 px-3.5 py-2 clay-btn text-[#0f172a] text-xs font-medium cursor-pointer"
          >
            <Package className="w-3.5 h-3.5 text-[#0f172a]" />
            <span>Manage Inventory</span>
          </button>
        </div>
      </div>

      {/* ── 2. TOP KPI CARDS (Tactile Clay Cards with Dual Bevel Shadows - No Unwanted Circle Boxes) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* Card 1: CMS Websites */}
        <div
          onClick={() => onSelectView("websites")}
          className="p-4 sm:p-4.5 clay-card clay-card-interactive group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748b]">
              CMS Websites
            </span>
            <Globe className="w-4 h-4 text-[#64748b] group-hover:text-[#0f172a] transition-colors" />
          </div>
          <div className="text-[28px] font-semibold tracking-tight text-[#0f172a] font-mono-numbers mt-2 leading-none">
            {totalWebsites}
          </div>
          <div className="text-[11px] text-[#2e7d32] font-medium mt-2.5 flex items-center gap-1">
            <ArrowUpRight className="w-3 h-3" />
            <span>{activeWebsites} online & synced</span>
          </div>
        </div>

        {/* Card 2: My Websites */}
        <div
          onClick={() => onSelectView("my-websites")}
          className="p-4 sm:p-4.5 clay-card clay-card-interactive group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748b]">
              Store Workspaces
            </span>
            <Layout className="w-4 h-4 text-[#64748b] group-hover:text-[#0f172a] transition-colors" />
          </div>
          <div className="text-[28px] font-semibold tracking-tight text-[#0f172a] font-mono-numbers mt-2 leading-none">
            {totalUserSites}
          </div>
          <div className="text-[11px] text-[#64748b] font-normal mt-2.5">
            Studio workspaces
          </div>
        </div>

        {/* Card 3: Total Orders */}
        <div
          onClick={() => onSelectView("orders")}
          className="p-4 sm:p-4.5 clay-card clay-card-interactive group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748b]">
              Total Orders
            </span>
            <ShoppingCart className="w-4 h-4 text-[#64748b] group-hover:text-[#0f172a] transition-colors" />
          </div>
          <div className="text-[28px] font-semibold tracking-tight text-[#0f172a] font-mono-numbers mt-2 leading-none">
            {totalOrders}
          </div>
          <div className="text-[11px] text-[#2e7d32] font-medium mt-2.5 flex items-center gap-1">
            <ArrowUpRight className="w-3 h-3" />
            <span>Across store gateways</span>
          </div>
        </div>

        {/* Card 4: Products & Stock (UNIFIED METRICS) */}
        <div
          onClick={() => onSelectView("products")}
          className="p-4 sm:p-4.5 clay-card clay-card-interactive group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748b]">
              Catalog & Stock
            </span>
            <Package className="w-4 h-4 text-[#64748b] group-hover:text-[#0f172a] transition-colors" />
          </div>
          <div className="flex items-baseline gap-2 mt-2 leading-none">
            <span className="text-[28px] font-semibold tracking-tight text-[#0f172a] font-mono-numbers">
              {unifiedStock.totalProducts}
            </span>
            {unifiedStock.attentionRequired > 0 && (
              <span className="text-[10px] font-medium px-2 py-0.5 clay-pill bg-[#fbf3db] text-[#956400] border border-[#fef3c7]">
                {unifiedStock.attentionRequired} attention
              </span>
            )}
          </div>
          <div className="text-[11px] text-[#64748b] font-normal mt-2.5 font-mono-numbers">
            {unifiedStock.inStockCount} healthy ({unifiedStock.totalUnits} units)
          </div>
        </div>

        {/* Card 5: Bookings & Queries */}
        <div
          onClick={() => onSelectView("enquiries")}
          className="p-4 sm:p-4.5 clay-card clay-card-interactive group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748b]">
              Reservations & Enquiries
            </span>
            <Layers className="w-4 h-4 text-[#64748b] group-hover:text-[#0f172a] transition-colors" />
          </div>
          <div className="text-[28px] font-semibold tracking-tight text-[#0f172a] font-mono-numbers mt-2 leading-none">
            {totalEnquiries}
          </div>
          <div className="text-[11px] text-[#64748b] font-normal mt-2.5">
            Table & catering requests
          </div>
        </div>
      </div>

      {/* ── 2.5 REVENUE GRAPH (Bklit UI LineChart + Hatched Backdrop) ── */}
      <RevenueChart
        orders={orders}
        darkMode={darkMode}
        onViewOrders={() => onSelectView("orders")}
      />

      {/* ─────────────────────────────────────────────────────────────
          3. FEATURED PRODUCTS & STOCK PIE / DONUT ANALYTICS SUITE (UNIFIED)
         ───────────────────────────────────────────────────────────── */}
      {/* ─────────────────────────────────────────────────────────────
          3. FEATURED PRODUCTS & STOCK PIE / DONUT ANALYTICS SUITE (UNIFIED)
         ───────────────────────────────────────────────────────────── */}
      <div className="clay-card p-5 sm:p-7 space-y-6">
        {/* Header: Title, Live Telemetry, Mode Selector & Basis Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-[#e2e8f0]">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-xl bg-[#18181b] text-white shadow-xs">
                <PieChart className="w-4 h-4 text-white" />
              </div>
              <ScrollLetterReveal
                as="h2"
                text="Product Catalog & Stock Distribution"
                className="text-base font-semibold text-[#0f172a] tracking-tight"
                mode="words"
              />
              <span className="text-[10px] font-medium px-2.5 py-0.5 clay-pill bg-[#f1f4f8] text-[#0f172a] border border-[#d8e1ea]">
                Unified Telemetry
              </span>
            </div>
            <ScrollLetterReveal
              as="p"
              text="Synchronized multi-store inventory levels, reorder thresholds, and catalog allocation"
              className="text-xs text-[#64748b] mt-1"
              delayMs={60}
              mode="words"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* View Basis Switcher (By SKUs vs By Units) */}
            <div className="flex items-center clay-inset p-1 gap-1 text-xs font-medium">
              <button
                type="button"
                onClick={() => setMetricBasis("skus")}
                className={`px-3 py-1 rounded-lg text-xs transition-all cursor-pointer ${
                  metricBasis === "skus"
                    ? "clay-btn font-semibold text-[#0f172a]"
                    : "text-[#64748b] hover:text-[#0f172a] font-normal"
                }`}
                title="View share by catalog SKU count (15 total SKUs)"
              >
                By SKU Share ({unifiedStock.totalProducts})
              </button>
              <button
                type="button"
                onClick={() => setMetricBasis("units")}
                className={`px-3 py-1 rounded-lg text-xs transition-all cursor-pointer ${
                  metricBasis === "units"
                    ? "clay-btn font-semibold text-[#0f172a]"
                    : "text-[#64748b] hover:text-[#0f172a] font-normal"
                }`}
                title="View share by physical inventory unit count (178 total units)"
              >
                By Unit Volume ({unifiedStock.totalUnits})
              </button>
            </div>

            {/* Dimension Switcher */}
            <div className="flex items-center clay-inset p-1 gap-1 text-xs font-medium">
              {[
                { id: "status", label: "Stock Health" },
                { id: "category", label: "By Category" },
                { id: "storefront", label: "By Storefront" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setPieMode(m.id);
                    setHoveredSliceIndex(null);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs transition-all cursor-pointer ${
                    pieMode === m.id
                      ? "clay-btn-primary font-medium"
                      : "text-[#64748b] hover:text-[#0f172a] font-normal"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Quick Link to Products View */}
            <button
              type="button"
              onClick={() => onSelectView("products")}
              className="px-3 py-1.5 clay-btn text-xs font-medium text-[#0f172a] flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <span>Manage Products</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#64748b]" />
            </button>
          </div>
        </div>

        {/* Unified Inventory Summary Highlights Strip (Tactile Clay Inset) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3.5 px-5 rounded-2xl clay-inset">
          <div>
            <span className="text-[10px] font-medium text-[#64748b] block uppercase tracking-wider">
              Total Physical Stock
            </span>
            <div className="text-xl sm:text-2xl font-semibold text-[#0f172a] font-mono-numbers mt-0.5">
              {unifiedStock.totalUnits.toLocaleString()} <span className="text-xs font-normal text-[#64748b]">units</span>
            </div>
            <span className="text-[11px] text-[#64748b] font-normal">Across {unifiedStock.totalProducts} active SKUs</span>
          </div>

          <div>
            <span className="text-[10px] font-medium text-[#64748b] block uppercase tracking-wider">
              Catalog Valuation
            </span>
            <div className="text-xl sm:text-2xl font-semibold text-[#0f172a] font-mono-numbers mt-0.5">
              {money(unifiedStock.totalValuation)}
            </div>
            <span className="text-[11px] text-[#2e7d32] font-medium">Gross retail inventory</span>
          </div>

          <div>
            <span className="text-[10px] font-medium text-[#64748b] block uppercase tracking-wider">
              Stock Health Ratio
            </span>
            <div className="text-xl sm:text-2xl font-semibold text-[#2e7d32] font-mono-numbers mt-0.5">
              {unifiedStock.healthRatio}%
            </div>
            <span className="text-[11px] text-[#64748b] font-normal">
              {unifiedStock.inStockCount} of {unifiedStock.totalProducts} healthy SKUs
            </span>
          </div>

          <div>
            <span className="text-[10px] font-medium text-[#64748b] block uppercase tracking-wider">
              Attention Required
            </span>
            <div className="text-xl sm:text-2xl font-semibold text-[#92400e] font-mono-numbers mt-0.5">
              {unifiedStock.attentionRequired} <span className="text-xs font-normal text-[#64748b]">SKUs</span>
            </div>
            <span className="text-[11px] text-[#92400e] font-medium">
              {unifiedStock.lowStockCount} low • {unifiedStock.outOfStockCount} depleted
            </span>
          </div>
        </div>

        {/* Donut Chart Visual & Slices Grid Split */}
        {activeProducts.length === 0 ? (
          <AdminNoDataElement
            icon={Package}
            title="No Product & Stock Data"
            message="No products or inventory items have been added yet. Add products to view live stock telemetry."
            actionLabel="Manage Inventory"
            onAction={() => onSelectView("products")}
          />
        ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pt-1">
          {/* Radial Donut SVG Canvas */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
            <svg
              viewBox="0 0 200 200"
              className="w-48 h-48 sm:w-56 sm:h-56 transform -rotate-90 select-none overflow-visible"
            >
              {/* Background circular guide track */}
              <circle
                cx="100"
                cy="100"
                r={donutRadius}
                fill="transparent"
                stroke="#d8e1ea"
                strokeWidth="18"
              />

              {/* Interactive Slices */}
              {pieSlices.map((slice, i) => {
                const isHovered = hoveredSliceIndex === i;
                return (
                  <circle
                    key={slice.id || i}
                    cx="100"
                    cy="100"
                    r={donutRadius}
                    fill="transparent"
                    stroke={slice.color}
                    strokeWidth={isHovered ? "24" : "18"}
                    strokeDasharray={slice.strokeDasharray}
                    strokeDashoffset={slice.strokeDashoffset}
                    className="transition-all duration-200 cursor-pointer"
                    onMouseEnter={() => setHoveredSliceIndex(i)}
                    onMouseLeave={() => setHoveredSliceIndex(null)}
                  />
                );
              })}
            </svg>

            {/* Center Dynamic KPI Indicator */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4">
              <span className="text-[10px] font-medium text-[#64748b] uppercase tracking-wider block truncate max-w-[140px]">
                {hoveredSliceIndex !== null && pieSlices[hoveredSliceIndex]
                  ? pieSlices[hoveredSliceIndex].label
                  : metricBasis === "skus"
                  ? "Health Rate"
                  : "Total Units"}
              </span>
              <span className="text-2xl sm:text-3xl font-semibold text-[#0f172a] font-mono-numbers leading-tight">
                {hoveredSliceIndex !== null && pieSlices[hoveredSliceIndex]
                  ? `${pieSlices[hoveredSliceIndex].share}%`
                  : metricBasis === "skus"
                  ? `${unifiedStock.healthRatio}%`
                  : unifiedStock.totalUnits.toLocaleString()}
              </span>
              <span className="text-[11px] font-normal text-[#64748b] font-mono-numbers">
                {hoveredSliceIndex !== null && pieSlices[hoveredSliceIndex]
                  ? `${pieSlices[hoveredSliceIndex].skus} SKUs • ${pieSlices[hoveredSliceIndex].units} units`
                  : metricBasis === "skus"
                  ? `${unifiedStock.inStockCount} of ${unifiedStock.totalProducts} Healthy SKUs`
                  : `${unifiedStock.totalProducts} Catalog SKUs`}
              </span>
            </div>
          </div>

          {/* Slices Breakdown List & Interactive Legend (Showing Both Units & SKUs) */}
          <div className="lg:col-span-7 space-y-2.5">
            {pieSlices.map((slice, i) => {
              const isHovered = hoveredSliceIndex === i;
              return (
                <div
                  key={slice.id || i}
                  onMouseEnter={() => setHoveredSliceIndex(i)}
                  onMouseLeave={() => setHoveredSliceIndex(null)}
                  onClick={() => onSelectView("products")}
                  className={`flex items-center justify-between p-3 rounded-xl clay-card clay-card-interactive transition-all cursor-pointer ${
                    isHovered
                      ? "ring-2 ring-[#0f172a]/20"
                      : ""
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-3.5 h-3.5 rounded-md shrink-0 shadow-2xs"
                      style={{ backgroundColor: slice.color }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#0f172a] block truncate">
                          {slice.label}
                        </span>
                        {slice.units === 0 && (
                          <span className="text-[9px] font-medium px-2 py-0.2 clay-pill bg-[#fdebec] text-[#9f2f2d] border border-[#fecdd3]">
                            Depleted
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#64748b] truncate block">
                        {slice.desc || `${slice.skus} SKUs in this segment`}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0 flex items-center gap-3">
                    <div>
                      <span className="text-xs font-semibold text-[#0f172a] font-mono-numbers block">
                        {slice.skus} SKUs
                      </span>
                      <span className="text-[10px] text-[#64748b] block font-mono-numbers">
                        {slice.units} units
                      </span>
                    </div>
                    <span
                      className="text-xs font-semibold px-2.5 py-1 clay-pill font-mono-numbers"
                      style={{
                        backgroundColor: `${slice.color}15`,
                        color: slice.color,
                        borderColor: `${slice.color}35`,
                      }}
                    >
                      {slice.share}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        )}

        {/* Bottom Help Tip with Active Mode Clarification */}
        <div className="pt-3 border-t border-[#e2e8f0] flex flex-col sm:flex-row items-center justify-between text-xs text-[#64748b] gap-2">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#0f172a]" />
            <span>
              Unified Telemetry: Showing {metricBasis === "skus" ? "proportional SKU allocation" : "physical unit volume"}. Switch between By SKU Share and By Unit Volume above.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelectView("products")}
            className="text-[#0f172a] hover:underline font-semibold cursor-pointer inline-flex items-center gap-1"
          >
            <span>Open Catalog Master</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* ── 4. CMS WEBSITES DIRECTORY OVERVIEW ── */}
      <div className="clay-card p-6 sm:p-7 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex flex-col items-start gap-0.5">
            <ScrollLetterReveal
              as="h2"
              text="Your CMS Websites Overview"
              className="block text-base font-semibold text-[#0f172a]"
              mode="words"
            />
            <ScrollLetterReveal
              as="p"
              text="Instant snapshot of connected platforms and their current sync statuses"
              className="block text-xs text-[#64748b] mt-0.5"
              delayMs={60}
              mode="words"
            />
          </div>
          <button
            type="button"
            onClick={() => onSelectView("websites")}
            className="text-xs font-semibold text-[#0f172a] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>View Full Directory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {websites.length === 0 ? (
          <AdminNoDataElement
            icon={Globe}
            title="No CMS Websites Connected"
            message="Publish a site from the builder or add a website to start tracking orders, products, and queries."
            actionLabel={isSuperAdmin && onOpenAddModal ? "+ Add CMS Website" : undefined}
            onAction={isSuperAdmin && onOpenAddModal ? onOpenAddModal : undefined}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {websites.slice(0, 6).map((site) => {
              const isEcom = site.websiteType === "ecommerce";
              const isRest = site.websiteType === "restaurant_cafe";

              return (
                <div
                  key={site.id}
                  className="p-4 rounded-xl clay-card clay-card-interactive group"
                  onClick={() => onSelectWebsite(site)}
                >
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-8 h-8 rounded-xl bg-[#f8fafc] text-[#0f172a] flex items-center justify-center font-bold text-xs shrink-0 clay-inset"
                      >
                        {site.avatarLetter || site.name.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-xs text-[#0f172a] truncate group-hover:text-[#0f172a] transition-colors">
                          {site.name}
                        </h3>
                        <span className="text-[11px] text-[#64748b] font-normal flex items-center gap-1">
                          {site.domain}
                          <ExternalLink className="w-2.5 h-2.5 text-[#94a3b8]" />
                        </span>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 clay-pill text-[10px] font-medium ${
                        site.connectionStatus === "connected"
                          ? "bg-[#edf3ec] text-[#2e7d32] border border-[#d6e7d5]"
                          : "bg-[#fdebec] text-[#9f2f2d] border border-[#fecdd3]"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          site.connectionStatus === "connected"
                            ? "bg-[#2e7d32]"
                            : "bg-[#c4242a]"
                        }`}
                      />
                      {site.connectionStatus === "connected"
                        ? "Active"
                        : "Inactive"}
                    </span>
                  </div>

                  <p className="text-[11px] text-[#64748b] font-normal line-clamp-1 mb-3">
                    {site.description || "CMS Managed Website"}
                  </p>

                  <div className="flex items-center justify-between text-xs pt-2.5 border-t border-[#e2e8f0]">
                    <div className="text-[#0f172a] font-medium font-mono-numbers">
                      {isEcom
                        ? `${site.ordersCount || 0} Orders`
                        : isRest
                        ? `${site.enquiriesCount || 0} Bookings`
                        : `${site.ordersCount || 0} Submissions`}
                    </div>

                    <div className="flex items-center gap-2">
                      {onOpenEditor && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenEditor(site);
                          }}
                          className="p-1.5 rounded-lg clay-btn text-[#64748b] hover:text-[#0f172a] transition-colors"
                          title="Open in Builder"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                      )}
                      {onOpenLivePreview && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenLivePreview(site);
                          }}
                          className="p-1.5 rounded-lg clay-btn text-[#64748b] hover:text-[#0f172a] transition-colors"
                          title="Live Preview"
                        >
                          <Eye className="w-3 h-3" />
                        </button>
                      )}
                      <span className="text-[10px] font-semibold text-[#0f172a] flex items-center gap-0.5">
                        Dashboard <ArrowRight className="w-2.5 h-2.5" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── 5. RECENT ACTIVITY: ORDERS & RESERVATIONS ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Orders Box */}
        <div className="clay-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-[#0f172a]" />
              <ScrollLetterReveal
                as="h3"
                text="Recent Customer Orders"
                className="text-base font-semibold text-[#0f172a]"
                mode="words"
              />
            </div>
            <button
              type="button"
              onClick={() => onSelectView("orders")}
              className="text-xs font-semibold text-[#0f172a] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentOrders.length === 0 ? (
            <AdminNoDataElement
              icon={ShoppingCart}
              title="No Orders Yet"
              message="No orders recorded for current websites."
              compact
            />
          ) : (
            <div className="space-y-2.5">
              {recentOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-3 rounded-xl clay-card flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold font-mono-numbers text-[#0f172a]">
                        {ord.orderId}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 clay-pill bg-[#f1f4f8] text-[#64748b] font-medium">
                        {ord.websiteName}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#64748b] mt-1 truncate">
                      {ord.customerName} • {ord.itemSummary}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-semibold font-mono-numbers text-[#0f172a]">
                      {ord.currency} {Number(ord.totalAmount || 0).toLocaleString()}
                    </div>
                    <span
                      className={`inline-block text-[10px] font-medium px-2 py-0.5 clay-pill capitalize mt-1 ${
                        ord.fulfillmentStatus === "delivered"
                          ? "bg-[#edf3ec] text-[#2e7d32] border border-[#d6e7d5]"
                          : ord.fulfillmentStatus === "shipped"
                          ? "bg-[#e1f3fe] text-[#1f6c9f] border border-[#bae6fd]"
                          : "bg-[#fbf3db] text-[#956400] border border-[#fef3c7]"
                      }`}
                    >
                      {ord.fulfillmentStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Enquiries / Bookings Box */}
        <div className="clay-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UtensilsCrossed className="w-4 h-4 text-[#0f172a]" />
              <ScrollLetterReveal
                as="h3"
                text="Recent Reservations & Queries"
                className="text-base font-semibold text-[#0f172a]"
                mode="words"
              />
            </div>
            <button
              type="button"
              onClick={() => onSelectView("enquiries")}
              className="text-xs font-semibold text-[#0f172a] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentEnquiries.length === 0 ? (
            <AdminNoDataElement
              icon={UtensilsCrossed}
              title="No Enquiries Yet"
              message="No reservation requests or enquiries logged."
              compact
            />
          ) : (
            <div className="space-y-2.5">
              {recentEnquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="p-3 rounded-xl clay-card flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold font-mono-numbers text-[#0f172a]">
                        {enq.referenceId}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 clay-pill bg-[#f1f4f8] text-[#64748b] font-medium">
                        {enq.websiteName}
                      </span>
                      {enq.partySize && (
                        <span className="text-[10px] text-[#64748b]">
                          Party of {enq.partySize}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#64748b] mt-1 truncate">
                      {enq.customerName} • {enq.queryType}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`inline-flex items-center justify-center whitespace-nowrap text-[10px] font-medium px-2.5 py-0.5 clay-pill capitalize ${
                        enq.status === "confirmed" || enq.status === "resolved"
                          ? "bg-[#edf3ec] text-[#2e7d32] border border-[#d6e7d5]"
                          : enq.status === "new"
                          ? "bg-[#fdebec] text-[#9f2f2d] border border-[#fecdd3]"
                          : "bg-[#e1f3fe] text-[#1f6c9f] border border-[#bae6fd]"
                      }`}
                    >
                      {enq.status.replace("_", " ")}
                    </span>
                    <div className="text-[10px] text-[#64748b] mt-1 font-mono-numbers">
                      {enq.date}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── 6. PRODUCTS & INVENTORY ATTENTION ALERTS ── */}
      <div className="clay-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-[#0f172a]" />
            <h3 className="text-base font-semibold text-[#0f172a]">Products & Inventory Alerts</h3>
            {unifiedStock.attentionRequired > 0 && (
              <span className="px-2.5 py-0.5 clay-pill text-[10px] font-medium bg-[#fbf3db] text-[#956400] border border-[#fef3c7]">
                {unifiedStock.attentionRequired} items need restock
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => onSelectView("products")}
            className="text-xs font-semibold text-[#0f172a] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>Manage All Products</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {alertProducts.length === 0 ? (
          <div className="p-3.5 rounded-xl clay-card bg-[#edf3ec] border border-[#d6e7d5] flex items-center gap-2.5 text-xs text-[#2e7d32] font-medium">
            <CheckCircle2 className="w-4 h-4 text-[#2e7d32]" />
            <span>All product inventories are well above their reorder thresholds. Healthy supply levels across all stores.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {alertProducts.map((prod) => (
              <div
                key={prod.id}
                onClick={() => onSelectView("products")}
                className="p-3 rounded-xl clay-card clay-card-interactive flex items-center gap-3 transition-all"
              >
                <img
                  src={prod.image}
                  alt={prod.name}
                  className="w-10 h-10 rounded-xl object-cover shrink-0 clay-inset border border-[#d8e1ea]"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold truncate text-[#0f172a]">
                    {prod.name}
                  </div>
                  <div className="text-[10px] text-[#64748b] font-mono-numbers">
                    SKU: {prod.sku}
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-[10px] font-semibold text-[#92400e] font-mono-numbers">
                      {prod.stock === 0 ? "Out of Stock" : `${prod.stock} units left`}
                    </span>
                    <span className="text-[10px] text-[#64748b] font-mono-numbers">
                      Min: {prod.minStock}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
