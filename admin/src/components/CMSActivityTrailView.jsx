import React, { useState, useMemo } from "react";
import {
  Clock,
  ShieldCheck,
  Globe,
  ShoppingBag,
  Package,
  Layers,
  Search,
  CheckCircle2,
  AlertTriangle,
  FileText,
  User,
} from "lucide-react";
import { getStoredAuditLogs } from "../utils/cmsTrackerData.js";

export default function CMSActivityTrailView({ darkMode = false }) {
  const [filterType, setFilterType] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // System audit logs
  const systemLogs = useMemo(() => getStoredAuditLogs(), []);

  // Personal creator revision events
  const creatorLogs = [
    {
      id: "rev_1",
      action: "Published site update",
      target: "The Rameshwaram Cafe Heritage",
      actor: "Marcus Vance",
      status: "success",
      timestamp: "2 hours ago",
      details: "Edge deployed block layout changes and hero header updates.",
      category: "builder",
    },
    {
      id: "rev_2",
      action: "Created new page draft",
      target: "Aura Minimalist Architecture Portfolio",
      actor: "Marcus Vance",
      status: "info",
      timestamp: "3 days ago",
      details: "Initial block scaffolding generated with responsive columns.",
      category: "builder",
    },
    {
      id: "rev_3",
      action: "Generated Live QR Code & Domain link",
      target: "Third Wave Coffee Flagship",
      actor: "Marcus Vance",
      status: "success",
      timestamp: "5 days ago",
      details: "Configured custom apex domain and verified SSL certificate.",
      category: "domain",
    },
  ];

  // Combined trail
  const combinedTrail = useMemo(() => {
    const formattedSystem = systemLogs.map((log) => ({
      ...log,
      category: log.action.includes("ORDER")
        ? "order"
        : log.action.includes("STOCK") || log.action.includes("PRODUCT")
        ? "product"
        : log.action.includes("RESERVATION") || log.action.includes("ENQUIRY")
        ? "enquiry"
        : "system",
    }));

    return [...creatorLogs, ...formattedSystem];
  }, [systemLogs]);

  // Filtered trail
  const filteredTrail = useMemo(() => {
    return combinedTrail.filter((item) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        item.action.toLowerCase().includes(q) ||
        item.target.toLowerCase().includes(q) ||
        item.actor.toLowerCase().includes(q) ||
        (item.details && item.details.toLowerCase().includes(q));

      const matchesType =
        filterType === "all" || item.category === filterType;

      return matchesSearch && matchesType;
    });
  }, [combinedTrail, searchQuery, filterType]);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* ── 1. HEADER ── */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <h1 className="text-xl font-bold tracking-tight text-[#0a0a0a]">
            Activity Trail & System Audit
          </h1>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#f4f4f4] text-[#6b6b6b] border border-[#e6e6e6]">
            Immutable Chronology
          </span>
        </div>
        <p className="text-xs text-[#6b6b6b]">
          Chronological record of publishing events, order status transitions, stock reorders, and website modifications
        </p>
      </div>

      {/* ── 2. SEARCH & FILTER BAR ── */}
      <div className="bg-white border border-[#e6e6e6] rounded-xl p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8c8c8c]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search activity by target, actor, action..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#e6e6e6] bg-[#f8f8f8] text-[#0a0a0a] placeholder-[#8c8c8c] outline-none transition-colors focus:border-[#0a0a0a] focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="text-xs px-2.5 py-1.5 rounded-lg border border-[#e6e6e6] bg-white text-[#0a0a0a] outline-none cursor-pointer hover:bg-[#f8f8f8]"
          >
            <option value="all">All Activities</option>
            <option value="builder">Site Builder & Deploys</option>
            <option value="order">Orders & Deliveries</option>
            <option value="product">Products & Stock</option>
            <option value="enquiry">Enquiries & Bookings</option>
            <option value="system">System Telemetry</option>
          </select>
        </div>
      </div>

      {/* ── 3. TIMELINE LIST ── */}
      <div className="bg-white border border-[#e6e6e6] rounded-xl divide-y divide-[#e6e6e6] overflow-hidden">
        {filteredTrail.length === 0 ? (
          <div className="p-12 text-center text-[#8c8c8c]">
            <Clock className="w-8 h-8 mx-auto mb-2 opacity-30 text-[#8c8c8c]" />
            <p className="text-sm font-semibold text-[#0a0a0a]">No activity records found</p>
          </div>
        ) : (
          filteredTrail.map((item) => (
            <div
              key={item.id}
              className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors hover:bg-[#fcfcfc]"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#f8f8f8] border border-[#e6e6e6] text-[#0a0a0a] flex items-center justify-center shrink-0 mt-0.5">
                  {item.category === "order" && <ShoppingBag className="w-4 h-4" />}
                  {item.category === "product" && <Package className="w-4 h-4" />}
                  {item.category === "enquiry" && <Layers className="w-4 h-4" />}
                  {item.category === "builder" && <Globe className="w-4 h-4" />}
                  {item.category === "system" && <Clock className="w-4 h-4" />}
                </div>

                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-semibold text-[#0a0a0a] truncate">
                    {item.action}:{" "}
                    <span className="text-[#0a0a0a] font-bold">
                      {item.target}
                    </span>
                  </div>
                  {item.details && (
                    <p className="text-xs text-[#6b6b6b] mt-0.5 line-clamp-2">
                      {item.details}
                    </p>
                  )}
                  <div className="flex items-center gap-2 text-[10px] text-[#8c8c8c] mt-1 font-mono-numbers">
                    <span>By {item.actor}</span>
                    <span>•</span>
                    <span>{item.timestamp}</span>
                  </div>
                </div>
              </div>

              <div className="shrink-0 sm:self-center">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium capitalize ${
                    item.status === "success"
                      ? "bg-[#edf3ec] text-[#346538] border border-[#d6e7d4]"
                      : item.status === "warning"
                      ? "bg-[#fbf3db] text-[#956400] border border-[#f5e6b8]"
                      : "bg-[#e1f3fe] text-[#1f6c9f] border border-[#c8e8fd]"
                  }`}
                >
                  {item.status === "success" && <CheckCircle2 className="w-3 h-3" />}
                  {item.status === "warning" && <AlertTriangle className="w-3 h-3" />}
                  <span>{item.category}</span>
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
