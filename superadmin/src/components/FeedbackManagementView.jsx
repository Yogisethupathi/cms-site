import React, { useState, useEffect, useMemo } from "react";
import {
  Star,
  MessageSquare,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Search,
  Download,
  Trash2,
  Edit3,
  RefreshCw,
  Bug,
  Lightbulb,
  Palette,
  Zap,
  Check,
  X,
  MessageSquareHeart,
  TrendingUp,
} from "lucide-react";
import {
  getFeedbacks,
  updateFeedbackStatus,
  deleteFeedback,
  subscribeFeedback,
} from "@shared/utils/feedbackStore.js";
import { toast } from "../utils/toast.js";

const CATEGORIES = [
  { id: "Feature Request", label: "Feature Request", icon: Lightbulb, color: "bg-amber-50 text-amber-800 border-amber-200" },
  { id: "Bug Report", label: "Bug Report", icon: Bug, color: "bg-rose-50 text-rose-800 border-rose-200" },
  { id: "UI & Design", label: "UI & Design", icon: Palette, color: "bg-purple-50 text-purple-800 border-purple-200" },
  { id: "Performance", label: "Performance", icon: Zap, color: "bg-blue-50 text-blue-800 border-blue-200" },
  { id: "General", label: "General Feedback", icon: MessageSquare, color: "bg-slate-50 text-slate-800 border-slate-200" },
];

export default function FeedbackManagementView() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [ratingFilter, setRatingFilter] = useState("All");

  // Admin note editing modal
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [adminNoteInput, setAdminNoteInput] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  // Load feedbacks & subscribe to live updates
  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getFeedbacks();
      setFeedbacks(data);
    } catch (err) {
      console.warn("Failed to fetch feedbacks:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const unsubscribe = subscribeFeedback((updated) => {
      setFeedbacks(updated);
    });
    return () => unsubscribe();
  }, []);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
    toast.success("Feedback registry refreshed");
  };

  // Status toggle handler
  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateFeedbackStatus(id, newStatus);
      toast.success(`Feedback status marked as ${newStatus.replace("_", " ")}`);
    } catch (e) {
      toast.error("Failed to update status");
    }
  };

  // Delete handler
  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this user feedback entry?")) return;
    try {
      await deleteFeedback(id);
      toast.success("Feedback entry deleted");
    } catch (e) {
      toast.error("Failed to delete feedback");
    }
  };

  // Save Admin Note
  const handleSaveNote = async () => {
    if (!selectedFeedback) return;
    setSavingNote(true);
    try {
      await updateFeedbackStatus(selectedFeedback.id, undefined, adminNoteInput.trim());
      setSavingNote(false);
      setSelectedFeedback(null);
      toast.success("Admin response note saved");
    } catch {
      setSavingNote(false);
      toast.error("Failed to save admin note");
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    if (feedbacks.length === 0) {
      toast.error("No feedback data to export");
      return;
    }
    const headers = ["ID", "User", "Email", "Category", "Rating", "Title", "Message", "Status", "Admin Note", "Date"];
    const rows = feedbacks.map((f) => [
      f.id,
      `"${(f.userName || "").replace(/"/g, '""')}"`,
      `"${(f.userEmail || "").replace(/"/g, '""')}"`,
      f.category,
      f.rating,
      `"${(f.title || "").replace(/"/g, '""')}"`,
      `"${(f.message || "").replace(/"/g, '""')}"`,
      f.status,
      `"${(f.adminNotes || "").replace(/"/g, '""')}"`,
      f.createdAt,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `platform_feedback_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Exported feedbacks as CSV");
  };

  // KPIs
  const stats = useMemo(() => {
    const total = feedbacks.length;
    const avg = total > 0 ? (feedbacks.reduce((acc, curr) => acc + (curr.rating || 5), 0) / total).toFixed(1) : "5.0";
    const pending = feedbacks.filter((f) => f.status === "pending").length;
    const resolved = feedbacks.filter((f) => f.status === "resolved").length;
    return { total, avg, pending, resolved };
  }, [feedbacks]);

  // Filtered List
  const filteredFeedbacks = useMemo(() => {
    return feedbacks.filter((item) => {
      const matchSearch =
        !searchQuery ||
        item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.message?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.userName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.userEmail?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.id?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchCat = categoryFilter === "All" || item.category === categoryFilter;
      const matchStatus = statusFilter === "All" || item.status === statusFilter;
      const matchRating = ratingFilter === "All" || String(item.rating) === ratingFilter;

      return matchSearch && matchCat && matchStatus && matchRating;
    });
  }, [feedbacks, searchQuery, categoryFilter, statusFilter, ratingFilter]);

  const getCategoryBadge = (catName) => {
    const config = CATEGORIES.find((c) => c.id === catName) || CATEGORIES[4];
    const IconComp = config.icon;
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${config.color}`}>
        <IconComp className="w-3.5 h-3.5 shrink-0" />
        {config.label}
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* ─────────────────────────────────────────────────────────────
          1. TOP BANNER
         ───────────────────────────────────────────────────────────── */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
            <MessageSquareHeart className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                User Feedback & Telemetry
              </h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Sync
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Platform owner oversight of submitted user feedback, satisfaction scores, and feature requests.
            </p>
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={refreshing}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all shadow-xs cursor-pointer"
            title="Refresh feedback stream"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-amber-500" : "text-slate-500"}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
            title="Export feedback registry to CSV"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. KPI STATS CARDS
         ───────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Submissions */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Total Feedbacks
            </span>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.total}</div>
            <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-1 font-medium">
              <TrendingUp className="w-3 h-3 text-emerald-600" /> Platform wide
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
            <MessageSquare className="w-6 h-6" />
          </div>
        </div>

        {/* Avg Rating */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Average Satisfaction
            </span>
            <div className="text-2xl font-extrabold text-slate-900 mt-1 flex items-baseline gap-1.5">
              <span>{stats.avg}</span>
              <span className="text-xs font-bold text-slate-400">/ 5.0</span>
            </div>
            <div className="flex items-center gap-0.5 mt-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-3.5 h-3.5 ${
                    s <= Math.round(Number(stats.avg))
                      ? "text-amber-400 fill-amber-400"
                      : "text-slate-200"
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
            <Star className="w-6 h-6 fill-amber-400" />
          </div>
        </div>

        {/* Pending Review */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Pending Triage
            </span>
            <div className="text-2xl font-extrabold text-amber-600 mt-1">{stats.pending}</div>
            <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-1 font-medium">
              <Clock className="w-3 h-3 text-amber-500" /> Awaiting review
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Resolved */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Resolved & Closed
            </span>
            <div className="text-2xl font-extrabold text-emerald-600 mt-1">{stats.resolved}</div>
            <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-1 font-medium">
              <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Completed
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          3. FILTER CONTROLS TOOLBAR
         ───────────────────────────────────────────────────────────── */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search feedback by keyword, user, email, or ID..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-slate-900"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Category */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none cursor-pointer"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>

          {/* Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="pending">⏳ Pending</option>
            <option value="in_review">🔍 In Review</option>
            <option value="resolved">✅ Resolved</option>
          </select>

          {/* Rating */}
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none cursor-pointer"
          >
            <option value="All">All Ratings</option>
            <option value="5">★ 5 Stars Only</option>
            <option value="4">★ 4 Stars Only</option>
            <option value="3">★ 3 Stars & Below</option>
          </select>

          {(searchQuery || categoryFilter !== "All" || statusFilter !== "All" || ratingFilter !== "All") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setCategoryFilter("All");
                setStatusFilter("All");
                setRatingFilter("All");
              }}
              className="px-2.5 py-2 text-xs font-semibold text-slate-500 hover:text-rose-600 transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          4. MAIN FEEDBACK DATA TABLE
         ───────────────────────────────────────────────────────────── */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold text-[10px]">
                <th className="py-3.5 px-4">ID & Date</th>
                <th className="py-3.5 px-4">User Details</th>
                <th className="py-3.5 px-4">Rating</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Subject & Description</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto text-slate-300 mb-2" />
                    Loading user feedback stream...
                  </td>
                </tr>
              ) : filteredFeedbacks.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center space-y-2">
                    <MessageSquare className="w-10 h-10 text-slate-300 mx-auto" />
                    <p className="font-bold text-slate-700 text-sm">No feedback entries match your query</p>
                    <p className="text-slate-400 text-xs">
                      Try clearing search terms or check back when users submit reviews.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredFeedbacks.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* ID & Date */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-mono font-bold text-slate-900 block text-[11px]">
                        {item.id}
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        {new Date(item.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </td>

                    {/* User */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-bold text-slate-900">{item.userName}</div>
                      <div className="text-[10px] text-slate-500 font-mono truncate max-w-[140px]">
                        {item.userEmail}
                      </div>
                      {item.deviceInfo && (
                        <div className="text-[9px] text-slate-400 truncate max-w-[140px] mt-0.5">
                          {item.deviceInfo}
                        </div>
                      )}
                    </td>

                    {/* Rating */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= item.rating
                                ? "text-amber-400 fill-amber-400"
                                : "text-slate-200"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] text-slate-400 font-semibold block mt-0.5">
                        {item.rating} / 5 Stars
                      </span>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {getCategoryBadge(item.category)}
                    </td>

                    {/* Subject & Feedback */}
                    <td className="py-3.5 px-4 max-w-xs md:max-w-md">
                      <div className="font-bold text-slate-900 text-xs">{item.title}</div>
                      <p className="text-slate-600 text-[11px] line-clamp-3 leading-relaxed mt-1">
                        {item.message}
                      </p>
                      {item.adminNotes && (
                        <div className="mt-2 p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] flex items-start gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold">Official Response: </span>
                            {item.adminNotes}
                          </div>
                        </div>
                      )}
                    </td>

                    {/* Status Selector */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <select
                        value={item.status}
                        onChange={(e) => handleStatusChange(item.id, e.target.value)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border focus:outline-none cursor-pointer ${
                          item.status === "resolved"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : item.status === "in_review"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        <option value="pending">⏳ Pending</option>
                        <option value="in_review">🔍 In Review</option>
                        <option value="resolved">✅ Resolved</option>
                      </select>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedFeedback(item);
                            setAdminNoteInput(item.adminNotes || "");
                          }}
                          className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                          title="Add / Edit Admin Response Note"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleDelete(item.id, e)}
                          className="p-1.5 rounded-lg border border-slate-200 hover:bg-rose-50 text-slate-400 hover:text-rose-600 hover:border-rose-200 transition-colors cursor-pointer"
                          title="Delete this feedback entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          5. ADMIN RESPONSE NOTE MODAL
         ───────────────────────────────────────────────────────────── */}
      {selectedFeedback && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Admin Response Note ({selectedFeedback.id})
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    From {selectedFeedback.userName} • {selectedFeedback.title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFeedback(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Official Super Admin Reply / Technical Resolution Note
              </label>
              <textarea
                rows={4}
                value={adminNoteInput}
                onChange={(e) => setAdminNoteInput(e.target.value)}
                placeholder="Enter feedback resolution summary, technical investigation results, or public thank-you message..."
                className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 resize-none"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                This note will be recorded in the live shared registry and audit logs.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedFeedback(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveNote}
                disabled={savingNote}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs disabled:opacity-50 flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>{savingNote ? "Saving..." : "Save Admin Note"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
