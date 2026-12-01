import React, { useState, useMemo } from "react";
import {
  ArrowLeft,
  Globe,
  ExternalLink,
  RefreshCw,
  ShoppingBag,
  UtensilsCrossed,
  Layers,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Truck,
  AlertCircle,
  Eye,
  Pencil,
  X,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Users,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";

export default function WebsiteSpecificDashboard({
  website,
  onBack,
  orders = [],
  enquiries = [],
  onUpdateOrderStatus,
  onUpdateEnquiryStatus,
  onSyncWebsite,
  onOpenEditor,
  onOpenLivePreview,
  darkMode = false,
}) {
  const [activeTab, setActiveTab] = useState(
    website.websiteType === "ecommerce" ? "orders" : "enquiries"
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [syncing, setSyncing] = useState(false);

  // Filter orders for this website
  const siteOrders = useMemo(() => {
    return orders.filter((o) => o.websiteId === website.id);
  }, [orders, website.id]);

  // Filter enquiries for this website
  const siteEnquiries = useMemo(() => {
    return enquiries.filter((e) => e.websiteId === website.id);
  }, [enquiries, website.id]);

  const filteredOrders = useMemo(() => {
    return siteOrders.filter((ord) => {
      const matchesSearch =
        ord.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ord.customerName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || ord.fulfillmentStatus === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [siteOrders, searchTerm, statusFilter]);

  const filteredEnquiries = useMemo(() => {
    return siteEnquiries.filter((enq) => {
      const matchesSearch =
        enq.referenceId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        enq.customerName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || enq.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [siteEnquiries, searchTerm, statusFilter]);

  const handleTriggerSync = () => {
    setSyncing(true);
    onSyncWebsite(website.id);
    setTimeout(() => {
      setSyncing(false);
    }, 800);
  };

  const isEcommerce = website.websiteType === "ecommerce";
  const isRestaurant = website.websiteType === "restaurant_cafe";

  const liveSiteUrl = useMemo(() => {
    const protocol = typeof window !== "undefined" ? window.location.protocol : "http:";
    const hostname = typeof window !== "undefined" ? window.location.hostname : "localhost";
    const frontendOrigin = `${protocol}//${hostname}:5173`;

    if (website?.directUrl) return website.directUrl;
    if (website?.subdomain) return `${frontendOrigin}/?site=${encodeURIComponent(website.subdomain)}`;

    const rawDomain = String(website?.domain || "").trim();
    if (!rawDomain) return frontendOrigin;
    if (/^https?:\/\//i.test(rawDomain)) return rawDomain;

    const localMatch = rawDomain.match(/^([^.]+)\.localhost(:\d+)?$/i);
    if (localMatch) {
      return `${frontendOrigin}/?site=${encodeURIComponent(localMatch[1])}`;
    }

    const platformMatch = rawDomain.match(/^([^.]+)\.(?:marqwon\.app|sitesapp\.io)$/i);
    if (platformMatch) {
      return `${frontendOrigin}/?site=${encodeURIComponent(platformMatch[1])}`;
    }

    return `https://${rawDomain}`;
  }, [website]);

  return (
    <div className="space-y-6">
      {/* ── BREADCRUMBS & TOP BAR ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              darkMode
                ? "bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300"
                : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700 shadow-2xs"
            }`}
            title="Back to all CMS Websites"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
              <span className="cursor-pointer hover:underline" onClick={onBack}>
                CMS Websites
              </span>
              <span>/</span>
              <span className="font-bold text-slate-700 dark:text-slate-200">
                {website.name}
              </span>
            </div>
            <h1
              className={`text-2xl font-black tracking-tight mt-0.5 ${
                darkMode ? "text-white" : "text-slate-900"
              }`}
            >
              {website.name}
            </h1>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {onOpenEditor && (
            <button
              type="button"
              onClick={() => onOpenEditor(website)}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              title="Open website template in visual builder"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Open in Builder</span>
            </button>
          )}

          {onOpenLivePreview && (
            <button
              type="button"
              onClick={() => onOpenLivePreview(website)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                darkMode
                  ? "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-2xs"
              }`}
              title="View live interactive website preview"
            >
              <Eye className="w-3.5 h-3.5 text-cyan-500" />
              <span>Live Preview</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleTriggerSync}
            disabled={syncing}
            className="clay-btn px-3.5 py-2 text-xs font-semibold flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#0f172a] ${
                syncing ? "animate-spin" : ""
              }`}
            />
            <span>{syncing ? "Syncing..." : "Sync Now"}</span>
          </button>

          <a
            href={liveSiteUrl}
            target="_blank"
            rel="noreferrer"
            className="clay-btn-primary px-3.5 py-2 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <span>Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* ── CONNECTION METRICS BANNER ── */}
      <div className="clay-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl clay-card flex items-center justify-center font-bold text-lg text-[#0f172a]">
            {website.avatarLetter || website.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base tracking-tight text-[#0f172a]">{website.name}</span>
              <span className="clay-pill text-[11px] font-semibold text-[#0f172a]">
                {website.cmsPlatformLabel || website.cmsPlatform}
              </span>
            </div>
            <div className="text-xs text-[#64748b] mt-0.5 flex items-center gap-2">
              <span className="font-mono">{website.domain}</span>
              <span>•</span>
              <span className="capitalize">{website.websiteType.replace("_", " ")}</span>
              {website.assignedCustomerName && (
                <>
                  <span>•</span>
                  <span>Owner: {website.assignedCustomerName}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Sync telemetry */}
        <div className="flex items-center gap-6 border-t md:border-t-0 md:border-l border-[#d8e1ea] pt-3 md:pt-0 md:pl-6 text-xs">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
              Connection
            </div>
            <div className="font-semibold flex items-center gap-1.5 mt-0.5 text-emerald-700">
              <span className="clay-pill text-[10px] font-mono-numbers text-emerald-800">
                Connected 100%
              </span>
            </div>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
              Published / Last Sync
            </div>
            <div className="font-semibold mt-0.5 text-[#0f172a] font-mono-numbers">
              {(() => {
                const rawTs = website.publishedAt || website.lastSyncAt || website.updatedAt;
                if (!rawTs) return website.lastSyncText || "—";
                const d = new Date(rawTs);
                if (isNaN(d.getTime())) return website.lastSyncText || "—";
                return d.toLocaleString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                });
              })()}
            </div>
          </div>
        </div>
      </div>

      {/* ── E-COMMERCE ORDER TRACKING SECTION ── */}
      {isEcommerce && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="clay-card p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search orders by ID or customer..."
                className="clay-inset w-full pl-9 pr-3.5 py-2 text-xs text-[#0f172a] outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-[#64748b] font-medium">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="clay-btn text-xs font-semibold px-3 py-1.5 outline-none cursor-pointer text-[#0f172a]"
              >
                <option value="all">All Orders</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="processing">Processing</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>

          {/* Orders Table */}
          <div className="clay-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr
                    className={`border-b text-[10px] font-bold uppercase tracking-wider ${
                      darkMode
                        ? "bg-[#0B1728] border-slate-800 text-slate-400"
                        : "bg-slate-50 border-slate-200 text-slate-500"
                    }`}
                  >
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Items Summary</th>
                    <th className="py-3 px-4">Total Amount</th>
                    <th className="py-3 px-4">Payment</th>
                    <th className="py-3 px-4">Fulfillment</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        <ShoppingBag className="w-7 h-7 mx-auto mb-2 opacity-40" />
                        <div className="font-bold">No orders recorded for this website yet</div>
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((ord) => (
                      <tr
                        key={ord.id}
                        className="hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3.5 px-4 font-mono font-bold text-blue-600 dark:text-blue-400">
                          {ord.orderId}
                          <div className="text-[10px] text-slate-400 font-sans font-normal">
                            {ord.orderDate}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900 dark:text-white">
                            {ord.customerName}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {ord.customerEmail}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 max-w-xs truncate">
                          {ord.items?.map((it) => it.name).join(", ") || "General Catalog Items"}
                        </td>
                        <td className="py-3.5 px-4 font-black">
                          ₹{ord.totalAmount.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 whitespace-nowrap">
                            {ord.paymentStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize whitespace-nowrap shadow-2xs ${
                              ord.fulfillmentStatus === "delivered"
                                ? "bg-emerald-50 text-emerald-600 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-800/60"
                                : ord.fulfillmentStatus === "shipped"
                                ? "bg-blue-50 text-blue-600 border border-blue-200 dark:bg-blue-950/50 dark:text-blue-400 dark:border-blue-800/60"
                                : "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60"
                            }`}
                          >
                            {ord.fulfillmentStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(ord)}
                            className="px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold transition-colors cursor-pointer"
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── CAFE & RESTAURANT RESERVATIONS SECTION ── */}
      {isRestaurant && (
        <div className="space-y-4">
          {/* Enquiries / Reservations Table */}
          <div
            className={`rounded-2xl border overflow-hidden ${
              darkMode
                ? "bg-[#0F1E33] border-slate-800 text-slate-200"
                : "bg-white border-slate-200/90 text-slate-800 shadow-xs"
            }`}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr
                    className={`border-b text-[10px] font-bold uppercase tracking-wider ${
                      darkMode
                        ? "bg-[#0B1728] border-slate-800 text-slate-400"
                        : "bg-slate-50 border-slate-200 text-slate-500"
                    }`}
                  >
                    <th className="py-3 px-4 whitespace-nowrap">Reference ID</th>
                    <th className="py-3 px-4 whitespace-nowrap">Guest Details</th>
                    <th className="py-3 px-4 whitespace-nowrap">Booking / Query Type</th>
                    <th className="py-3 px-4 whitespace-nowrap">Party Size</th>
                    <th className="py-3 px-4 whitespace-nowrap">Requested Time</th>
                    <th className="py-3 px-4 whitespace-nowrap">Status</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredEnquiries.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        <UtensilsCrossed className="w-7 h-7 mx-auto mb-2 opacity-40" />
                        <div className="font-bold">No reservations or queries recorded yet</div>
                      </td>
                    </tr>
                  ) : (
                    filteredEnquiries.map((enq) => (
                      <tr
                        key={enq.id}
                        className="hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3.5 px-4 font-mono font-bold text-amber-600 dark:text-amber-400 whitespace-nowrap">
                          {enq.referenceId}
                          <div className="text-[10px] text-slate-400 font-sans font-normal">
                            {enq.createdAt}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="font-bold text-slate-900 dark:text-white">
                            {enq.customerName}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {enq.customerPhone} • {enq.customerEmail}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 capitalize font-semibold whitespace-nowrap">
                          {enq.type.replace("_", " ")}
                        </td>
                        <td className="py-3.5 px-4 font-black whitespace-nowrap">
                          {enq.partySize} Guests
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          {enq.requestedDateTime}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center justify-center px-3 py-1 rounded-full text-[11px] font-bold capitalize whitespace-nowrap shadow-2xs ${
                              enq.status === "confirmed"
                                ? "bg-emerald-50 text-emerald-600 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-800/60"
                                : enq.status === "new"
                                ? "bg-blue-50 text-blue-600 border border-blue-200 dark:bg-blue-950/50 dark:text-blue-400 dark:border-blue-800/60"
                                : "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60"
                            }`}
                          >
                            {enq.status.replace("_", " ")}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedEnquiry(enq)}
                            className="px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold transition-colors cursor-pointer"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── ORDER DETAIL MODAL / DRAWER ── */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden ${
              darkMode
                ? "bg-[#0F1E33] border-slate-800 text-white"
                : "bg-white border-slate-200 text-slate-800"
            }`}
          >
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-black text-base">
                  Order Details: {selectedOrder.orderId}
                </h3>
                <p className="text-xs text-slate-400">
                  Placed on {selectedOrder.orderDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              {/* Customer summary */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
                <div className="font-bold text-sm text-slate-900 dark:text-white">
                  {selectedOrder.customerName}
                </div>
                <div className="text-slate-500 dark:text-slate-400 mt-1 space-y-0.5">
                  <div>Email: {selectedOrder.customerEmail}</div>
                  <div>Phone: {selectedOrder.customerPhone}</div>
                  <div>Delivery: {selectedOrder.deliveryAddress}</div>
                </div>
              </div>

              {/* Items */}
              <div>
                <div className="font-bold uppercase tracking-wider text-[10px] text-slate-400 mb-2">
                  Line Items ({selectedOrder.items?.length || 0})
                </div>
                <div className="space-y-2">
                  {selectedOrder.items?.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 dark:border-slate-800"
                    >
                      <div>
                        <div className="font-bold">{item.name}</div>
                        <div className="text-[10px] text-slate-400">
                          SKU: {item.sku} • Qty: {item.quantity}
                        </div>
                      </div>
                      <div className="font-black">
                        ₹{(item.price * item.quantity).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shipping & carrier */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                <div className="text-slate-400">
                  Carrier: <span className="font-bold text-slate-700 dark:text-slate-200">{selectedOrder.trackingCarrier || "BlueDart Express"}</span>
                </div>
                <div className="text-slate-400">
                  Tracking: <span className="font-mono font-bold text-blue-500">{selectedOrder.trackingNumber || "N/A"}</span>
                </div>
              </div>

              {/* Update Status Actions */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="font-bold">Fulfillment Status:</span>
                <select
                  value={selectedOrder.fulfillmentStatus}
                  onChange={(e) => {
                    onUpdateOrderStatus(selectedOrder.id, e.target.value);
                    setSelectedOrder({ ...selectedOrder, fulfillmentStatus: e.target.value });
                  }}
                  className={`text-xs font-bold px-3 py-1.5 rounded-xl border outline-none cursor-pointer ${
                    darkMode
                      ? "bg-slate-800 border-slate-700 text-white"
                      : "bg-slate-100 border-slate-300 text-slate-800"
                  }`}
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── ENQUIRY / RESERVATION DETAIL MODAL ── */}
      {selectedEnquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden ${
              darkMode
                ? "bg-[#0F1E33] border-slate-800 text-white"
                : "bg-white border-slate-200 text-slate-800"
            }`}
          >
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-black text-base">
                  Booking Details: {selectedEnquiry.referenceId}
                </h3>
                <p className="text-xs text-slate-400">
                  Party of {selectedEnquiry.partySize} Guests • {selectedEnquiry.requestedDateTime}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
                <div className="font-bold text-sm text-slate-900 dark:text-white">
                  {selectedEnquiry.customerName}
                </div>
                <div className="text-slate-500 dark:text-slate-400 mt-1 space-y-0.5">
                  <div>Phone: {selectedEnquiry.customerPhone}</div>
                  <div>Email: {selectedEnquiry.customerEmail}</div>
                  <div>Staff Assigned: {selectedEnquiry.assignedStaff}</div>
                </div>
              </div>

              <div>
                <div className="font-bold uppercase tracking-wider text-[10px] text-slate-400 mb-1">
                  Special Requests / Dietary Notes
                </div>
                <p className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 text-xs">
                  {selectedEnquiry.specialRequests || "No specific dietary restrictions listed."}
                </p>
              </div>

              <div>
                <div className="font-bold uppercase tracking-wider text-[10px] text-slate-400 mb-1">
                  Customer Message
                </div>
                <p className="text-slate-600 dark:text-slate-300 italic">
                  "{selectedEnquiry.message || "Table reservation inquiry."}"
                </p>
              </div>

              {/* Status Update */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="font-bold">Reservation Status:</span>
                <select
                  value={selectedEnquiry.status}
                  onChange={(e) => {
                    onUpdateEnquiryStatus(selectedEnquiry.id, e.target.value);
                    setSelectedEnquiry({ ...selectedEnquiry, status: e.target.value });
                  }}
                  className={`text-xs font-bold px-3 py-1.5 rounded-xl border outline-none cursor-pointer ${
                    darkMode
                      ? "bg-slate-800 border-slate-700 text-white"
                      : "bg-slate-100 border-slate-300 text-slate-800"
                  }`}
                >
                  <option value="new">New</option>
                  <option value="in_progress">In Progress</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="responded">Responded</option>
                  <option value="resolved">Resolved</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
