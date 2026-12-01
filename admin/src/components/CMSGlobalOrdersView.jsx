import React, { useState, useMemo } from "react";
import ConfirmModal from "./ConfirmModal.jsx";
import {
  ShoppingBag,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  Clock,
  AlertCircle,
  ExternalLink,
  ChevronDown,
  X,
  Calendar,
  CreditCard,
  User,
  ArrowUpDown,
  RefreshCw,
  FileText,
  Printer,
  RotateCcw,
  Check,
  XCircle,
} from "lucide-react";

export default function CMSGlobalOrdersView({
  orders = [],
  onUpdateOrderStatus,
  onUpdateReturnRequest,
  onRefresh,
  darkMode = false,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [invoiceModalOrder, setInvoiceModalOrder] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [confirmModalState, setConfirmModalState] = useState({
    isOpen: false,
    title: "",
    description: "",
    onConfirm: () => {},
  });
  const pageSize = 8;

  const filteredOrders = useMemo(() => {
    return orders.filter((ord) => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        (ord.orderId && ord.orderId.toLowerCase().includes(q)) ||
        (ord.customerName && ord.customerName.toLowerCase().includes(q)) ||
        (ord.customerEmail && ord.customerEmail.toLowerCase().includes(q)) ||
        (ord.websiteName && ord.websiteName.toLowerCase().includes(q));

      if (!matchesSearch) return false;

      if (statusFilter === "all") return true;
      if (statusFilter === "returns") {
        return !!ord.returnRequest;
      }
      return ord.fulfillmentStatus === statusFilter;
    });
  }, [orders, searchTerm, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredOrders.slice(start, start + pageSize);
  }, [filteredOrders, currentPage, pageSize]);

  const handleAdvanceStatus = (order, newStatus) => {
    if (onUpdateOrderStatus) {
      onUpdateOrderStatus(order.id, newStatus);
    }
    setSelectedOrder((prev) => (prev && prev.id === order.id ? { ...prev, fulfillmentStatus: newStatus } : prev));
  };

  const handleReturnAction = (orderId, returnStatus) => {
    if (onUpdateReturnRequest) {
      onUpdateReturnRequest(orderId, returnStatus);
    }
    setSelectedOrder((prev) => {
      if (!prev || prev.id !== orderId) return prev;
      return {
        ...prev,
        fulfillmentStatus: returnStatus === "refunded" ? "refunded" : prev.fulfillmentStatus,
        paymentStatus: returnStatus === "refunded" ? "refunded" : prev.paymentStatus,
        returnRequest: prev.returnRequest ? {
          ...prev.returnRequest,
          status: returnStatus,
        } : null,
      };
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "delivered":
        return "bg-[#edf3ec] text-[#346538] border-[#d6e7d5]";
      case "shipped":
      case "processing":
      case "confirmed":
        return "bg-[#e1f3fe] text-[#1f6c9f] border-[#bae6fd]";
      case "cancelled":
      case "refunded":
        return "bg-[#fdebec] text-[#9f2f2d] border-[#fecdd3]";
      default:
        return "bg-[#fbf3db] text-[#956400] border-[#fef3c7]";
    }
  };

  return (
    <div className="space-y-6">
      {/* ── TOP HEADER (Claymorphism & Anti-AI Slop) ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-[22px] font-semibold tracking-tight text-[#0f172a]">
            Customer Orders & Fulfillment
          </h1>
          <p className="text-xs text-[#64748b] mt-0.5">
            Real-time multi-store order ledger, customer invoices, returns and refund management
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748b]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by order ID, customer, store..."
              className="w-full pl-9 pr-3.5 py-2 text-xs clay-inset text-[#0f172a] placeholder-[#94a3b8] outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 text-xs font-medium clay-btn text-[#0f172a] outline-none cursor-pointer"
          >
            <option value="all">All Orders</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
            <option value="returns">Return Requests</option>
          </select>

          {onRefresh && (
            <button
              type="button"
              onClick={async () => {
                setIsRefreshing(true);
                try {
                  await onRefresh();
                } finally {
                  setTimeout(() => setIsRefreshing(false), 500);
                }
              }}
              title="Refresh Live Orders from MongoDB"
              className="p-2 clay-btn text-[#0f172a] hover:text-emerald-700 transition-colors flex items-center justify-center cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-emerald-600" : ""}`} />
            </button>
          )}
        </div>
      </div>

      {/* ── TABLE CARD ── */}
      <div className="clay-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#e6e6e6] bg-[#f8f8f8] text-[11px] font-medium text-[#6b6b6b]">
                <th className="py-2.5 px-4 whitespace-nowrap">Order ID</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Website</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Customer</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Date & Time</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Total Amount</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Payment</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Order Status</th>
                <th className="py-2.5 px-4 whitespace-nowrap text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e6e6e6]">
              {paginatedOrders.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-12 text-[#8a8a8a]">
                    <ShoppingBag className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="font-semibold text-sm text-[#0a0a0a]">No customer orders found</p>
                    <p className="text-[11px] text-[#6b6b6b] mt-0.5">
                      Try resetting your search query or status filter.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((ord) => (
                  <tr
                    key={ord.id}
                    className="transition-colors hover:bg-[#f8f8f8]"
                  >
                    <td className="py-3 px-4 font-mono font-medium text-[#0a0a0a]">
                      <div className="flex items-center gap-1.5">
                        <span>{ord.orderId}</span>
                        {ord.returnRequest && (
                          <span
                            title={`Return Request: ${ord.returnRequest.status}`}
                            className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-md bg-amber-100 text-amber-800 text-[9px] font-bold"
                          >
                            <RotateCcw className="w-2.5 h-2.5" />
                            {ord.returnRequest.status}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-normal bg-[#f0f0f0] text-[#0a0a0a] border border-[#e6e6e6]">
                        {ord.websiteName}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#0a0a0a]">
                        {ord.customerName}
                      </div>
                      <div className="text-[10px] text-[#8a8a8a]">
                        {ord.customerEmail}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#6b6b6b]">
                      <div>{ord.orderDate || ord.date || "—"}</div>
                    </td>
                    <td className="py-3 px-4 font-medium font-mono-numbers text-[#0a0a0a]">
                      {ord.currency} {ord.totalAmount?.toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium capitalize border ${
                          ord.paymentStatus === "paid"
                            ? "bg-[#edf3ec] text-[#346538] border-[#d6e7d5]"
                            : ord.paymentStatus === "refunded"
                            ? "bg-[#fdebec] text-[#9f2f2d] border-[#fecdd3]"
                            : "bg-[#fbf3db] text-[#956400] border-[#fef3c7]"
                        }`}
                      >
                        {ord.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={ord.fulfillmentStatus}
                        onChange={(e) =>
                          handleAdvanceStatus(ord, e.target.value)
                        }
                        className={`text-[10px] font-medium px-2 py-0.5 rounded-full border outline-none cursor-pointer capitalize ${getStatusBadge(
                          ord.fulfillmentStatus
                        )}`}
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="refunded">Refunded</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5 justify-end">
                        <button
                          type="button"
                          onClick={() => setInvoiceModalOrder(ord)}
                          title="View Tax Invoice"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 clay-btn text-[#0f172a] font-medium text-xs transition-all cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#64748b]" />
                          <span className="hidden sm:inline">Invoice</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(ord)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 clay-btn text-[#0f172a] font-medium text-xs transition-all cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#64748b]" />
                          <span>Inspect</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[#e2e8f0] text-xs">
            <span className="text-[#64748b]">
              Showing {(currentPage - 1) * pageSize + 1} to{" "}
              {Math.min(currentPage * pageSize, filteredOrders.length)} of{" "}
              {filteredOrders.length} orders
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 clay-btn text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <span className="px-2.5 py-1 text-xs font-bold clay-pill text-[#0f172a]">
                {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 clay-btn text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── ORDER DETAILS MODAL (Inspect & Returns Management) ── */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-xl rounded-2xl clay-card p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto text-[#0f172a]">
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="absolute top-4 right-4 p-2 rounded-xl clay-btn text-[#64748b] hover:text-[#0f172a] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#18181b] text-white flex items-center justify-center font-bold shadow-xs">
                <ShoppingBag className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0f172a]">
                  Order #{selectedOrder.orderId}
                </h3>
                <span className="text-xs text-[#64748b]">
                  {selectedOrder.websiteName} • Placed {selectedOrder.orderDate || selectedOrder.date}
                </span>
              </div>
            </div>

            {/* Customer & Destination */}
            <div className="grid grid-cols-2 gap-3 text-xs mb-4 p-3.5 rounded-2xl clay-inset">
              <div>
                <span className="text-[10px] text-[#64748b] font-bold uppercase block">
                  Customer
                </span>
                <p className="font-bold text-[#0f172a] mt-0.5">
                  {selectedOrder.customerName}
                </p>
                <p className="text-[#64748b]">
                  {selectedOrder.customerEmail}
                </p>
                <p className="text-[#64748b]">
                  {selectedOrder.customerPhone || selectedOrder.shippingAddress?.phone}
                </p>
              </div>

              <div>
                <span className="text-[10px] text-[#64748b] font-bold uppercase block">
                  Shipping Destination
                </span>
                <p className="text-[#0f172a] font-medium mt-0.5">
                  {typeof selectedOrder.deliveryAddress === "string"
                    ? selectedOrder.deliveryAddress
                    : selectedOrder.deliveryAddress?.addressLine || selectedOrder.shippingAddress?.addressLine || "Store Pickup / Address on File"}
                </p>
                {typeof selectedOrder.deliveryAddress === "object" && (
                  <p className="text-[#64748b]">
                    {selectedOrder.deliveryAddress.city}, {selectedOrder.deliveryAddress.state} - {selectedOrder.deliveryAddress.postalCode}
                  </p>
                )}
              </div>
            </div>

            {/* ── RETURN REQUEST REVIEW SECTION ── */}
            {selectedOrder.returnRequest && (
              <div className="mb-4 p-4 rounded-xl border border-amber-300 bg-amber-50/80 text-xs space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <RotateCcw className="w-4 h-4 text-amber-700" />
                    <span className="font-bold text-amber-900">Customer Return Request</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase border ${
                    selectedOrder.returnRequest.status === "approved"
                      ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                      : selectedOrder.returnRequest.status === "refunded"
                      ? "bg-purple-100 text-purple-800 border-purple-300"
                      : selectedOrder.returnRequest.status === "rejected"
                      ? "bg-rose-100 text-rose-800 border-rose-300"
                      : "bg-amber-100 text-amber-800 border-amber-300"
                  }`}>
                    {selectedOrder.returnRequest.status}
                  </span>
                </div>
                <div className="text-[#0f172a] space-y-1">
                  <div>
                    <span className="text-[#64748b]">Reason: </span>
                    <span className="font-semibold">{selectedOrder.returnRequest.reason}</span>
                  </div>
                  {selectedOrder.returnRequest.notes && (
                    <div>
                      <span className="text-[#64748b]">Notes: </span>
                      <span>{selectedOrder.returnRequest.notes}</span>
                    </div>
                  )}
                  <div>
                    <span className="text-[#64748b]">Refund Amount: </span>
                    <span className="font-bold text-[#0f172a]">
                      {selectedOrder.currency} {(selectedOrder.returnRequest.refundAmount || selectedOrder.totalAmount)?.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Admin Actions for Return Request */}
                <div className="pt-2 border-t border-amber-200/60 flex items-center gap-2">
                  {selectedOrder.returnRequest.status === "pending" && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleReturnAction(selectedOrder.id, "approved")}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs cursor-pointer flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve Return</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReturnAction(selectedOrder.id, "rejected")}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs cursor-pointer flex items-center gap-1.5"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject Return</span>
                      </button>
                    </>
                  )}
                  {selectedOrder.returnRequest.status === "approved" && (
                    <button
                      type="button"
                      onClick={() => handleReturnAction(selectedOrder.id, "refunded")}
                      className="px-3 py-1.5 rounded-lg bg-purple-700 hover:bg-purple-800 text-white font-medium text-xs cursor-pointer flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Process Full Refund</span>
                    </button>
                  )}
                  {selectedOrder.returnRequest.status === "refunded" && (
                    <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Refund successfully processed to customer
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Line Items */}
            <div className="mb-4">
              <h4 className="text-xs font-bold text-[#64748b] uppercase tracking-wider mb-2">
                Order Items ({selectedOrder.items?.length || 0})
              </h4>
              <div className="space-y-2">
                {selectedOrder.items?.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-xl clay-card text-xs"
                  >
                    <div>
                      <div className="font-semibold text-[#0f172a]">
                        {item.title || item.name}
                      </div>
                      <div className="text-[11px] text-[#64748b]">
                        Qty: {item.quantity} × {selectedOrder.currency}{" "}
                        {(item.unitPrice || item.price)?.toLocaleString()}
                      </div>
                    </div>
                    <div className="font-bold text-[#0f172a] font-mono-numbers">
                      {selectedOrder.currency} {(item.lineTotal || (item.quantity * (item.price || item.unitPrice)))?.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Total and Invoice Action */}
            <div className="flex items-center justify-between pt-3.5 border-t border-[#e2e8f0] text-xs">
              <button
                type="button"
                onClick={() => setInvoiceModalOrder(selectedOrder)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 clay-btn text-[#0f172a] font-medium text-xs cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-[#64748b]" />
                <span>View Tax Invoice</span>
              </button>
              <div className="text-right">
                <span className="text-[10px] text-[#64748b] block font-semibold">
                  Total Amount
                </span>
                <span className="text-lg font-bold text-[#0f172a] font-mono-numbers">
                  {selectedOrder.currency}{" "}
                  {selectedOrder.totalAmount?.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TAX INVOICE MODAL / VIEWER ── */}
      {invoiceModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 sm:p-8 shadow-2xl relative max-h-[92vh] overflow-y-auto text-[#0f172a] border border-[#d8e1ea]">
            <div className="flex items-center justify-between pb-4 border-b border-[#e2e8f0]">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#18181b]" />
                <h3 className="text-lg font-bold">Tax Invoice</h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold uppercase">
                  {invoiceModalOrder.invoice?.paymentStatus || invoiceModalOrder.paymentStatus || "PAID"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="p-2 rounded-xl clay-btn text-[#64748b] hover:text-[#0f172a] cursor-pointer"
                  title="Print Invoice"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setInvoiceModalOrder(null)}
                  className="p-2 rounded-xl clay-btn text-[#64748b] hover:text-[#0f172a] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Invoice Header Details */}
            <div className="grid grid-cols-2 gap-4 py-4 text-xs border-b border-[#e2e8f0]">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#64748b] block">Issued By</span>
                <h4 className="font-bold text-sm text-[#0f172a] mt-0.5">{invoiceModalOrder.websiteName || "Flagship Merchant"}</h4>
                <p className="text-[#64748b]">GSTIN: 27AABCP1330F1Z8</p>
                <p className="text-[#64748b]">Tax Authority: Registered Entity</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-[#64748b] block">Invoice Details</span>
                <div className="font-mono font-bold text-sm text-[#0f172a] mt-0.5">
                  {invoiceModalOrder.invoice?.invoiceNumber || `INV-2025-${invoiceModalOrder.orderId}`}
                </div>
                <div className="text-[#64748b]">
                  Date: {invoiceModalOrder.invoice?.invoiceDate || invoiceModalOrder.orderDate || "—"}
                </div>
                <div className="text-[#64748b]">
                  Order: #{invoiceModalOrder.orderId}
                </div>
              </div>
            </div>

            {/* Bill To */}
            <div className="py-4 text-xs border-b border-[#e2e8f0]">
              <span className="text-[10px] uppercase font-bold text-[#64748b] block">Billed To</span>
              <div className="font-bold text-sm text-[#0f172a] mt-0.5">{invoiceModalOrder.customerName}</div>
              <div className="text-[#64748b]">{invoiceModalOrder.customerEmail} • {invoiceModalOrder.customerPhone}</div>
              <div className="text-[#64748b] mt-0.5">
                {typeof invoiceModalOrder.deliveryAddress === "string"
                  ? invoiceModalOrder.deliveryAddress
                  : invoiceModalOrder.deliveryAddress?.addressLine || "Address on File"}
              </div>
            </div>

            {/* Items Table */}
            <div className="py-4">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[#e2e8f0] text-[10px] uppercase font-bold text-[#64748b]">
                    <th className="py-2">Item Description</th>
                    <th className="py-2 text-center">Qty</th>
                    <th className="py-2 text-right">Unit Rate</th>
                    <th className="py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f1f5f9]">
                  {invoiceModalOrder.items?.map((it, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 font-medium text-[#0f172a]">{it.title || it.name}</td>
                      <td className="py-2.5 text-center">{it.quantity}</td>
                      <td className="py-2.5 text-right font-mono-numbers">{invoiceModalOrder.currency} {(it.unitPrice || it.price)?.toLocaleString()}</td>
                      <td className="py-2.5 text-right font-bold font-mono-numbers">{invoiceModalOrder.currency} {(it.lineTotal || (it.quantity * (it.price || it.unitPrice)))?.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Breakdown */}
            <div className="pt-4 border-t border-[#e2e8f0] space-y-1.5 text-xs text-right">
              <div className="flex justify-between text-[#64748b]">
                <span>Subtotal:</span>
                <span className="font-mono-numbers">{invoiceModalOrder.currency} {(invoiceModalOrder.invoice?.subtotal || Math.round(invoiceModalOrder.totalAmount * 0.95))?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#64748b]">
                <span>GST / Taxes:</span>
                <span className="font-mono-numbers">{invoiceModalOrder.currency} {(invoiceModalOrder.invoice?.tax || Math.round(invoiceModalOrder.totalAmount * 0.05))?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-[#0f172a] pt-2 border-t border-[#e2e8f0]">
                <span>Grand Total:</span>
                <span className="font-mono-numbers">{invoiceModalOrder.currency} {invoiceModalOrder.totalAmount?.toLocaleString()}</span>
              </div>
              <div className="text-[11px] text-[#64748b] pt-1">
                Payment Method: <span className="font-medium text-[#0f172a]">{invoiceModalOrder.paymentMethod}</span> ({invoiceModalOrder.paymentStatus?.toUpperCase()})
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
