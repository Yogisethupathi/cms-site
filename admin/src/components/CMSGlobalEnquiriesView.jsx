import React, { useState, useMemo } from "react";
import {
  UtensilsCrossed,
  Search,
  Filter,
  Eye,
  Calendar,
  Users,
  Clock,
  Phone,
  Mail,
  X,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
} from "lucide-react";

export default function CMSGlobalEnquiriesView({
  enquiries = [],
  onUpdateEnquiryStatus,
  darkMode = false,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((enq) => {
      const matchesSearch =
        enq.referenceId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        enq.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (enq.websiteName &&
          enq.websiteName.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesStatus =
        statusFilter === "all" || enq.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [enquiries, searchTerm, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredEnquiries.length / pageSize));
  const paginatedEnquiries = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredEnquiries.slice(start, start + pageSize);
  }, [filteredEnquiries, currentPage, pageSize]);

  const getStatusBadge = (status) => {
    switch (status) {
      case "confirmed":
      case "resolved":
        return "bg-[#edf3ec] text-[#346538] border-[#d6e7d4]";
      case "in_progress":
      case "responded":
        return "bg-[#e1f3fe] text-[#1f6c9f] border-[#c8e8fd]";
      case "cancelled":
        return "bg-[#f4f4f4] text-[#6b6b6b] border-[#e6e6e6]";
      default:
        return "bg-[#fdebec] text-[#9f2f2d] border-[#f8d2d4]";
    }
  };

  return (
    <div className="space-y-6">
      {/* ── TOP HEADER (Claymorphism & Anti-AI Slop) ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#0f172a]">
            Enquiries & Reservations
          </h1>
          <p className="text-xs text-[#64748b] mt-0.5">
            Centralized intake for table reservations, catering quotes, banquet enquiries, and customer queries
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748b]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search reference, guest, venue..."
              className="w-full pl-9 pr-3.5 py-2 text-xs clay-inset text-[#0f172a] placeholder-[#94a3b8] outline-none"
            />
          </div>

          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 text-xs font-medium clay-btn text-[#0f172a] outline-none cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="new">New</option>
              <option value="in_progress">In Progress</option>
              <option value="responded">Responded</option>
              <option value="confirmed">Confirmed</option>
              <option value="resolved">Resolved</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── TABLE CARD ── */}
      <div className="clay-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#e6e6e6] text-[10px] font-semibold uppercase tracking-wider bg-[#fafafa] text-[#6b6b6b]">
                <th className="py-3 px-4">Ref ID</th>
                <th className="py-3 px-4">Website</th>
                <th className="py-3 px-4">Guest Name</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Requested Time</th>
                <th className="py-3 px-4">Party Size</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e6e6e6]">
              {paginatedEnquiries.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-12 text-[#6b6b6b]">
                    <UtensilsCrossed className="w-8 h-8 mx-auto mb-2 opacity-40 text-[#8c8c8c]" />
                    <p className="font-semibold text-[#0a0a0a]">No reservations or queries found</p>
                    <p className="text-[11px] mt-0.5 text-[#6b6b6b]">
                      Check again later or adjust your search filter.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedEnquiries.map((enq) => (
                  <tr
                    key={enq.id}
                    className="hover:bg-[#fcfcfc] transition-colors"
                  >
                    <td className="py-3 px-4 font-mono-numbers font-semibold text-[#0a0a0a]">
                      {enq.referenceId}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#0a0a0a]">
                      {enq.websiteName}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#0a0a0a]">
                        {enq.customerName}
                      </div>
                      <div className="text-[10px] text-[#6b6b6b]">
                        {enq.contactPhone || enq.contactEmail}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="capitalize px-2 py-0.5 rounded-md text-[10px] font-medium bg-[#f4f4f4] text-[#0a0a0a] border border-[#e6e6e6]">
                        {enq.queryType}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#6b6b6b]">
                      <div className="text-[#0a0a0a] font-medium">{enq.requestedDate || enq.date}</div>
                      <div className="text-[10px] font-mono-numbers">{enq.requestedTime || enq.time}</div>
                    </td>
                    <td className="py-3 px-4">
                      {enq.partySize ? (
                        <span className="inline-flex items-center gap-1 font-mono-numbers font-medium text-[#0a0a0a]">
                          <Users className="w-3 h-3 text-[#8c8c8c]" />
                          {enq.partySize} Guests
                        </span>
                      ) : (
                        <span className="text-[#8c8c8c]">N/A</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={enq.status}
                        onChange={(e) =>
                          onUpdateEnquiryStatus(enq.id, e.target.value)
                        }
                        className={`text-[10px] font-medium px-2 py-0.5 rounded-full border outline-none cursor-pointer capitalize ${getStatusBadge(
                          enq.status
                        )}`}
                      >
                        <option value="new">New</option>
                        <option value="in_progress">In Progress</option>
                        <option value="responded">Responded</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="resolved">Resolved</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedEnquiry(enq)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#e6e6e6] bg-white text-[#0a0a0a] hover:bg-[#f8f8f8] font-medium text-xs transition-colors cursor-pointer active:scale-[0.98]"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#6b6b6b]" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-[#e6e6e6] bg-[#fafafa] text-xs text-[#6b6b6b]">
            <span className="font-mono-numbers">
              Showing {(currentPage - 1) * pageSize + 1} to{" "}
              {Math.min(currentPage * pageSize, filteredEnquiries.length)} of{" "}
              {filteredEnquiries.length} enquiries
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-2 py-1 rounded-md border border-[#e6e6e6] bg-white text-[#0a0a0a] hover:bg-[#f4f4f4] text-xs font-medium disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <span className="px-2 py-1 text-xs font-mono-numbers font-semibold text-[#0a0a0a]">
                {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-2 py-1 rounded-md border border-[#e6e6e6] bg-white text-[#0a0a0a] hover:bg-[#f4f4f4] text-xs font-medium disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── ENQUIRY DETAILS MODAL ── */}
      {selectedEnquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-xl border border-[#e6e6e6] bg-white p-6 shadow-2xl relative text-[#0a0a0a]">
            <button
              type="button"
              onClick={() => setSelectedEnquiry(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[#6b6b6b] hover:text-[#0a0a0a] hover:bg-[#f8f8f8]"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-[#f8f8f8] border border-[#e6e6e6] text-[#0a0a0a] flex items-center justify-center font-bold">
                <UtensilsCrossed className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold font-mono-numbers text-[#0a0a0a]">
                  {selectedEnquiry.referenceId}
                </h3>
                <span className="text-xs text-[#6b6b6b]">
                  {selectedEnquiry.websiteName} • Received {selectedEnquiry.date}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs mb-4 p-3 rounded-lg bg-[#f8f8f8] border border-[#e6e6e6]">
              <div>
                <span className="text-[10px] text-[#6b6b6b] font-semibold uppercase tracking-wider block">
                  Guest Contact
                </span>
                <p className="font-semibold text-[#0a0a0a] mt-0.5">
                  {selectedEnquiry.customerName}
                </p>
                <p className="text-[#6b6b6b]">
                  {selectedEnquiry.contactEmail}
                </p>
                <p className="text-[#6b6b6b]">
                  {selectedEnquiry.contactPhone}
                </p>
              </div>

              <div>
                <span className="text-[10px] text-[#6b6b6b] font-semibold uppercase tracking-wider block">
                  Booking Details
                </span>
                <p className="text-[#0a0a0a] mt-0.5">
                  <strong className="font-semibold">Date:</strong> {selectedEnquiry.requestedDate || "N/A"}
                </p>
                <p className="text-[#0a0a0a]">
                  <strong className="font-semibold">Time:</strong> {selectedEnquiry.requestedTime || "N/A"}
                </p>
                {selectedEnquiry.partySize && (
                  <p className="text-[#0a0a0a] font-mono-numbers">
                    <strong className="font-semibold font-sans">Party:</strong> {selectedEnquiry.partySize} Guests
                  </p>
                )}
              </div>
            </div>

            {/* Message Body */}
            <div className="mb-4">
              <span className="text-[10px] text-[#6b6b6b] font-semibold uppercase tracking-wider block mb-1">
                Guest Message / Special Dietary Note
              </span>
              <div className="p-3 rounded-lg bg-[#f8f8f8] border border-[#e6e6e6] text-xs text-[#0a0a0a] leading-relaxed">
                "{selectedEnquiry.message || "No special instructions provided."}"
              </div>
            </div>

            {/* Quick Status Update */}
            <div className="flex items-center justify-between pt-3 border-t border-[#e6e6e6] text-xs">
              <span className="text-[#6b6b6b] font-medium">Update Status:</span>
              <div className="flex items-center gap-1.5">
                {["confirmed", "resolved", "cancelled"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      onUpdateEnquiryStatus(selectedEnquiry.id, st);
                      setSelectedEnquiry({ ...selectedEnquiry, status: st });
                    }}
                    className={`px-2.5 py-1 rounded-md font-medium text-xs capitalize cursor-pointer transition-colors active:scale-[0.98] ${
                      selectedEnquiry.status === st
                        ? "bg-[#141414] text-white"
                        : "bg-white border border-[#e6e6e6] text-[#0a0a0a] hover:bg-[#f4f4f4]"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
