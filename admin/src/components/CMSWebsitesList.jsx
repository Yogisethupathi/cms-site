import React, { useState, useMemo } from "react";
import {
  Globe,
  CheckCircle2,
  ShoppingCart,
  RefreshCw,
  Search,
  Filter,
  Plus,
  ChevronDown,
  ExternalLink,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowRight,
  AlertTriangle,
  Radio,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Pencil,
  Eye,
  Copy,
  Layers,
} from "lucide-react";
import { toast } from "../utils/toast.js";
import { ScrollLetterReveal } from "@shared/scrollcraft";

export default function CMSWebsitesList({
  websites = [],
  onOpenAddModal,
  onOpenWebsiteDashboard,
  onSyncWebsite,
  onOpenEditor,
  onOpenLivePreview,
  currentUser,
  darkMode = false,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "connected" | "disconnected" | "sync_failed"
  const [typeFilter, setTypeFilter] = useState("all"); // "all" | "ecommerce" | "restaurant_cafe" | "other"
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [viewMode, setViewMode] = useState("table"); // "table" | "cards"
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = viewMode === "cards" ? 6 : 5;

  const isSuperAdmin = currentUser?.role === "super_admin";

  const handleCopyLink = (domain, e) => {
    if (e) e.stopPropagation();
    navigator.clipboard?.writeText(`https://${domain}`);
    toast.success(`Copied https://${domain} to clipboard!`);
  };

  // Filtered websites list
  const filteredWebsites = useMemo(() => {
    return websites.filter((site) => {
      const matchesSearch =
        site.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        site.domain.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && site.connectionStatus === "connected") ||
        (statusFilter === "inactive" && site.connectionStatus === "disconnected") ||
        site.connectionStatus === statusFilter;

      const matchesType =
        typeFilter === "all" || site.websiteType === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [websites, searchTerm, statusFilter, typeFilter]);

  // Pagination calculation
  const totalItems = filteredWebsites.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const paginatedWebsites = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredWebsites.slice(start, start + pageSize);
  }, [filteredWebsites, currentPage, pageSize]);

  // Aggregate stats calculated from actual real data
  const totalWebsitesCount = websites.length;
  const activeWebsitesCount = websites.filter(
    (w) => w.connectionStatus === "connected"
  ).length;
  const totalOrdersCount = websites.reduce(
    (sum, w) => sum + (w.ordersCount || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* ── TOP HEADER ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col items-start gap-1">
          <ScrollLetterReveal
            as="h1"
            text="CMS Websites"
            className="block text-xl font-bold tracking-tight text-[#0f172a]"
            mode="words"
          />
          <ScrollLetterReveal
            as="p"
            text="Manage, edit in builder, preview live, and track orders from all connected CMS websites"
            className="block text-xs text-[#64748b] mt-0.5"
            delayMs={60}
            mode="words"
          />
        </div>

        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2 clay-btn-primary text-white font-medium text-xs cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5 text-white" />
          <span>Add CMS Website</span>
        </button>
      </div>

      {/* ── 4 SUMMARY STAT CARDS (Claymorphic Tactile Cards - Anti-AI Slop: No Icon in Circle Boxes) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Card 1: Total Websites */}
        <div className="clay-card p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748b]">
              Total Websites
            </span>
            <Globe className="w-4 h-4 text-[#64748b]" />
          </div>
          <div className="text-2xl font-bold font-mono-numbers text-[#0f172a] mt-2 tracking-tight">
            {totalWebsitesCount}
          </div>
          <div className="text-[11px] text-[#64748b] mt-1 font-mono-numbers">
            {activeWebsitesCount} active online
          </div>
        </div>

        {/* Card 2: Active Websites */}
        <div className="clay-card p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748b]">
              Active Websites
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#2e7d32]" />
          </div>
          <div className="text-2xl font-bold font-mono-numbers text-[#0f172a] mt-2 tracking-tight">
            {activeWebsitesCount}
          </div>
          <div className="text-[11px] text-[#2e7d32] mt-1 font-medium flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2e7d32]" />
            <span>Synced & operational</span>
          </div>
        </div>

        {/* Card 3: Total Orders */}
        <div className="clay-card p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748b]">
              Total Orders
            </span>
            <ShoppingCart className="w-4 h-4 text-[#64748b]" />
          </div>
          <div className="text-2xl font-bold font-mono-numbers text-[#0f172a] mt-2 tracking-tight">
            {totalOrdersCount.toLocaleString()}
          </div>
          <div className="text-[11px] text-[#64748b] mt-1">
            Across connected storefronts
          </div>
        </div>

        {/* Card 4: Last Sync */}
        <div className="clay-card p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748b]">
              Last Published
            </span>
            <RefreshCw className="w-4 h-4 text-[#64748b]" />
          </div>
          <div className="text-2xl font-bold font-mono-numbers text-[#0f172a] mt-2 tracking-tight truncate">
            {(() => {
              const latest = websites.reduce((max, w) => {
                const t = new Date(w.publishedAt || w.lastSyncAt || w.updatedAt || 0).getTime();
                return t > max ? t : max;
              }, 0);
              if (!latest) return "No sites";
              const diffMin = Math.max(0, Math.floor((Date.now() - latest) / 60000));
              if (diffMin < 1) return "Just now";
              if (diffMin < 60) return `${diffMin} min${diffMin === 1 ? "" : "s"} ago`;
              const diffHr = Math.floor(diffMin / 60);
              if (diffHr < 24) return `${diffHr} hr${diffHr === 1 ? "" : "s"} ago`;
              return `${Math.floor(diffHr / 24)}d ago`;
            })()}
          </div>
          <div className="text-[11px] text-[#64748b] mt-1 truncate">
            {websites.length > 0 ? "Published storefront telemetry" : "Publish a site to connect"}
          </div>
        </div>
      </div>

      {/* ── SEARCH & FILTER CONTROLS BAR (Claymorphic Toolbar) ── */}
      <div className="clay-card p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Search input (Clay Inset) */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748b]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search websites by name or domain..."
            className="w-full pl-9 pr-3.5 py-2 text-xs clay-inset text-[#0f172a] placeholder-[#94a3b8] outline-none"
          />
        </div>

        {/* Filters and View Mode Switcher */}
        <div className="flex items-center gap-2.5">
          {/* Status selector */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="text-xs font-medium px-3 py-1.5 clay-btn text-[#0f172a] appearance-none pr-8 cursor-pointer outline-none"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="sync_failed">Sync Failed</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748b] pointer-events-none" />
          </div>

          {/* Type / Platform Filter Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setFilterMenuOpen(!filterMenuOpen)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium cursor-pointer transition-all ${
                typeFilter !== "all"
                  ? "clay-btn-primary"
                  : "clay-btn text-[#0f172a]"
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Filter</span>
              {typeFilter !== "all" && (
                <span className="w-1.5 h-1.5 rounded-full bg-white" />
              )}
            </button>

            {filterMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-48 rounded-xl border border-[#e6e6e6] bg-white shadow-lg p-2 z-40">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6b6b6b] px-2 py-1">
                  Website Type
                </div>
                <div className="space-y-0.5 mt-1">
                  {[
                    { id: "all", label: "All Types" },
                    { id: "ecommerce", label: "E-Commerce" },
                    { id: "restaurant_cafe", label: "Cafe & Restaurant" },
                    { id: "other", label: "Other CMS" },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setTypeFilter(t.id);
                        setFilterMenuOpen(false);
                        setCurrentPage(1);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        typeFilter === t.id
                          ? "bg-[#141414] text-white"
                          : "text-[#0a0a0a] hover:bg-[#f4f4f4]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* View Mode Toggle: Table vs Cards */}
          <div className="flex items-center rounded-lg border border-[#e6e6e6] p-0.5 bg-[#f8f8f8]">
            <button
              type="button"
              onClick={() => {
                setViewMode("table");
                setCurrentPage(1);
              }}
              title="Table View"
              className={`p-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-white text-[#0a0a0a] shadow-xs font-semibold"
                  : "text-[#6b6b6b] hover:text-[#0a0a0a]"
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode("cards");
                setCurrentPage(1);
              }}
              title="Cards Grid View"
              className={`p-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                viewMode === "cards"
                  ? "bg-white text-[#0a0a0a] shadow-xs font-semibold"
                  : "text-[#6b6b6b] hover:text-[#0a0a0a]"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ── 1. CARDS / GRID VIEW ── */}
      {viewMode === "cards" ? (
        <div className="space-y-4">
          {paginatedWebsites.length === 0 ? (
            <div className="bg-white border border-[#e6e6e6] rounded-xl p-12 text-center max-w-md mx-auto my-6">
              <Globe className="w-8 h-8 mx-auto mb-2 text-[#8c8c8c]" />
              <h4 className="text-sm font-semibold text-[#0a0a0a]">No Websites Found</h4>
              <p className="text-xs text-[#6b6b6b] mt-1">
                {searchTerm ? `No sites matched "${searchTerm}".` : "No CMS websites registered yet."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {paginatedWebsites.map((site) => {
                const isActive = site.connectionStatus === "connected";
                const isEcommerce = site.websiteType === "ecommerce";

                return (
                  <div
                    key={site.id}
                    className="bg-white border border-[#e6e6e6] rounded-xl transition-all duration-150 overflow-hidden flex flex-col group hover:border-[#141414]/30"
                  >
                    {/* Header Banner */}
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 border border-[#e6e6e6] bg-[#f8f8f8] text-[#0a0a0a]">
                              {site.avatarLetter || site.name.charAt(0)}
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-semibold text-[#0a0a0a] text-sm truncate">
                                {site.name}
                              </h3>
                              <div className="text-xs text-[#6b6b6b] font-mono flex items-center gap-1 mt-0.5">
                                <Globe className="w-3 h-3 text-[#8c8c8c] shrink-0" />
                                <span className="truncate">{site.domain}</span>
                              </div>
                            </div>
                          </div>

                          {/* Status Badge */}
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium shrink-0 ${
                              isActive
                                ? "bg-[#edf3ec] text-[#346538] border border-[#d6e7d4]"
                                : "bg-[#fdebec] text-[#9f2f2d] border border-[#f8d2d4]"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isActive ? "bg-[#346538]" : "bg-[#9f2f2d]"
                              }`}
                            />
                            <span>{isActive ? "Active" : "Inactive"}</span>
                          </span>
                        </div>

                        <p className="text-xs text-[#6b6b6b] line-clamp-2 leading-relaxed">
                          {site.description || "Connected CMS website workspace."}
                        </p>

                        <div className="flex items-center justify-between text-xs pt-2.5 border-t border-[#e6e6e6]">
                          <span className="text-[11px] font-medium text-[#6b6b6b]">
                            {site.cmsPlatformLabel || site.cmsPlatform}
                          </span>
                          <span className="font-semibold font-mono-numbers text-[#0a0a0a]">
                            {isEcommerce
                              ? `${(site.ordersCount || 0).toLocaleString()} Orders`
                              : `${(site.enquiriesCount || 0).toLocaleString()} Bookings`}
                          </span>
                        </div>
                      </div>

                      {/* Card Action Buttons */}
                      <div className="pt-3 border-t border-[#e6e6e6] flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenWebsiteDashboard(site)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#141414] hover:bg-black text-white font-medium text-xs shadow-xs transition-all cursor-pointer active:scale-[0.98]"
                          >
                            Dashboard
                          </button>
                          {onOpenEditor && (
                            <button
                              type="button"
                              onClick={() => onOpenEditor(site)}
                              className="px-2 py-1.5 rounded-lg border border-[#e6e6e6] bg-white hover:bg-[#f8f8f8] text-[#0a0a0a] text-xs font-medium flex items-center gap-1 cursor-pointer transition-colors active:scale-[0.98]"
                              title="Open in Builder"
                            >
                              <Pencil className="w-3 h-3 text-[#6b6b6b]" />
                              <span className="hidden sm:inline">Builder</span>
                            </button>
                          )}
                          {onOpenLivePreview && (
                            <button
                              type="button"
                              onClick={() => onOpenLivePreview(site)}
                              className="px-2 py-1.5 rounded-lg border border-[#e6e6e6] bg-white hover:bg-[#f8f8f8] text-[#0a0a0a] text-xs font-medium flex items-center gap-1 cursor-pointer transition-colors active:scale-[0.98]"
                              title="Live Website Preview"
                            >
                              <Eye className="w-3 h-3 text-[#6b6b6b]" />
                              <span className="hidden sm:inline">Preview</span>
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => handleCopyLink(site.domain, e)}
                            className="p-1.5 rounded-md text-[#6b6b6b] hover:text-[#0a0a0a] hover:bg-[#f8f8f8] transition-colors"
                            title="Copy Domain Link"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <a
                            href={`https://${site.domain}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-md text-[#6b6b6b] hover:text-[#0a0a0a] hover:bg-[#f8f8f8] transition-colors"
                            title="Visit Live Storefront"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* ── 2. DATA TABLE VIEW ── */
        <div className="bg-white border border-[#e6e6e6] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#e6e6e6] text-[10px] font-semibold uppercase tracking-wider bg-[#fafafa] text-[#6b6b6b]">
                  <th className="py-3 px-4">Website Name</th>
                  <th className="py-3 px-4">Domain</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center">Orders / Activity</th>
                  <th className="py-3 px-4">Last Sync</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e6e6e6]">
                {paginatedWebsites.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-[#6b6b6b]">
                      <Globe className="w-8 h-8 mx-auto mb-2 opacity-40 text-[#8c8c8c]" />
                      <div className="text-sm font-semibold text-[#0a0a0a]">
                        No websites found
                      </div>
                      <p className="text-xs text-[#6b6b6b] mt-1">
                        {searchTerm
                          ? `No sites match "${searchTerm}".`
                          : "No websites have been connected yet."}
                      </p>
                    </td>
                  </tr>
                ) : (
                  paginatedWebsites.map((site) => {
                    const isActive = site.connectionStatus === "connected";
                    const isEcommerce = site.websiteType === "ecommerce";

                    return (
                      <tr
                        key={site.id}
                        className="hover:bg-[#fcfcfc] transition-colors group"
                      >
                        {/* 1. Website Name & Avatar Badge */}
                        <td className="py-3 px-4 font-semibold">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 border border-[#e6e6e6] bg-[#f8f8f8] text-[#0a0a0a]">
                              {site.avatarLetter || site.name.charAt(0)}
                            </div>
                            <div>
                              <div className="font-semibold text-[#0a0a0a] text-xs md:text-sm">
                                {site.name}
                              </div>
                              <div className="text-[10px] text-[#6b6b6b] font-normal">
                                {site.cmsPlatformLabel || site.cmsPlatform}
                                {isSuperAdmin && site.assignedCustomerName && (
                                  <span className="ml-1.5 text-[#141414] font-medium">
                                    • {site.assignedCustomerName}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* 2. Domain */}
                        <td className="py-3 px-4">
                          <a
                            href={`https://${site.domain}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-xs text-[#6b6b6b] hover:text-[#0a0a0a] transition-colors"
                          >
                            <span>{site.domain}</span>
                            <ExternalLink className="w-3 h-3 opacity-60" />
                          </a>
                        </td>

                        {/* 3. Status Pill Badge */}
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                              isActive
                                ? "bg-[#edf3ec] text-[#346538] border border-[#d6e7d4]"
                                : "bg-[#fdebec] text-[#9f2f2d] border border-[#f8d2d4]"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isActive ? "bg-[#346538]" : "bg-[#9f2f2d]"
                              }`}
                            />
                            <span>{isActive ? "Active" : "Inactive"}</span>
                          </span>
                        </td>

                        {/* 4. Orders / Activity Count */}
                        <td className="py-3 px-4 text-center font-mono-numbers font-semibold text-[#0a0a0a] text-xs">
                          {isEcommerce ? (
                            <span>{(site.ordersCount || 0).toLocaleString()}</span>
                          ) : (
                            <span className="text-[#0a0a0a]">
                              {(site.enquiriesCount || 0).toLocaleString()}{" "}
                              <span className="text-[10px] text-[#6b6b6b] font-normal font-sans">
                                enquiries
                              </span>
                            </span>
                          )}
                        </td>

                        {/* 5. Published / Last Sync Date & Time */}
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#0a0a0a] text-xs">
                            {site.lastSyncText || (() => {
                              const rawTs = site.publishedAt || site.lastSyncAt || site.updatedAt;
                              if (!rawTs) return "—";
                              const diffMin = Math.max(0, Math.floor((Date.now() - new Date(rawTs).getTime()) / 60000));
                              if (diffMin < 1) return "Just now";
                              if (diffMin < 60) return `${diffMin} min${diffMin === 1 ? "" : "s"} ago`;
                              const diffHr = Math.floor(diffMin / 60);
                              return diffHr < 24 ? `${diffHr} hr${diffHr === 1 ? "" : "s"} ago` : `${Math.floor(diffHr / 24)}d ago`;
                            })()}
                          </div>
                          <div className="text-[10px] text-[#6b6b6b] font-mono-numbers">
                            {site.lastSyncDate || (() => {
                              const rawTs = site.publishedAt || site.lastSyncAt || site.updatedAt;
                              if (!rawTs) return "—";
                              const d = new Date(rawTs);
                              return isNaN(d.getTime()) ? "—" : d.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true });
                            })()}
                          </div>
                        </td>

                        {/* 6. Action Buttons */}
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {/* Track Orders button */}
                            <button
                              type="button"
                              onClick={() => onOpenWebsiteDashboard(site)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#141414] hover:bg-black text-white font-medium text-xs transition-all cursor-pointer active:scale-[0.98]"
                            >
                              <span>
                                {isEcommerce
                                  ? "Track Orders"
                                  : site.websiteType === "restaurant_cafe"
                                  ? "View Enquiries"
                                  : "View Activity"}
                              </span>
                            </button>

                            {/* Open in Builder quick button */}
                            {onOpenEditor && (
                              <button
                                type="button"
                                onClick={() => onOpenEditor(site)}
                                className="p-1.5 rounded-lg border border-[#e6e6e6] bg-white hover:bg-[#f8f8f8] text-[#0a0a0a] transition-colors cursor-pointer active:scale-[0.98]"
                                title="Open in Builder"
                              >
                                <Pencil className="w-3.5 h-3.5 text-[#6b6b6b]" />
                              </button>
                            )}

                            {/* Live Website Preview quick button */}
                            {onOpenLivePreview && (
                              <button
                                type="button"
                                onClick={() => onOpenLivePreview(site)}
                                className="p-1.5 rounded-lg border border-[#e6e6e6] bg-white hover:bg-[#f8f8f8] text-[#0a0a0a] transition-colors cursor-pointer active:scale-[0.98]"
                                title="Live Website Preview"
                              >
                                <Eye className="w-3.5 h-3.5 text-[#6b6b6b]" />
                              </button>
                            )}

                            {/* 3-dot More Menu */}
                            <div className="relative">
                              <button
                                type="button"
                                onClick={() =>
                                  setActiveMenuId(
                                    activeMenuId === site.id ? null : site.id
                                  )
                                }
                                className="p-1.5 rounded-lg text-[#6b6b6b] hover:text-[#0a0a0a] hover:bg-[#f8f8f8] transition-colors cursor-pointer"
                                title="More options"
                              >
                                <MoreVertical className="w-3.5 h-3.5" />
                              </button>

                              {activeMenuId === site.id && (
                                <div className="absolute right-0 mt-1 w-48 rounded-xl border border-[#e6e6e6] bg-white shadow-lg p-1.5 z-50 text-left">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onOpenWebsiteDashboard(site);
                                      setActiveMenuId(null);
                                    }}
                                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#0a0a0a] hover:bg-[#f4f4f4] transition-colors"
                                  >
                                    Open Dashboard
                                  </button>
                                  {onOpenEditor && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onOpenEditor(site);
                                        setActiveMenuId(null);
                                      }}
                                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#0a0a0a] hover:bg-[#f4f4f4] transition-colors flex items-center justify-between"
                                    >
                                      <span>Open in Builder</span>
                                      <Pencil className="w-3 h-3 text-[#6b6b6b]" />
                                    </button>
                                  )}
                                  {onOpenLivePreview && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onOpenLivePreview(site);
                                        setActiveMenuId(null);
                                      }}
                                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#0a0a0a] hover:bg-[#f4f4f4] transition-colors flex items-center justify-between"
                                    >
                                      <span>Live Preview</span>
                                      <Eye className="w-3 h-3 text-[#6b6b6b]" />
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onSyncWebsite(site.id);
                                      setActiveMenuId(null);
                                    }}
                                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#0a0a0a] hover:bg-[#f4f4f4] transition-colors flex items-center justify-between"
                                  >
                                    <span>Sync Now</span>
                                    <RefreshCw className="w-3 h-3 text-[#6b6b6b]" />
                                  </button>
                                  <a
                                    href={`https://${site.domain}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#0a0a0a] hover:bg-[#f4f4f4] transition-colors flex items-center justify-between"
                                  >
                                    <span>Visit Storefront</span>
                                    <ExternalLink className="w-3 h-3 text-[#6b6b6b]" />
                                  </a>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      handleCopyLink(site.domain, e);
                                      setActiveMenuId(null);
                                    }}
                                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#0a0a0a] hover:bg-[#f4f4f4] transition-colors flex items-center justify-between"
                                  >
                                    <span>Copy Public Link</span>
                                    <Copy className="w-3 h-3 text-[#6b6b6b]" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* ── PAGINATION BAR ── */}
          <div className="py-2.5 px-4 border-t border-[#e6e6e6] bg-[#fafafa] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#6b6b6b]">
            <div>
              Showing{" "}
              <span className="font-semibold font-mono-numbers text-[#0a0a0a]">
                {totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1}
              </span>{" "}
              to{" "}
              <span className="font-semibold font-mono-numbers text-[#0a0a0a]">
                {Math.min(currentPage * pageSize, totalItems)}
              </span>{" "}
              of{" "}
              <span className="font-semibold font-mono-numbers text-[#0a0a0a]">
                {totalItems}
              </span>{" "}
              websites
            </div>

            <div className="flex items-center gap-1 self-center sm:self-auto">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(1)}
                className="p-1 rounded-md border border-[#e6e6e6] bg-white disabled:opacity-30 hover:bg-[#f4f4f4] transition-colors cursor-pointer text-[#0a0a0a]"
                title="First Page"
              >
                <ChevronsLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-1 rounded-md border border-[#e6e6e6] bg-white disabled:opacity-30 hover:bg-[#f4f4f4] transition-colors cursor-pointer text-[#0a0a0a]"
                title="Previous Page"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={`min-w-6 h-6 px-1.5 rounded-md font-mono-numbers text-xs transition-colors cursor-pointer ${
                    currentPage === page
                      ? "bg-[#141414] text-white font-semibold"
                      : "border border-[#e6e6e6] bg-white hover:bg-[#f4f4f4] text-[#0a0a0a]"
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="p-1 rounded-md border border-[#e6e6e6] bg-white disabled:opacity-30 hover:bg-[#f4f4f4] transition-colors cursor-pointer text-[#0a0a0a]"
                title="Next Page"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(totalPages)}
                className="p-1 rounded-md border border-[#e6e6e6] bg-white disabled:opacity-30 hover:bg-[#f4f4f4] transition-colors cursor-pointer text-[#0a0a0a]"
                title="Last Page"
              >
                <ChevronsRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
