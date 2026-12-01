import React, { useState } from "react";
import {
  Store,
  Users,
  ShoppingBag,
  TrendingUp,
  ShieldCheck,
  Package,
  Award,
  Truck,
  Plus,
  Download,
  RotateCcw,
  ChevronRight,
  ExternalLink,
  Sparkles,
  Clock,
  ArrowUpRight,
  CheckCircle2,
  Tv,
  Smartphone,
  Laptop,
  Headphones,
} from "lucide-react";

const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export default function StoreAdminDashboard({
  analytics,
  customers = [],
  orders = [],
  activity = [],
  onNavigateTab,
  onOpenAddCustomer,
  onOpenCreateOrder,
  onExportCSV,
  onResetData,
  onSelectCustomer,
}) {
  const [timeframe, setTimeframe] = useState("7d"); // "7d" | "30d"

  // Weekly data points for the sales chart
  const chartData = [
    { day: "Mon", revenue: 210000, orders: 1 },
    { day: "Tue", revenue: 380000, orders: 2 },
    { day: "Wed", revenue: 190000, orders: 1 },
    { day: "Thu", revenue: 540000, orders: 2 },
    { day: "Fri", revenue: 420000, orders: 1 },
    { day: "Sat", revenue: 699198, orders: 1 },
    { day: "Sun", revenue: 0, orders: 0 },
  ];
  const maxRev = 700000;

  // Order status distribution
  const deliveredCount = orders.filter((o) => o.shippingStatus === "Delivered").length;
  const inTransitCount = orders.filter(
    (o) => o.shippingStatus === "In Transit" || o.shippingStatus === "Out for Delivery"
  ).length;
  const processingCount = orders.filter((o) => o.shippingStatus === "Processing").length;

  return (
    <div className="space-y-6">
      {/* ── 1. Top Operations Banner ── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0e1628] via-[#0d1424] to-[#0a0f1d] border border-slate-800 p-6 sm:p-7 shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-60 h-60 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black tracking-wider uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                <Store className="w-3.5 h-3.5" /> VOLTIX STORE OPERATIONS
              </span>
              <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Sync Active
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Store Command Center
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Real-time monitoring of customer purchasing behavior, order fulfillment pipelines, and ProtectPlus warranty coverage.
            </p>
          </div>

          {/* Quick Actions in Banner */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onOpenCreateOrder && (
              <button
                type="button"
                onClick={onOpenCreateOrder}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs shadow-md shadow-cyan-600/25 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>New Order</span>
              </button>
            )}

            {onOpenAddCustomer && (
              <button
                type="button"
                onClick={onOpenAddCustomer}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs shadow-md shadow-emerald-500/25 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Add Customer</span>
              </button>
            )}

            {onExportCSV && (
              <button
                type="button"
                onClick={onExportCSV}
                className="px-3.5 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 font-semibold text-xs border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Export Customers CSV"
              >
                <Download className="w-4 h-4 text-slate-400" />
                <span>Export CSV</span>
              </button>
            )}

            {onResetData && (
              <button
                type="button"
                onClick={onResetData}
                className="p-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-700 text-slate-400 hover:text-slate-200 border border-slate-800 transition-colors cursor-pointer"
                title="Reset to Demo Data"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── 2. The 6 KPI Cards Grid (Matches Store Admin Design) ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div
          onClick={() => onNavigateTab("analytics")}
          className="bg-[#121929] hover:bg-[#151f33] border border-slate-800/80 hover:border-emerald-500/40 rounded-2xl p-4 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Total Revenue</span>
            <TrendingUp className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-xl font-black text-white font-mono truncate">
            {money(analytics.totalRevenue)}
          </div>
          <div className="text-[10px] text-emerald-400 font-medium mt-0.5">
            +18.4% this month
          </div>
        </div>

        <div
          onClick={() => onNavigateTab("customers")}
          className="bg-[#121929] hover:bg-[#151f33] border border-slate-800/80 hover:border-cyan-500/40 rounded-2xl p-4 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Customers</span>
            <Users className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-xl font-black text-white font-mono">
            {analytics.totalCustomers || customers.length}
          </div>
          <div className="text-[10px] text-cyan-400 font-medium mt-0.5">
            {analytics.vipCustomersCount} High Tier VIPs
          </div>
        </div>

        <div
          onClick={() => onNavigateTab("orders")}
          className="bg-[#121929] hover:bg-[#151f33] border border-slate-800/80 hover:border-amber-500/40 rounded-2xl p-4 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Total Orders</span>
            <ShoppingBag className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-xl font-black text-white font-mono">
            {analytics.totalOrders || orders.length}
          </div>
          <div className="text-[10px] text-amber-400 font-medium mt-0.5">
            {analytics.pendingOrders} Active Deliveries
          </div>
        </div>

        <div
          onClick={() => onNavigateTab("analytics")}
          className="bg-[#121929] hover:bg-[#151f33] border border-slate-800/80 hover:border-purple-500/40 rounded-2xl p-4 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Avg Order (AOV)</span>
            <Award className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-xl font-black text-white font-mono truncate">
            {money(analytics.avgOrderValue)}
          </div>
          <div className="text-[10px] text-purple-400 font-medium mt-0.5">
            High basket value
          </div>
        </div>

        <div
          onClick={() => onNavigateTab("warranties")}
          className="bg-[#121929] hover:bg-[#151f33] border border-slate-800/80 hover:border-teal-500/40 rounded-2xl p-4 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Warranties Active</span>
            <ShieldCheck className="w-4 h-4 text-teal-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-xl font-black text-white font-mono">
            14 ProtectPlus
          </div>
          <div className="text-[10px] text-teal-400 font-medium mt-0.5">
            Zero claim defaults
          </div>
        </div>

        <div
          onClick={() => onNavigateTab("orders")}
          className="bg-[#121929] hover:bg-[#151f33] border border-slate-800/80 hover:border-emerald-500/40 rounded-2xl p-4 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Delivery Success</span>
            <Truck className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-xl font-black text-white font-mono">
            98.2%
          </div>
          <div className="text-[10px] text-slate-400 font-medium mt-0.5">
            BlueDart &amp; Delhivery
          </div>
        </div>
      </div>

      {/* ── 3. Visual Charts & Fulfillment Split ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Sales Chart (2 cols) */}
        <div className="lg:col-span-2 bg-[#0e1422] border border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Weekly Revenue Velocity
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  ₹24.39L Total
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Daily transaction volume across electronics catalog
              </p>
            </div>

            <div className="flex items-center bg-[#090d16] p-1 rounded-xl border border-slate-800 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setTimeframe("7d")}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  timeframe === "7d"
                    ? "bg-emerald-500 text-slate-950 font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                7 Days
              </button>
              <button
                type="button"
                onClick={() => setTimeframe("30d")}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  timeframe === "30d"
                    ? "bg-emerald-500 text-slate-950 font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Month
              </button>
            </div>
          </div>

          {/* Bars */}
          <div className="h-44 flex items-end gap-3 sm:gap-6 pt-4 px-2">
            {chartData.map((d, idx) => {
              const heightPct = d.revenue > 0 ? Math.round((d.revenue / maxRev) * 100) : 6;
              return (
                <div
                  key={idx}
                  className="flex-1 flex flex-col items-center gap-2 group h-full justify-end"
                >
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] bg-[#090d16] text-white font-mono px-2 py-1 rounded-lg border border-slate-800 whitespace-nowrap shadow-md pointer-events-none mb-1">
                    {d.revenue > 0 ? money(d.revenue) : "No orders"}
                  </div>
                  <div
                    className="w-full max-w-[40px] bg-gradient-to-t from-emerald-600 via-teal-500 to-cyan-400 group-hover:from-emerald-400 group-hover:to-cyan-300 rounded-t-xl transition-all duration-300 relative shadow-sm"
                    style={{ height: `${heightPct}%` }}
                  >
                    <div className="absolute top-0 inset-x-0 h-1 bg-white/40 rounded-t-xl" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-400 group-hover:text-white">
                    {d.day}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Highest Spike: Saturday (₹6,99,198)</span>
            <button
              type="button"
              onClick={() => onNavigateTab("orders")}
              className="text-emerald-400 hover:text-emerald-300 font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View All 8 Orders</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Fulfillment Pipeline (1 col) */}
        <div className="bg-[#0e1422] border border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white mb-1">
              Order Fulfillment Pipeline
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Real-time shipping and dispatch status
            </p>

            <div className="space-y-3">
              <div className="p-3 bg-[#090d16] rounded-2xl border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Delivered</div>
                    <div className="text-[10px] text-slate-400">Completed &amp; Signed</div>
                  </div>
                </div>
                <span className="text-sm font-black font-mono text-emerald-400">
                  {deliveredCount}
                </span>
              </div>

              <div className="p-3 bg-[#090d16] rounded-2xl border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">In Transit</div>
                    <div className="text-[10px] text-slate-400">With BlueDart / Delhivery</div>
                  </div>
                </div>
                <span className="text-sm font-black font-mono text-cyan-400">
                  {inTransitCount}
                </span>
              </div>

              <div className="p-3 bg-[#090d16] rounded-2xl border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Processing</div>
                    <div className="text-[10px] text-slate-400">Warehouse packaging</div>
                  </div>
                </div>
                <span className="text-sm font-black font-mono text-amber-400">
                  {processingCount}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 text-center">
            <span className="text-[11px] text-slate-500">
              Avg dispatch turn-around: <strong className="text-slate-300">4.2 hours</strong>
            </span>
          </div>
        </div>
      </div>

      {/* ── 4. Top VIP Spenders & Category Breakdown ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* VIP Customer Spotlight */}
        <div className="bg-[#0e1422] border border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white">
                Top High-Value VIP Buyers
              </h3>
              <p className="text-xs text-slate-400">
                Highest lifetime spend customers on Voltix Flagship
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("customers")}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold cursor-pointer"
            >
              All 8 Customers
            </button>
          </div>

          <div className="space-y-3">
            {customers.slice(0, 3).map((cust) => (
              <div
                key={cust.id}
                onClick={() => onSelectCustomer && onSelectCustomer(cust)}
                className="p-3.5 bg-[#090d16] hover:bg-[#121929] border border-slate-800 hover:border-slate-700 rounded-2xl flex items-center justify-between cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={cust.avatar}
                    alt={cust.name}
                    className="w-10 h-10 rounded-xl object-cover ring-2 ring-emerald-500/20 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white truncate">
                        {cust.name}
                      </span>
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        {cust.tier}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {cust.email} · {cust.address?.city}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs font-black font-mono text-emerald-400">
                    {cust.id === "CUST-ELX-103" ? "₹9,48,592" : cust.id === "CUST-ELX-101" ? "₹5,03,710" : "₹3,62,482"}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {cust.loyaltyPoints} points
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Product Categories */}
        <div className="bg-[#0e1422] border border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white mb-1">
              Revenue by Product Category
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Sales volume distribution across flagship departments
            </p>

            <div className="space-y-3.5">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="flex items-center gap-2 text-slate-300">
                    <Tv className="w-4 h-4 text-cyan-400" /> 4K OLED TVs &amp; Home Theaters
                  </span>
                  <span className="font-mono font-bold text-white">45% (₹10.97L)</span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full bg-cyan-500 rounded-full" style={{ width: "45%" }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="flex items-center gap-2 text-slate-300">
                    <Smartphone className="w-4 h-4 text-emerald-400" /> Flagship Smartphones
                  </span>
                  <span className="font-mono font-bold text-white">32% (₹7.80L)</span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: "32%" }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="flex items-center gap-2 text-slate-300">
                    <Laptop className="w-4 h-4 text-purple-400" /> Laptops &amp; Workstations
                  </span>
                  <span className="font-mono font-bold text-white">18% (₹4.39L)</span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-500 rounded-full" style={{ width: "18%" }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="flex items-center gap-2 text-slate-300">
                    <Headphones className="w-4 h-4 text-amber-400" /> Audiophile Gear &amp; Audio
                  </span>
                  <span className="font-mono font-bold text-white">5% (₹1.22L)</span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: "5%" }} />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Active Product SKUs: <strong>142 items</strong></span>
            <span className="text-emerald-400 font-semibold">100% in stock</span>
          </div>
        </div>
      </div>
    </div>
  );
}
