import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import {
  Terminal,
  Search,
  CheckCircle2,
  X,
  Trash2,
  Copy,
  Check,
  Clock,
  AlertTriangle,
  ArrowUpDown,
  Filter,
  RefreshCw,
  Calendar,
  User,
  Tag,
  ChevronRight,
  ChevronLeft,
  Layers,
  Sparkles,
  Info,
  Image as ImageIcon,
  Maximize2,
  ExternalLink,
} from "lucide-react";
import { updateTicket, deleteTicket } from "@shared/utils/ticketService.js";
import toast from "../utils/toast.js";

// Tickets are strictly loaded live from MongoDB (no seed archive tickets)
const ARCHIVE_SEED_TICKETS = [];

export default function TicketsConsole({
  tickets = [],
  searchQuery = "",
  onSearchChange,
}) {
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [customDate, setCustomDate] = useState("");
  const [resolutionInput, setResolutionInput] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  // Custom confirmation popup for delete
  const [ticketToDelete, setTicketToDelete] = useState(null);
  const [lightboxState, setLightboxState] = useState(null);

  // Infinite Scroll state
  const [visibleCount, setVisibleCount] = useState(12);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const scrollContainerRef = useRef(null);

  // Combine real tickets from service with archive seeds to ensure endless smooth infinite scrolling
  const combinedTickets = useMemo(() => {
    const existingIds = new Set(tickets.map((t) => t.id));
    const dedupedArchive = ARCHIVE_SEED_TICKETS.filter((a) => !existingIds.has(a.id));
    return [...tickets, ...dedupedArchive];
  }, [tickets]);

  // Derived metrics (strictly authentic calculations)
  const metrics = useMemo(() => {
    const total = combinedTickets.length;
    const open = combinedTickets.filter((t) => t.status === "open").length;
    const inProgress = combinedTickets.filter((t) => t.status === "in_progress").length;
    const resolved = combinedTickets.filter((t) => t.status === "resolved").length;
    const critical = combinedTickets.filter(
      (t) => t.severity === "critical" && t.status !== "resolved"
    ).length;
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;
    return { total, open, inProgress, resolved, critical, resolutionRate };
  }, [combinedTickets]);

  // Filtered tickets
  const filteredTickets = useMemo(() => {
    return combinedTickets.filter((ticket) => {
      if (statusFilter !== "all" && ticket.status !== statusFilter) return false;
      if (severityFilter !== "all" && ticket.severity !== severityFilter) return false;

      // Date Filtering
      if (dateFilter !== "all") {
        const ticketDate = new Date(ticket.createdAt);
        const ticketTime = ticketDate.getTime();
        const now = Date.now();

        if (dateFilter === "today") {
          const todayStart = new Date();
          todayStart.setHours(0, 0, 0, 0);
          if (ticketTime < todayStart.getTime()) return false;
        } else if (dateFilter === "24h") {
          if (now - ticketTime > 24 * 60 * 60 * 1000) return false;
        } else if (dateFilter === "7d") {
          if (now - ticketTime > 7 * 24 * 60 * 60 * 1000) return false;
        } else if (dateFilter === "30d") {
          if (now - ticketTime > 30 * 24 * 60 * 60 * 1000) return false;
        } else if (dateFilter === "custom" && customDate) {
          const yyyyMmDd = ticketDate.toISOString().split("T")[0];
          if (yyyyMmDd !== customDate) return false;
        }
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const idMatch = (ticket.id || "").toLowerCase().includes(q);
        const nameMatch = (ticket.fromName || "").toLowerCase().includes(q);
        const issueMatch = (ticket.issue || "").toLowerCase().includes(q);
        const descMatch = (ticket.description || "").toLowerCase().includes(q);
        const catMatch = (ticket.category || "").toLowerCase().includes(q);
        return idMatch || nameMatch || issueMatch || descMatch || catMatch;
      }
      return true;
    });
  }, [combinedTickets, statusFilter, severityFilter, dateFilter, customDate, searchQuery]);

  // Automatically select first ticket if none selected and items exist
  useEffect(() => {
    if (!selectedTicketId && filteredTickets.length > 0) {
      setSelectedTicketId(filteredTickets[0].id);
      setResolutionInput(filteredTickets[0].resolutionNotes || "");
    }
  }, [filteredTickets, selectedTicketId]);

  // Selected ticket
  const selectedTicket = useMemo(() => {
    return filteredTickets.find((t) => t.id === selectedTicketId) || combinedTickets.find((t) => t.id === selectedTicketId) || null;
  }, [filteredTickets, combinedTickets, selectedTicketId]);

  // Sliced tickets for Infinite Scroll display
  const displayedTickets = useMemo(() => {
    return filteredTickets.slice(0, visibleCount);
  }, [filteredTickets, visibleCount]);

  const hasMoreTickets = visibleCount < filteredTickets.length;

  // Infinite Scroll handler on the table container
  const handleScroll = useCallback(() => {
    if (!scrollContainerRef.current || isLoadingMore || !hasMoreTickets) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    if (scrollHeight - scrollTop - clientHeight < 70) {
      setIsLoadingMore(true);
      setTimeout(() => {
        setVisibleCount((prev) => Math.min(prev + 8, filteredTickets.length));
        setIsLoadingMore(false);
      }, 250);
    }
  }, [isLoadingMore, hasMoreTickets, filteredTickets.length]);

  // Status transition
  const handleStatusChange = (id, newStatus) => {
    const updated = updateTicket(id, { status: newStatus });
    if (updated) {
      toast.success(`Ticket ${id} marked as ${newStatus.replace("_", " ")}`);
    }
  };

  // Save notes
  const handleSaveNotes = (id) => {
    const updated = updateTicket(id, { resolutionNotes: resolutionInput });
    if (updated) {
      toast.success("Resolution notes saved");
    }
  };

  // Custom Delete Trigger
  const promptDeleteTicket = (ticket, e) => {
    if (e) e.stopPropagation();
    setTicketToDelete(ticket);
  };

  // Confirm Delete
  const handleConfirmDelete = () => {
    if (!ticketToDelete) return;
    deleteTicket(ticketToDelete.id);
    if (selectedTicketId === ticketToDelete.id) {
      const remaining = filteredTickets.filter((t) => t.id !== ticketToDelete.id);
      setSelectedTicketId(remaining.length > 0 ? remaining[0].id : null);
    }
    toast.success(`Ticket ${ticketToDelete.id} deleted`);
    setTicketToDelete(null);
  };

  const handleCopyId = (id, e) => {
    if (e) e.stopPropagation();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(id);
      setCopiedId(id);
      toast.success("Copied ticket ID!");
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const getSeverityBadge = (sev) => {
    switch (sev) {
      case "critical":
        return "bg-rose-50 text-rose-700 border-rose-200 font-bold";
      case "high":
        return "bg-amber-50 text-amber-800 border-amber-200 font-bold";
      case "medium":
        return "bg-yellow-50 text-yellow-800 border-yellow-200 font-semibold";
      case "low":
        return "bg-blue-50 text-blue-700 border-blue-200 font-medium";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  const getStatusDot = (st) => {
    switch (st) {
      case "resolved":
        return "bg-emerald-500";
      case "in_progress":
        return "bg-amber-500 animate-pulse";
      default:
        return "bg-blue-500";
    }
  };

  return (
    <div className="space-y-4">
      {/* Metrics Row (Light theme data tiles) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-3.5 rounded-xl bg-white border border-[#e5e7eb] shadow-xs">
          <div className="text-[11px] font-mono text-[#6b7280]">Total Tickets</div>
          <div className="text-xl font-bold font-mono text-[#09090b] mt-1">
            {metrics.total}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-white border border-[#e5e7eb] shadow-xs">
          <div className="text-[11px] font-mono text-[#2563eb] flex items-center gap-1.5 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2563eb]" />
            <span>Open</span>
          </div>
          <div className="text-xl font-bold font-mono text-[#09090b] mt-1">
            {metrics.open}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-white border border-[#e5e7eb] shadow-xs">
          <div className="text-[11px] font-mono text-[#d97706] flex items-center gap-1.5 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#d97706] animate-pulse" />
            <span>In Progress</span>
          </div>
          <div className="text-xl font-bold font-mono text-[#09090b] mt-1">
            {metrics.inProgress}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-white border border-[#e5e7eb] shadow-xs">
          <div className="text-[11px] font-mono text-[#059669] flex items-center gap-1.5 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#059669]" />
            <span>Resolved</span>
          </div>
          <div className="text-xl font-bold font-mono text-[#09090b] mt-1">
            {metrics.resolved}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-white border border-[#e5e7eb] shadow-xs">
          <div className="text-[11px] font-mono text-[#dc2626] flex items-center gap-1.5 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#dc2626]" />
            <span>Critical</span>
          </div>
          <div className="text-xl font-bold font-mono text-[#09090b] mt-1">
            {metrics.critical}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-white border border-[#e5e7eb] shadow-xs">
          <div className="text-[11px] font-mono text-[#6b7280]">Resolution Rate</div>
          <div className="text-xl font-bold font-mono text-[#09090b] mt-1">
            {metrics.resolutionRate}%
          </div>
        </div>
      </div>

      {/* Filter Header Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 rounded-xl bg-white border border-[#e5e7eb] shadow-xs">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter tickets by ID, issue, reporter..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-[#f9fafb] border border-[#d1d5db] text-[#111827] placeholder-[#9ca3af] outline-none focus:border-[#5e6ad2] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Date Filter Dropdown */}
          <div className="relative flex items-center">
            <Calendar className="w-3.5 h-3.5 text-[#9ca3af] absolute left-2.5 pointer-events-none" />
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="pl-8 pr-2.5 py-1.5 text-xs font-medium rounded-lg bg-white border border-[#d1d5db] text-[#374151] outline-none focus:border-[#5e6ad2] cursor-pointer"
              title="Filter tickets by submission date"
            >
              <option value="all">Date: All Time</option>
              <option value="today">Today</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="custom">Specific Date...</option>
            </select>
          </div>

          {dateFilter === "custom" && (
            <input
              type="date"
              value={customDate}
              onChange={(e) => setCustomDate(e.target.value)}
              className="px-2 py-1 text-xs font-medium rounded-lg bg-white border border-[#d1d5db] text-[#374151] outline-none focus:border-[#5e6ad2]"
            />
          )}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-white border border-[#d1d5db] text-[#374151] outline-none focus:border-[#5e6ad2] cursor-pointer"
          >
            <option value="all">Status: All</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-white border border-[#d1d5db] text-[#374151] outline-none focus:border-[#5e6ad2] cursor-pointer"
          >
            <option value="all">Severity: All</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          {(statusFilter !== "all" || severityFilter !== "all" || dateFilter !== "all" || searchQuery) && (
            <button
              onClick={() => {
                setStatusFilter("all");
                setSeverityFilter("all");
                setDateFilter("all");
                setCustomDate("");
                onSearchChange("");
              }}
              className="px-2 py-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
              title="Reset all filters"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* ── MASTER-DETAIL LAYOUT: Modern Infinite-Scroll Data Grid (Left) + Detail Inspector (Right) ── */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        
        {/* ── EXCEL-INSPIRED HIGH-DENSITY DATA TABLE (7 Cols) ── */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-[#e5e7eb] shadow-xs overflow-hidden flex flex-col">
          
          {/* Table Header Bar */}
          <div className="px-3.5 py-2.5 bg-[#f8fafc] border-b border-[#e5e7eb] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 font-mono font-bold text-[#334155]">
              <Layers className="w-3.5 h-3.5 text-[#6366f1]" />
              <span className="uppercase tracking-wider text-[11px]">Tickets Stream Grid</span>
              <span className="px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 text-[10px] font-bold border border-indigo-200">
                {filteredTickets.length} issues
              </span>
            </div>
            <div className="text-[11px] text-[#64748b] flex items-center gap-1.5 font-medium">
              <span>Click any row to inspect</span>
            </div>
          </div>

          {/* Scrollable Table Viewport with Infinite Scroll */}
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="overflow-x-auto overflow-y-auto max-h-[580px] site-content-scroll select-none"
          >
            <table className="w-full text-left border-collapse min-w-[620px]">
              {/* Sticky Table Columns Header (Excel-inspired, modern aesthetic) */}
              <thead className="sticky top-0 z-20 bg-[#f8fafc] border-b border-[#cbd5e1] text-[10px] font-mono uppercase tracking-wider text-[#475569]">
                <tr>
                  <th className="py-2.5 px-3 w-10 text-center font-bold border-r border-[#e2e8f0]">#</th>
                  <th className="py-2.5 px-3 w-24 font-bold border-r border-[#e2e8f0]">ID</th>
                  <th className="py-2.5 px-3 w-22 font-bold border-r border-[#e2e8f0]">Severity</th>
                  <th className="py-2.5 px-3 w-24 font-bold border-r border-[#e2e8f0]">Status</th>
                  <th className="py-2.5 px-3.5 font-bold border-r border-[#e2e8f0]">Issue Summary</th>
                  <th className="py-2.5 px-3 w-32 font-bold border-r border-[#e2e8f0] hidden sm:table-cell">Category</th>
                  <th className="py-2.5 px-3 w-28 font-bold border-r border-[#e2e8f0] hidden md:table-cell">Reporter</th>
                  <th className="py-2.5 px-3 w-24 text-right font-bold">Time</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#f1f5f9] text-xs font-sans">
                {displayedTickets.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-16 text-center text-[#64748b]">
                      <Terminal className="w-7 h-7 text-[#94a3b8] mx-auto mb-2 opacity-50" />
                      <div className="font-semibold text-slate-800 text-xs">No matching tickets found</div>
                      <p className="text-[11px] text-[#94a3b8] mt-1">Try adjusting the filter criteria or search query.</p>
                    </td>
                  </tr>
                ) : (
                  displayedTickets.map((ticket, idx) => {
                    const isSelected = ticket.id === selectedTicketId;
                    const isResolved = ticket.status === "resolved";
                    const isInProgress = ticket.status === "in_progress";

                    return (
                      <tr
                        key={ticket.id}
                        onClick={() => {
                          setSelectedTicketId(ticket.id);
                          setResolutionInput(ticket.resolutionNotes || "");
                        }}
                        className={`transition-colors cursor-pointer group ${
                          isSelected
                            ? "bg-[#eef2ff] hover:bg-[#e0e7ff] text-[#1e1b4b] font-medium"
                            : idx % 2 === 0
                            ? "bg-white hover:bg-[#f8fafc] text-[#1e293b]"
                            : "bg-[#fcfdfd] hover:bg-[#f8fafc] text-[#1e293b]"
                        }`}
                      >
                        {/* Row Index */}
                        <td
                          className={`py-2 px-2 text-center font-mono text-[10px] border-r border-[#f1f5f9] ${
                            isSelected
                              ? "bg-indigo-600 text-white font-bold"
                              : "text-[#94a3b8] group-hover:text-[#475569]"
                          }`}
                        >
                          {idx + 1}
                        </td>

                        {/* ID */}
                        <td className="py-2 px-3 font-mono font-bold text-xs text-[#4f46e5] border-r border-[#f1f5f9] whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <span>{ticket.id}</span>
                            <button
                              onClick={(e) => handleCopyId(ticket.id, e)}
                              className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-400 hover:text-slate-700 transition-opacity"
                              title="Copy ID"
                            >
                              <Copy className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        </td>

                        {/* Severity */}
                        <td className="py-2 px-2 border-r border-[#f1f5f9] whitespace-nowrap">
                          <span
                            className={`text-[9px] uppercase tracking-wider px-2 py-0.5 rounded border inline-block ${getSeverityBadge(
                              ticket.severity
                            )}`}
                          >
                            {ticket.severity}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="py-2 px-3 border-r border-[#f1f5f9] whitespace-nowrap">
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                            <span className={`w-1.5 h-1.5 rounded-full ${getStatusDot(ticket.status)}`} />
                            <span
                              className={`capitalize ${
                                isResolved
                                  ? "text-emerald-700"
                                  : isInProgress
                                  ? "text-amber-700"
                                  : "text-blue-700"
                              }`}
                            >
                              {ticket.status.replace("_", " ")}
                            </span>
                          </div>
                        </td>

                        {/* Issue Summary */}
                        <td className="py-2 px-3.5 border-r border-[#f1f5f9] max-w-[240px]">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="truncate font-semibold text-[#0f172a]" title={ticket.issue}>
                              {ticket.issue}
                            </span>
                            {Array.isArray(ticket.attachments) && ticket.attachments.length > 0 && (
                              <span
                                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[9px] font-mono font-bold shrink-0"
                                title={`${ticket.attachments.length} screenshot(s) attached`}
                              >
                                <ImageIcon className="w-2.5 h-2.5" />
                                {ticket.attachments.length}
                              </span>
                            )}
                          </div>
                          <div className="truncate text-[10px] text-[#64748b] font-normal leading-tight mt-0.5">
                            {ticket.description}
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-2 px-3 border-r border-[#f1f5f9] text-[11px] text-[#475569] hidden sm:table-cell whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium border border-slate-200 inline-block truncate max-w-[110px]">
                            {ticket.category || "General"}
                          </span>
                        </td>

                        {/* Reporter */}
                        <td className="py-2 px-3 border-r border-[#f1f5f9] text-[11px] text-[#475569] hidden md:table-cell whitespace-nowrap">
                          <span className="truncate max-w-[100px] block font-medium" title={ticket.fromName}>
                            {(ticket.fromName || "Staff").split("(")[0].trim()}
                          </span>
                        </td>

                        {/* Timestamp */}
                        <td className="py-2 px-3 text-right font-mono text-[10px] text-[#64748b] whitespace-nowrap">
                          {new Date(ticket.createdAt).toLocaleDateString([], { month: "short", day: "numeric" })}
                        </td>
                      </tr>
                    );
                  })
                )}

                {/* Infinite Scroll Indicator at bottom of table */}
                {hasMoreTickets && (
                  <tr>
                    <td colSpan={8} className="py-3 text-center bg-[#f8fafc] text-xs text-[#64748b]">
                      {isLoadingMore ? (
                        <div className="flex items-center justify-center gap-2 text-indigo-600 font-medium">
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Streaming next batch of tickets...</span>
                        </div>
                      ) : (
                        <div className="text-[11px] text-[#94a3b8] font-mono">
                          ↓ Scroll to seamlessly load more ({displayedTickets.length} of {filteredTickets.length} displayed)
                        </div>
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer Status Bar */}
          <div className="px-3.5 py-2 bg-[#f8fafc] border-t border-[#e2e8f0] text-[11px] font-mono text-[#64748b] flex items-center justify-between">
            <div>
              Loaded <span className="font-bold text-slate-900">{displayedTickets.length}</span> of{" "}
              <span className="font-bold text-slate-900">{filteredTickets.length}</span> records
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Infinite Stream Ready</span>
            </div>
          </div>
        </div>

        {/* ── REGARDING INFO PANE (Right Side / 5 Cols) ── */}
        <div className="xl:col-span-5 sticky top-20">
          {selectedTicket ? (
            <div className="p-5 rounded-2xl bg-white border border-[#e5e7eb] space-y-4 shadow-sm animate-in fade-in duration-200">
              {/* Header with ID, Badges, and Close */}
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#e5e7eb]">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-[#4f46e5]">
                      {selectedTicket.id}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleCopyId(selectedTicket.id, e)}
                      className="p-1 rounded text-[#9ca3af] hover:text-[#111827] hover:bg-[#f3f4f6] transition-colors cursor-pointer"
                      title="Copy Ticket ID"
                    >
                      {copiedId === selectedTicket.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <span
                      className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border ${getSeverityBadge(
                        selectedTicket.severity
                      )}`}
                    >
                      {selectedTicket.severity}
                    </span>
                    <span className="text-[10px] text-[#475569] font-medium px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
                      {selectedTicket.category || "General"}
                    </span>
                  </div>
                  <h2 className="text-sm font-bold text-[#09090b] mt-2 leading-snug">
                    {selectedTicket.issue}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => promptDeleteTicket(selectedTicket)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                  title="Delete Ticket"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Meta Grid */}
              <div className="grid grid-cols-1 gap-1.5 text-xs text-[#374151] bg-[#f9fafb] p-3 rounded-xl border border-[#e5e7eb]">
                <div className="flex items-center justify-between">
                  <span className="text-[#64748b] text-[11px] font-medium flex items-center gap-1">
                    <User className="w-3 h-3" /> Reported By:
                  </span>
                  <span className="font-semibold text-slate-900 truncate max-w-[200px]">
                    {selectedTicket.fromName}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748b] text-[11px] font-medium flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Submitted:
                  </span>
                  <span className="font-mono text-[11px] text-slate-700">
                    {new Date(selectedTicket.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748b] text-[11px] font-medium flex items-center gap-1">
                    <Tag className="w-3 h-3" /> Category:
                  </span>
                  <span className="font-medium text-slate-800">
                    {selectedTicket.category || "General"}
                  </span>
                </div>
              </div>

              {/* Full Detailed Issue Description */}
              <div>
                <div className="text-[10px] font-mono font-bold text-[#64748b] uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Info className="w-3 h-3 text-indigo-500" />
                  <span>Detailed Issue Description</span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs text-[#334155] leading-relaxed whitespace-pre-wrap font-sans">
                  {selectedTicket.description}
                </div>
              </div>

              {/* Screenshots & Image Attachments */}
              {Array.isArray(selectedTicket.attachments) && selectedTicket.attachments.length > 0 && (
                <div>
                  <div className="text-[10px] font-mono font-bold text-[#64748b] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <ImageIcon className="w-3 h-3 text-indigo-500" />
                    <span>Screenshots &amp; Attachments ({selectedTicket.attachments.length})</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {selectedTicket.attachments.map((att, idx) => {
                      const imgUrl = typeof att === "string" ? att : att?.url;
                      const imgName =
                        (typeof att === "object" && att?.name) || `Screenshot ${idx + 1}`;
                      if (!imgUrl) return null;
                      return (
                        <button
                          key={`${imgUrl}-${idx}`}
                          type="button"
                          onClick={() =>
                            setLightboxState({
                              items: selectedTicket.attachments
                                .map((item, i) => ({
                                  url: typeof item === "string" ? item : item?.url,
                                  name:
                                    (typeof item === "object" && item?.name) ||
                                    `Screenshot ${i + 1}`,
                                }))
                                .filter((item) => Boolean(item.url)),
                              index: idx,
                            })
                          }
                          className="group relative rounded-xl border border-[#e2e8f0] bg-[#f8fafc] overflow-hidden text-left hover:border-indigo-300 transition-colors cursor-pointer"
                          title={`View ${imgName}`}
                        >
                          <div className="relative h-28 bg-slate-100 overflow-hidden">
                            <img
                              src={imgUrl}
                              alt={imgName}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-150"
                            />
                            <span className="absolute top-1.5 right-1.5 p-1 rounded-md bg-slate-900/70 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                              <Maximize2 className="w-3 h-3" />
                            </span>
                          </div>
                          <div className="px-2.5 py-1.5 border-t border-[#e2e8f0] bg-white">
                            <p className="text-[11px] font-medium text-slate-700 truncate">
                              {imgName}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Status Action Buttons */}
              <div>
                <div className="text-[10px] font-mono font-bold text-[#64748b] uppercase tracking-wider mb-2">
                  Triage Status
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedTicket.id, "open")}
                    className={`px-2 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      selectedTicket.status === "open"
                        ? "bg-[#eff6ff] text-[#2563eb] border-[#bfdbfe] shadow-2xs"
                        : "bg-white text-[#6b7280] border-[#d1d5db] hover:text-[#111827]"
                    }`}
                  >
                    Open
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedTicket.id, "in_progress")}
                    className={`px-2 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      selectedTicket.status === "in_progress"
                        ? "bg-[#fef3c7] text-[#d97706] border-[#fde68a] shadow-2xs"
                        : "bg-white text-[#6b7280] border-[#d1d5db] hover:text-[#111827]"
                    }`}
                  >
                    In Progress
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedTicket.id, "resolved")}
                    className={`px-2 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      selectedTicket.status === "resolved"
                        ? "bg-[#ecfdf5] text-[#059669] border-[#a7f3d0] shadow-2xs"
                        : "bg-white text-[#6b7280] border-[#d1d5db] hover:text-[#111827]"
                    }`}
                  >
                    Resolve
                  </button>
                </div>
              </div>

              {/* Developer Investigation Notes */}
              <div>
                <div className="text-[10px] font-mono font-bold text-[#64748b] uppercase tracking-wider mb-1.5">
                  Developer Investigation & Resolution Notes
                </div>
                <textarea
                  rows={3}
                  value={resolutionInput}
                  onChange={(e) => setResolutionInput(e.target.value)}
                  placeholder="Record reproduction analysis, commit hash, or fix description..."
                  className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-[#d1d5db] text-[#111827] placeholder-[#9ca3af] outline-none focus:border-[#5e6ad2] focus:ring-1 focus:ring-indigo-500/30 resize-none font-sans"
                />
                <div className="flex items-center justify-between mt-2">
                  <button
                    type="button"
                    onClick={() => promptDeleteTicket(selectedTicket)}
                    className="flex items-center gap-1 text-[11px] text-[#dc2626] font-semibold hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete ticket</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSaveNotes(selectedTicket.id)}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#0f172a] hover:bg-[#1e293b] text-white transition-colors cursor-pointer shadow-xs"
                  >
                    Save Notes
                  </button>
                </div>
              </div>

              {/* History Audit Trail */}
              {selectedTicket.history && selectedTicket.history.length > 0 && (
                <div className="pt-2 border-t border-[#e5e7eb]">
                  <div className="text-[10px] font-mono font-bold text-[#64748b] uppercase tracking-wider mb-2">
                    Event Log
                  </div>
                  <div className="space-y-1.5">
                    {selectedTicket.history.map((h, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-[11px]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#5e6ad2] mt-1 shrink-0" />
                        <div className="flex-1 text-[#6b7280]">
                          <span className="text-[#111827] font-medium">{h.event}</span>
                          <span className="block text-[10px] text-[#9ca3af] font-mono">
                            {new Date(h.timestamp).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-white border border-[#e5e7eb] text-center shadow-xs">
              <Terminal className="w-8 h-8 text-[#9ca3af] mx-auto mb-2 opacity-50" />
              <p className="text-xs font-bold text-[#111827]">Select a ticket</p>
              <p className="text-[11px] text-[#6b7280] mt-1">
                Click any row in the table to triage or record developer resolution notes.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── CUSTOM DELETE CONFIRMATION POPUP MODAL ── */}
      {ticketToDelete && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setTicketToDelete(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center mx-auto shadow-inner">
              <Trash2 className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-extrabold text-slate-900">
                Delete Ticket?
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Are you sure you want to delete{" "}
                <span className="font-mono font-bold text-indigo-600">{ticketToDelete.id}</span>?{" "}
                This action cannot be undone.
              </p>
            </div>

            <div className="flex items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setTicketToDelete(null)}
                className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex-1 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md shadow-rose-600/20 transition-all cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── SCREENSHOT LIGHTBOX MODAL ── */}
      {lightboxState && lightboxState.items[lightboxState.index] && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setLightboxState(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl border border-slate-200 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50">
              <div className="flex items-center gap-2 min-w-0">
                <ImageIcon className="w-4 h-4 text-indigo-600 shrink-0" />
                <span className="text-xs font-bold text-slate-900 truncate">
                  {lightboxState.items[lightboxState.index].name}
                </span>
                {lightboxState.items.length > 1 && (
                  <span className="text-[11px] font-mono text-slate-500 shrink-0">
                    ({lightboxState.index + 1} / {lightboxState.items.length})
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <a
                  href={lightboxState.items[lightboxState.index].url}
                  target="_blank"
                  rel="noreferrer"
                  download={lightboxState.items[lightboxState.index].name || "screenshot"}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open</span>
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxState(null)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-colors cursor-pointer"
                  aria-label="Close preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="relative flex-1 bg-slate-900 flex items-center justify-center p-4 overflow-auto">
              {lightboxState.items.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxState((prev) => ({
                      ...prev,
                      index: (prev.index - 1 + prev.items.length) % prev.items.length,
                    }))
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 text-slate-800 hover:bg-white shadow-md cursor-pointer"
                  aria-label="Previous screenshot"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}

              <img
                src={lightboxState.items[lightboxState.index].url}
                alt={lightboxState.items[lightboxState.index].name}
                className="max-w-full max-h-[75vh] object-contain rounded-lg"
              />

              {lightboxState.items.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxState((prev) => ({
                      ...prev,
                      index: (prev.index + 1) % prev.items.length,
                    }))
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 text-slate-800 hover:bg-white shadow-md cursor-pointer"
                  aria-label="Next screenshot"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
