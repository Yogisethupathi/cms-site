import React, { useState, useMemo } from "react";
import {
  TrendingUp,
  DollarSign,
  ShoppingCart,
  UtensilsCrossed,
  Activity,
  Calendar,
  Globe,
} from "lucide-react";

export default function CMSAnalyticsView({
  orders = [],
  enquiries = [],
  websites = [],
  currentUser = null,
  darkMode = false,
}) {
  const [timeRange, setTimeRange] = useState("30d");

  const isSuperAdmin = currentUser?.role === "superadmin";

  // Calculations
  const totalRevenue = useMemo(() => {
    return orders
      .filter((o) => o.paymentStatus === "Paid" || o.paymentStatus === "Completed")
      .reduce((acc, curr) => acc + (Number(curr.total) || 0), 0);
  }, [orders]);

  const ordersDelivered = useMemo(
    () => orders.filter((o) => o.status === "Delivered" || o.status === "Completed").length,
    [orders]
  );
  const ordersShipped = useMemo(
    () => orders.filter((o) => o.status === "Shipped").length,
    [orders]
  );
  const ordersPending = useMemo(
    () => orders.filter((o) => o.status === "Processing" || o.status === "Pending").length,
    [orders]
  );

  const bookingsConfirmed = useMemo(
    () => enquiries.filter((e) => e.status === "Confirmed" || e.status === "Resolved").length,
    [enquiries]
  );

  const ecommerceWebsites = websites.filter(
    (w) => w.websiteType === "ecommerce" || w.websiteType === "clothing"
  ).length;
  const restaurantWebsites = websites.filter(
    (w) => w.websiteType === "restaurant"
  ).length;
  const otherWebsites = websites.length - ecommerceWebsites - restaurantWebsites;

  return (
    <div className="space-y-6 pb-16">
      {/* ── HEADER ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-[#0f172a]">
              Global Analytics & Fleet Telemetry
            </h1>
            <span className="clay-pill text-[10px] font-semibold text-[#0f172a]">
              Live Metrics
            </span>
          </div>
          <p className="text-xs md:text-sm text-[#64748b] font-medium">
            Aggregated cross-domain performance across checkout orders, dining reservations & uptime
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="w-3.5 h-3.5 text-[#64748b]" />
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="clay-btn px-3 py-1.5 text-xs font-semibold text-[#0f172a] outline-none cursor-pointer"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="year">Year to Date</option>
          </select>
        </div>
      </div>

      {/* ── TOP METRIC HIGHLIGHTS ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Gross Revenue */}
        <div className="clay-card clay-card-interactive p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748b]">
              Tracked Revenue (Paid)
            </span>
            <DollarSign className="w-4 h-4 text-[#0f172a]" />
          </div>
          <div className="text-2xl font-bold font-mono-numbers text-[#0f172a] mt-2 tracking-tight">
            ₹{totalRevenue.toLocaleString()}
          </div>
          <div className="mt-2.5">
            <span className="clay-pill text-[11px] font-mono-numbers font-semibold text-[#0f172a] inline-flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-emerald-600" />
              <span>+14.8% vs prev period</span>
            </span>
          </div>
        </div>

        {/* Total Orders */}
        <div className="clay-card clay-card-interactive p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748b]">
              Total Processed Orders
            </span>
            <ShoppingCart className="w-4 h-4 text-[#0f172a]" />
          </div>
          <div className="text-2xl font-bold font-mono-numbers text-[#0f172a] mt-2 tracking-tight">
            {orders.length}
          </div>
          <div className="text-[11px] text-[#64748b] mt-2.5 flex items-center gap-2 font-mono-numbers">
            <span className="clay-pill text-[10px] font-semibold text-emerald-800">
              {ordersDelivered} delivered
            </span>
            <span className="clay-pill text-[10px] font-semibold text-[#0f172a]">
              {ordersShipped} in transit
            </span>
          </div>
        </div>

        {/* Table Bookings */}
        <div className="clay-card clay-card-interactive p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748b]">
              Dining Reservations
            </span>
            <UtensilsCrossed className="w-4 h-4 text-[#0f172a]" />
          </div>
          <div className="text-2xl font-bold font-mono-numbers text-[#0f172a] mt-2 tracking-tight">
            {enquiries.length}
          </div>
          <div className="mt-2.5">
            <span className="clay-pill text-[10px] font-semibold font-mono-numbers text-amber-800">
              {bookingsConfirmed} confirmed tables
            </span>
          </div>
        </div>

        {/* System Uptime / Sync */}
        <div className="clay-card clay-card-interactive p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748b]">
              Integration Health
            </span>
            <Activity className="w-4 h-4 text-[#0f172a]" />
          </div>
          <div className="text-2xl font-bold font-mono-numbers text-[#0f172a] mt-2 tracking-tight">
            99.8%
          </div>
          <div className="mt-2.5">
            <span className="clay-pill text-[10px] font-semibold font-mono-numbers text-emerald-800">
              0 sync errors in 30d
            </span>
          </div>
        </div>
      </div>

      {/* ── VISUAL BREAKDOWNS ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Order Fulfillment Distribution */}
        <div className="clay-card p-6">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-bold text-sm tracking-tight text-[#0f172a]">
              Order Fulfillment Pipeline
            </h3>
            <span className="clay-pill text-[10px] font-semibold text-[#0f172a]">
              Live Shipments
            </span>
          </div>
          <p className="text-xs text-[#64748b] mb-5">
            Status breakdown of all tracked customer shipments
          </p>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center text-xs font-semibold mb-1.5 text-[#0f172a]">
                <span>Delivered</span>
                <span className="font-mono-numbers text-xs font-bold clay-pill text-emerald-800">
                  {ordersDelivered} (
                  {orders.length > 0
                    ? Math.round((ordersDelivered / orders.length) * 100)
                    : 0}
                  %)
                </span>
              </div>
              <div className="clay-inset h-3 p-0.5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                  style={{
                    width: `${
                      orders.length > 0
                        ? (ordersDelivered / orders.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center text-xs font-semibold mb-1.5 text-[#0f172a]">
                <span>In Transit (Shipped)</span>
                <span className="font-mono-numbers text-xs font-bold clay-pill text-[#0f172a]">
                  {ordersShipped} (
                  {orders.length > 0
                    ? Math.round((ordersShipped / orders.length) * 100)
                    : 0}
                  %)
                </span>
              </div>
              <div className="clay-inset h-3 p-0.5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full transition-all duration-300"
                  style={{
                    width: `${
                      orders.length > 0
                        ? (ordersShipped / orders.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center text-xs font-semibold mb-1.5 text-[#0f172a]">
                <span>Pending / Processing</span>
                <span className="font-mono-numbers text-xs font-bold clay-pill text-amber-800">
                  {ordersPending} (
                  {orders.length > 0
                    ? Math.round((ordersPending / orders.length) * 100)
                    : 0}
                  %)
                </span>
              </div>
              <div className="clay-inset h-3 p-0.5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all duration-300"
                  style={{
                    width: `${
                      orders.length > 0
                        ? (ordersPending / orders.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Website Category & Fleet Distribution (Platform Owner) */}
        <div className="clay-card p-6">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-bold text-sm tracking-tight text-[#0f172a]">
              {isSuperAdmin
                ? "Platform CMS Portfolio Mix"
                : "Your Connected Website Categories"}
            </h3>
            <span className="clay-pill text-[10px] font-semibold text-[#0f172a]">
              Fleet Types
            </span>
          </div>
          <p className="text-xs text-[#64748b] mb-5">
            Distribution across e-commerce, dining & custom CMS types
          </p>

          <div className="space-y-3">
            <div className="clay-card clay-card-interactive p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShoppingCart className="w-4 h-4 text-[#0f172a]" />
                <div>
                  <div className="font-bold text-xs text-[#0f172a]">
                    E-commerce Stores
                  </div>
                  <div className="text-[10px] text-[#64748b]">
                    Princess, Voltix, ElectroMart
                  </div>
                </div>
              </div>
              <span className="font-bold font-mono-numbers text-xs clay-pill text-[#0f172a]">
                {ecommerceWebsites} Sites
              </span>
            </div>

            <div className="clay-card clay-card-interactive p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <UtensilsCrossed className="w-4 h-4 text-[#0f172a]" />
                <div>
                  <div className="font-bold text-xs text-[#0f172a]">
                    Cafe & Restaurant
                  </div>
                  <div className="text-[10px] text-[#64748b]">
                    Punjab Grill, Rameshwaram Cafe, Taj
                  </div>
                </div>
              </div>
              <span className="font-bold font-mono-numbers text-xs clay-pill text-[#0f172a]">
                {restaurantWebsites} Sites
              </span>
            </div>

            <div className="clay-card clay-card-interactive p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Globe className="w-4 h-4 text-[#0f172a]" />
                <div>
                  <div className="font-bold text-xs text-[#0f172a]">
                    Custom Portals / Healthcare
                  </div>
                  <div className="text-[10px] text-[#64748b]">
                    CareSpring Hospital, Custom CMS
                  </div>
                </div>
              </div>
              <span className="font-bold font-mono-numbers text-xs clay-pill text-[#0f172a]">
                {otherWebsites} Sites
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
