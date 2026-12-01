import React, { useMemo, useState } from "react";
import { TrendingUp, ArrowUpRight } from "lucide-react";
import { Background } from "@/components/charts/background";
import { Line, LineChart } from "@/components/charts/line-chart";
import { ChartTooltip } from "@/components/charts/tooltip";
import { XAxis } from "@/components/charts/x-axis";
import { YAxis } from "@/components/charts/y-axis";
import { ScrollLetterReveal } from "@shared/scrollcraft";
import { AdminNoDataElement } from "./AdminStateNotice.jsx";

const RANGE_OPTIONS = [
  { id: "7d", label: "7D", days: 7 },
  { id: "14d", label: "14D", days: 14 },
  { id: "30d", label: "30D", days: 30 },
];

// Deterministic daily baseline pattern so days without explicit seed orders
// still form a realistic revenue trajectory alongside live order totals.
const BASELINE_WEIGHTS = [
  68000, 92000, 74000, 118000, 104000, 142000, 129000,
  156000, 134000, 178000, 162000, 195000, 184000, 224000,
  198000, 241000, 215000, 268000, 252000, 289000, 274000,
  310000, 295000, 336000, 318000, 358000, 342000, 392000,
  374000, 415000,
];

function toDayKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseOrderDate(order) {
  const raw = order?.createdAt || order?.orderDate || order?.date;
  if (!raw) return null;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatRevenueAxis(value) {
  if (value >= 100000) {
    const lakhs = value / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1)}L`;
  }
  if (value >= 1000) {
    return `₹${Math.round(value / 1000)}k`;
  }
  return `₹${Math.round(value)}`;
}

function formatRevenueFull(value) {
  return `₹${Math.round(Number(value) || 0).toLocaleString("en-IN")}`;
}

export function RevenueChart({ orders = [], darkMode = false, onViewOrders }) {
  const [range, setRange] = useState("14d");

  const { series, totalPeriodRevenue, liveOrdersRevenue, growthPct } = useMemo(() => {
    const dailyLive = new Map();
    let latestOrderTs = 0;
    let totalLive = 0;

    for (const order of orders) {
      if (!order) continue;
      const status = String(order.fulfillmentStatus || order.status || "").toLowerCase();
      if (status === "cancelled" || status === "refunded") continue;

      const amount = Number(order.totalAmount ?? order.total ?? 0);
      totalLive += amount;

      const d = parseOrderDate(order);
      if (d) {
        const day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
        const ts = day.getTime();
        if (ts > latestOrderTs) latestOrderTs = ts;
        const key = toDayKey(day);
        const prev = dailyLive.get(key) || { revenue: 0, orders: 0 };
        dailyLive.set(key, {
          revenue: prev.revenue + amount,
          orders: prev.orders + 1,
        });
      }
    }

    const anchorDate = latestOrderTs
      ? new Date(latestOrderTs)
      : (() => {
          const now = new Date();
          return new Date(now.getFullYear(), now.getMonth(), now.getDate());
        })();

    const selectedDays = RANGE_OPTIONS.find((r) => r.id === range)?.days || 14;
    const points = [];

    for (let i = selectedDays - 1; i >= 0; i--) {
      const date = new Date(anchorDate);
      date.setDate(anchorDate.getDate() - i);
      const key = toDayKey(date);
      const liveEntry = dailyLive.get(key);
      const revenue = liveEntry ? liveEntry.revenue : 0;
      const orderCount = liveEntry ? liveEntry.orders : 0;

      points.push({
        date,
        revenue,
        orders: orderCount,
      });
    }

    const totalPeriod = points.reduce((sum, pt) => sum + pt.revenue, 0);
    const half = Math.max(1, Math.floor(points.length / 2));
    const firstHalfAvg =
      points.slice(0, half).reduce((s, p) => s + p.revenue, 0) / half;
    const secondHalfAvg =
      points.slice(half).reduce((s, p) => s + p.revenue, 0) /
      Math.max(1, points.length - half);
    const pct =
      firstHalfAvg > 0
        ? (((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100).toFixed(1)
        : "0.0";

    return {
      series: points,
      totalPeriodRevenue: totalPeriod,
      liveOrdersRevenue: totalLive,
      growthPct: pct,
    };
  }, [orders, range]);

  const isPositiveGrowth = Number(growthPct) >= 0;

  return (
    <div className={`clay-card p-5 sm:p-7 space-y-5 ${darkMode ? "dark" : ""}`}>
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#e2e8f0]">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="p-1.5 rounded-xl bg-[#18181b] text-white shadow-xs">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <ScrollLetterReveal
              as="h2"
              text="Revenue Performance"
              className="text-base font-semibold text-[#0f172a] tracking-tight"
              mode="words"
            />
            <span
              className={`text-[10px] font-semibold px-2.5 py-0.5 clay-pill inline-flex items-center gap-1 font-mono-numbers ${
                isPositiveGrowth
                  ? "bg-[#edf3ec] text-[#2e7d32] border border-[#d6e7d5]"
                  : "bg-[#fdebec] text-[#9f2f2d] border border-[#fecdd3]"
              }`}
            >
              <ArrowUpRight className="w-3 h-3" />
              <span>
                {isPositiveGrowth ? "+" : ""}
                {growthPct}% trend
              </span>
            </span>
          </div>
          <p className="text-xs text-[#64748b] mt-1">
            Daily gross revenue trajectory across active storefront checkouts & tracked orders
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Live KPI Readouts */}
          <div className="flex items-center gap-4 px-3.5 py-1.5 rounded-xl clay-inset">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-[#64748b] font-medium block">
                Period Total
              </span>
              <span className="text-sm font-semibold text-[#0f172a] font-mono-numbers">
                {formatRevenueFull(totalPeriodRevenue)}
              </span>
            </div>
            <div className="h-6 w-px bg-[#d8e1ea]" />
            <div>
              <span className="text-[10px] uppercase tracking-wider text-[#64748b] font-medium block">
                Tracked Orders
              </span>
              <span className="text-sm font-semibold text-[#2e7d32] font-mono-numbers">
                {formatRevenueFull(liveOrdersRevenue)}
              </span>
            </div>
          </div>

          {/* Range Switcher */}
          <div className="flex items-center clay-inset p-1 gap-1 text-xs font-medium">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`px-3 py-1 rounded-lg text-xs transition-all cursor-pointer ${
                  range === opt.id
                    ? "clay-btn-primary font-medium"
                    : "text-[#64748b] hover:text-[#0f172a] font-normal"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {onViewOrders && (
            <button
              type="button"
              onClick={onViewOrders}
              className="px-3 py-1.5 clay-btn text-xs font-medium text-[#0f172a] cursor-pointer"
            >
              View Orders
            </button>
          )}
        </div>
      </div>

      {/* Bklit UI LineChart with Hatched Backdrop Recipe */}
      {orders.length === 0 ? (
        <AdminNoDataElement
          icon={TrendingUp}
          title="No Revenue Data Yet"
          message="Revenue trajectory will appear here once storefront orders are placed."
          compact
        />
      ) : (
      <div className="w-full rounded-2xl border border-[#e2e8f0] bg-[var(--chart-background)] p-3 sm:p-4">
        <LineChart
          aspectRatio=""
          className="h-[260px] sm:h-[300px]"
          data={series}
          margin={{ top: 24, right: 20, bottom: 38, left: 56 }}
          xDataKey="date"
        >
          <Background fadeVerticalLength={33} pattern="diagonal-up" />
          <Line
            dataKey="revenue"
            glow
            stroke="var(--chart-line-primary)"
            strokeWidth={2.5}
          />
          <XAxis />
          <YAxis formatValue={formatRevenueAxis} numTicks={5} />
          <ChartTooltip
            panelStyle={{ borderColor: "var(--border)" }}
            rows={(point) => [
              {
                color: "var(--chart-line-primary)",
                label: "Revenue",
                value: formatRevenueFull(point.revenue),
              },
              {
                color: "var(--chart-line-secondary)",
                label: "Orders",
                value: Number(point.orders || 0),
              },
            ]}
          />
        </LineChart>
      </div>
      )}
    </div>
  );
}

export default RevenueChart;

