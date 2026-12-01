import React, { useState, useEffect, useMemo } from "react";
import {
  Inbox,
  Search,
  Mail,
  Phone,
  Building,
  Calendar,
  Sparkles,
  CheckCircle2,
  Clock,
  Filter,
  Download,
  Trash2,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Send,
  Copy,
  Check,
  X,
  MessageSquare,
  ShieldCheck,
  Tag,
  Eye,
  AlertCircle,
  HelpCircle,
  Plus
} from "lucide-react";
import {
  getEnquiries,
  updateEnquiryStatus,
  deleteEnquiry,
  subscribeEnquiries,
  submitEnquiry,
} from "@shared/utils/inquiriesStore.js";
import { toast } from "../utils/toast.js";

const STATUSES = [
  { id: "All", label: "All Statuses" },
  { id: "New", label: "New", color: "bg-lime-50 text-lime-800 border-lime-300" },
  { id: "In Progress", label: "In Progress", color: "bg-blue-50 text-blue-700 border-blue-200" },
  { id: "Contacted", label: "Contacted", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { id: "Closed", label: "Closed", color: "bg-slate-100 text-slate-700 border-slate-200" },
];

export default function ContactInquiriesView() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  // Selected for Modal / Drawer
  const [selectedItem, setSelectedItem] = useState(null);
  const [adminNoteInput, setAdminNoteInput] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);

  // Load inquiries
  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getEnquiries();
      setEnquiries(data);
    } catch (err) {
      console.warn("Failed to fetch enquiries:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const unsubscribe = subscribeEnquiries((updated) => {
      setEnquiries(updated);
    });
    return () => unsubscribe();
  }, []);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
    toast.success("Inquiries refreshed");
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateEnquiryStatus(id, newStatus);
      toast.success(`Inquiry marked as ${newStatus}`);
      if (selectedItem && selectedItem.id === id) {
        setSelectedItem((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (e) {
      toast.error("Failed to update inquiry status");
    }
  };

  const promptDelete = (item, e) => {
    if (e) e.stopPropagation();
    setItemToDelete(item);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      await deleteEnquiry(itemToDelete.id);
      toast.success("Submission deleted");
      if (selectedItem && selectedItem.id === itemToDelete.id) {
        setSelectedItem(null);
      }
      setItemToDelete(null);
    } catch (e) {
      toast.error("Failed to delete submission");
    }
  };

  const handleSaveNote = async () => {
    if (!selectedItem) return;
    setSavingNote(true);
    try {
      await updateEnquiryStatus(selectedItem.id, undefined, adminNoteInput.trim());
      setSavingNote(false);
      setSelectedItem((prev) => ({ ...prev, adminNotes: adminNoteInput.trim() }));
      toast.success("Internal note saved");
    } catch (e) {
      setSavingNote(false);
      toast.error("Failed to save note");
    }
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportCSV = () => {
    if (!enquiries.length) {
      toast.error("No inquiries to export");
      return;
    }
    const headers = ["Reference ID", "Date", "Customer Name", "Email", "Phone", "Business", "Form Type", "Status", "Subject", "Message", "Admin Notes"];
    const rows = enquiries.map((e) => [
      e.referenceId || e.id,
      new Date(e.receivedAt).toLocaleString(),
      `"${(e.customerName || '').replace(/"/g, '""')}"`,
      e.customerEmail || '',
      e.customerPhone || '',
      `"${(e.businessName || '').replace(/"/g, '""')}"`,
      e.type === "digital_experience" ? "Digital Experience" : "General Contact",
      e.status,
      `"${(e.subject || '').replace(/"/g, '""')}"`,
      `"${(e.message || '').replace(/"/g, '""')}"`,
      `"${(e.adminNotes || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `contact_inquiries_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Exported CSV successfully");
  };

  // Quick Demo Simulator
  const handleAddSample = async () => {
    await submitEnquiry({
      firstName: "Rohan",
      lastName: "Deshmukh",
      email: "rohan.d@fintechcloud.io",
      phone: "+91 99870 12345",
      businessName: "FinTech Velocity Inc.",
      subject: "Custom Website & Application Inquiry",
      message: "We need an ultra-modern dashboard and landing page with animated metrics, interactive pricing calculator, and high-frequency webhook integrations.",
      isCustomWebapp: true,
      type: "digital_experience",
    });
    toast.success("Sample inquiry generated!");
  };

  // Filtered inquiries
  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((item) => {
      if (statusFilter !== "All" && item.status !== statusFilter) return false;
      if (typeFilter !== "All" && item.type !== typeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = item.customerName?.toLowerCase().includes(q);
        const matchEmail = item.customerEmail?.toLowerCase().includes(q);
        const matchPhone = item.customerPhone?.toLowerCase().includes(q);
        const matchBusiness = item.businessName?.toLowerCase().includes(q);
        const matchRef = item.referenceId?.toLowerCase().includes(q);
        const matchMessage = item.message?.toLowerCase().includes(q);
        return matchName || matchEmail || matchPhone || matchBusiness || matchRef || matchMessage;
      }
      return true;
    });
  }, [enquiries, statusFilter, typeFilter, searchQuery]);

  // Aggregate Metrics
  const metrics = useMemo(() => {
    const total = enquiries.length;
    const newCount = enquiries.filter((e) => e.status === "New").length;
    const inProgressCount = enquiries.filter((e) => e.status === "In Progress").length;
    const contactedCount = enquiries.filter((e) => e.status === "Contacted" || e.status === "Closed").length;
    const digitalExpCount = enquiries.filter((e) => e.type === "digital_experience").length;
    return { total, newCount, inProgressCount, contactedCount, digitalExpCount };
  }, [enquiries]);

  const getStatusBadge = (status) => {
    switch (status) {
      case "New":
        return "bg-lime-100 text-lime-900 border-lime-300 ring-1 ring-lime-400/40";
      case "In Progress":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "Contacted":
        return "bg-emerald-50 text-emerald-800 border-emerald-200";
      case "Closed":
        return "bg-slate-100 text-slate-600 border-slate-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* ── HEADER BANNER ── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-950 p-6 sm:p-7 text-white shadow-lg border border-slate-800">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              <Inbox className="w-8 h-8 text-[#ccff00]" />
              <span>Contact Inquiries</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleManualRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/10 backdrop-blur-sm transition-all cursor-pointer shadow-sm disabled:opacity-50"
              title="Refresh inquiries stream"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-[#ccff00]" : ""}`} />
              <span>Refresh</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/10 backdrop-blur-sm transition-all cursor-pointer shadow-sm"
              title="Export to CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-300" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Ambient background glow */}
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-lime-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* ── KPI STATS CARDS ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Inquiries */}
        <div className="p-4 rounded-xl border border-slate-200/90 bg-white shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Total Inquiries</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700">
              <Inbox className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{metrics.total}</div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 font-medium">
            <span>{metrics.digitalExpCount} custom site requests</span>
          </div>
        </div>

        {/* New Leads */}
        <div className="p-4 rounded-xl border border-lime-200 bg-lime-50/50 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between text-lime-900 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-lime-800">New Leads</span>
            <div className="w-8 h-8 rounded-lg bg-lime-200/80 flex items-center justify-center text-lime-900">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-lime-950 flex items-center gap-2">
            <span>{metrics.newCount}</span>
            {metrics.newCount > 0 && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-lime-300 font-extrabold text-lime-950 uppercase tracking-wide animate-pulse">
                Action needed
              </span>
            )}
          </div>
          <div className="text-[11px] text-lime-700 mt-1 font-medium">Awaiting primary outreach</div>
        </div>

        {/* In Progress */}
        <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40 shadow-xs">
          <div className="flex items-center justify-between text-blue-900 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-800">In Discussion</span>
            <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-700">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-blue-950">{metrics.inProgressCount}</div>
          <div className="text-[11px] text-blue-700 mt-1 font-medium">Discovery & estimation ongoing</div>
        </div>

        {/* Contacted / Converted */}
        <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 shadow-xs">
          <div className="flex items-center justify-between text-emerald-900 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">Contacted / Done</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-950">{metrics.contactedCount}</div>
          <div className="text-[11px] text-emerald-700 mt-1 font-medium">Successfully onboarded & followed up</div>
        </div>
      </div>

      {/* ── TOOLBAR: SEARCH & FILTERS ── */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer name, email, phone, business, reference ID..."
            className="w-full pl-10 pr-9 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ccff00] focus:border-slate-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter */}
          <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs">
            {STATUSES.map((st) => (
              <button
                key={st.id}
                onClick={() => setStatusFilter(st.id)}
                className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  statusFilter === st.id
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {/* Form Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-[#ccff00]"
          >
            <option value="All">All Form Types</option>
            <option value="digital_experience">Digital Experience (Custom)</option>
            <option value="general_contact">General Contact</option>
          </select>
        </div>
      </div>

      {/* ── INQUIRIES LIST / TABLE ── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-lime-500 animate-spin mx-auto" />
            <p className="text-xs font-semibold text-slate-500">Loading inquiries registry...</p>
          </div>
        ) : filteredEnquiries.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mx-auto">
              <Inbox className="w-7 h-7" />
            </div>
            <div className="text-sm font-bold text-slate-800">No Inquiries Found</div>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchQuery || statusFilter !== "All" || typeFilter !== "All"
                ? "Try adjusting your search criteria or clearing active filters."
                : "No contact submissions received yet."}
            </p>
            {(searchQuery || statusFilter !== "All" || typeFilter !== "All") && (
              <button
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("All");
                  setTypeFilter("All");
                }}
                className="text-xs text-blue-600 font-bold hover:underline cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredEnquiries.map((item) => {
              const isDigitalExp = item.type === "digital_experience";
              const initials = (item.customerName || "WV")
                .split(" ")
                .map((n) => n[0])
                .join("")
                .substring(0, 2)
                .toUpperCase();

              return (
                <div
                  key={item.id}
                  onClick={() => {
                    setSelectedItem(item);
                    setAdminNoteInput(item.adminNotes || "");
                  }}
                  className="p-4 sm:p-5 hover:bg-slate-50/80 transition-all cursor-pointer group flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  {/* Left: Avatar + Details */}
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-xs shrink-0 shadow-xs ${
                        isDigitalExp
                          ? "bg-gradient-to-tr from-lime-500 to-emerald-600 text-slate-950 font-black"
                          : "bg-gradient-to-tr from-blue-600 to-indigo-700 text-white"
                      }`}
                    >
                      {initials}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-sm text-slate-900 group-hover:text-blue-600 transition-colors">
                          {item.customerName}
                        </span>

                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                          {item.referenceId || item.id}
                        </span>

                        {/* Form Tag */}
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                            isDigitalExp
                              ? "bg-lime-50 text-lime-900 border-lime-300"
                              : "bg-blue-50 text-blue-800 border-blue-200"
                          }`}
                        >
                          {isDigitalExp ? "( HELLO ) Digital Experience" : "( CONTACT ) General"}
                        </span>

                        {/* Status Badge */}
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${getStatusBadge(item.status)}`}>
                          {item.status}
                        </span>
                      </div>

                      {/* Business & Subject */}
                      <div className="text-xs text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="flex items-center gap-1 font-semibold text-slate-800">
                          <Building className="w-3 h-3 text-slate-400" />
                          {item.businessName || "Individual"}
                        </span>
                        <span>•</span>
                        <span className="font-medium text-slate-500">{item.subject}</span>
                      </div>

                      {/* Message preview snippet */}
                      <p className="text-xs text-slate-600 line-clamp-2 pt-1 font-normal leading-relaxed">
                        "{item.message}"
                      </p>

                      {item.adminNotes && (
                        <div className="text-[11px] text-amber-800 bg-amber-50/70 border border-amber-200/80 rounded-lg px-2.5 py-1 mt-1 inline-flex items-center gap-1.5 font-medium">
                          <span className="font-bold">Admin Note:</span> {item.adminNotes}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Contact & Quick Actions */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-3 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    <div className="text-right space-y-0.5">
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 lg:justify-end">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>{new Date(item.receivedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      {/* Email Quick Action */}
                      <a
                        href={`mailto:${item.customerEmail}?subject=Re: ${encodeURIComponent(item.subject)} - Marqwon CMS`}
                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                        title={`Send Email to ${item.customerEmail}`}
                      >
                        <Mail className="w-3.5 h-3.5" />
                      </a>

                      {/* Phone Quick Action */}
                      {item.customerPhone && item.customerPhone !== "N/A" && (
                        <a
                          href={`tel:${item.customerPhone}`}
                          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                          title={`Call ${item.customerPhone}`}
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </a>
                      )}

                      {/* Status Selector Dropdown */}
                      <select
                        value={item.status}
                        onChange={(e) => handleStatusChange(item.id, e.target.value)}
                        className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-lime-500 cursor-pointer"
                      >
                        <option value="New">New</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Closed">Closed</option>
                      </select>

                      {/* Delete */}
                      <button
                        onClick={(e) => promptDelete(item, e)}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Delete Inquiry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── DETAIL MODAL / DRAWER ── */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 sm:p-8 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {selectedItem.referenceId || selectedItem.id}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                      selectedItem.type === "digital_experience"
                        ? "bg-lime-50 text-lime-900 border-lime-300"
                        : "bg-blue-50 text-blue-800 border-blue-200"
                    }`}
                  >
                    {selectedItem.type === "digital_experience" ? "( HELLO ) Digital Experience" : "( CONTACT ) General"}
                  </span>
                      {/* ── CUSTOM DELETE CONFIRMATION POPUP MODAL ── */}
      {itemToDelete && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setItemToDelete(null)}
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
                Delete Contact Submission?
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Are you sure you want to permanently delete the submission from{" "}
                <span className="font-bold text-slate-800">{itemToDelete.customerName}</span>{" "}
                (<span className="font-mono text-slate-700">{itemToDelete.referenceId || itemToDelete.id}</span>)? This action cannot be undone.
              </p>
            </div>

            <div className="flex items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex-1 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md shadow-rose-600/20 transition-all cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
                <h2 className="text-xl font-extrabold text-slate-900">{selectedItem.customerName}</h2>
                <div className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-slate-400" />
                  <span>{selectedItem.businessName || "Individual / Startup"}</span>
                </div>
              </div>

              <button
                onClick={() => setSelectedItem(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Contact Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
              <div className="space-y-1">
                <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Email Address</span>
                <div className="flex items-center justify-between font-semibold text-slate-800 bg-white p-2 rounded-xl border border-slate-200">
                  <span className="truncate">{selectedItem.customerEmail}</span>
                  <button
                    onClick={() => handleCopy(selectedItem.customerEmail, "email")}
                    className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                    title="Copy Email"
                  >
                    {copiedId === "email" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Phone Number</span>
                <div className="flex items-center justify-between font-semibold text-slate-800 bg-white p-2 rounded-xl border border-slate-200">
                  <span>{selectedItem.customerPhone || "N/A"}</span>
                  {selectedItem.customerPhone && selectedItem.customerPhone !== "N/A" && (
                    <button
                      onClick={() => handleCopy(selectedItem.customerPhone, "phone")}
                      className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                      title="Copy Phone"
                    >
                      {copiedId === "phone" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Received Date & Time</span>
                <div className="font-semibold text-slate-800 bg-white p-2 rounded-xl border border-slate-200">
                  {new Date(selectedItem.receivedAt).toLocaleString()}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Workflow Status</span>
                <select
                  value={selectedItem.status}
                  onChange={(e) => handleStatusChange(selectedItem.id, e.target.value)}
                  className="w-full font-bold text-slate-800 bg-white p-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-lime-500 cursor-pointer"
                >
                  <option value="New">New</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>

            {/* Message Body */}
            <div className="space-y-2">
              <span className="text-slate-500 font-bold uppercase tracking-wider text-xs">Customer Message & Requirements</span>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 text-slate-800 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap shadow-2xs font-normal">
                {selectedItem.message}
              </div>
            </div>

            {/* Admin Notes Section */}
            <div className="space-y-2">
              <span className="text-slate-500 font-bold uppercase tracking-wider text-xs flex items-center justify-between">
                <span>Internal Admin Notes</span>
                <span className="text-[10px] text-slate-400 font-normal">Only visible to administrators</span>
              </span>
              <div className="space-y-2">
                <textarea
                  rows={3}
                  value={adminNoteInput}
                  onChange={(e) => setAdminNoteInput(e.target.value)}
                  placeholder="Add notes about discovery calls, quotation sent, next follow up date..."
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ccff00] text-slate-900 placeholder:text-slate-400"
                />
                <div className="flex justify-end">
                  <button
                    onClick={handleSaveNote}
                    disabled={savingNote}
                    className="px-4 py-1.5 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 transition-all cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    {savingNote ? "Saving..." : "Save Note"}
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Actions Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <button
                onClick={() => promptDelete(selectedItem)}
                className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
              >
                Delete Submission
              </button>

              <div className="flex items-center gap-2">
                <a
                  href={`mailto:${selectedItem.customerEmail}?subject=Re: ${encodeURIComponent(selectedItem.subject)} - Marqwon CMS`}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#ccff00] hover:bg-[#d4ff00] text-slate-950 transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Reply via Email</span>
                </a>

                {selectedItem.customerPhone && selectedItem.customerPhone !== "N/A" && (
                  <a
                    href={`tel:${selectedItem.customerPhone}`}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call Customer</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {/* ── CUSTOM DELETE CONFIRMATION POPUP MODAL ── */}
      {itemToDelete && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setItemToDelete(null)}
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
                Delete Contact Submission?
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Are you sure you want to permanently delete the submission from{" "}
                <span className="font-bold text-slate-800">{itemToDelete.customerName}</span>{" "}
                (<span className="font-mono text-slate-700">{itemToDelete.referenceId || itemToDelete.id}</span>)? This action cannot be undone.
              </p>
            </div>

            <div className="flex items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex-1 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md shadow-rose-600/20 transition-all cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

