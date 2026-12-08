import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  Sparkles,
  Check,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  History,
  X,
  Package,
  Clock,
  Layers,
  ChevronRight,
} from "lucide-react";
import {
  fetchPackageStatus,
  checkoutPackageUpgrade,
  verifyPackagePayment,
} from "../utils/ecommerceApi.js";
import { toast } from "../utils/toast.js";

const money = (num) => `₹${Number(num || 0).toLocaleString("en-IN")}`;

export default function ProductPricingModal({
  isOpen,
  onClose,
  siteId,
  siteTitle = "Store",
  onPackageUpgraded,
}) {
  const [loading, setLoading] = useState(true);
  const [statusData, setStatusData] = useState(null);
  const [activeTab, setActiveTab] = useState("packages"); // "packages" | "history"
  const [processingTier, setProcessingTier] = useState(null);
  const [checkoutStep, setCheckoutStep] = useState(null); // null | "confirm" | "paying" | "success" | "error"
  const [pendingTxn, setPendingTxn] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const loadStatus = async () => {
    if (!siteId) return;
    try {
      setLoading(true);
      const res = await fetchPackageStatus(siteId);
      if (res?.success) {
        setStatusData(res);
      }
    } catch (err) {
      console.error("[ProductPricingModal] Failed to load status:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadStatus();
      setCheckoutStep(null);
      setPendingTxn(null);
      setErrorMessage("");
    }
  }, [isOpen, siteId]);

  if (!isOpen || typeof document === "undefined") return null;

  const usage = statusData?.usage || {
    activeProducts: 0,
    purchasedLimit: 50,
    remainingSlots: 50,
    currentTier: "free",
    totalPaid: 0,
  };

  const tiers = statusData?.tiers || [
    { tier: "free", label: "Free Starter", limit: 50, price: 0, description: "Up to 50 active products" },
    { tier: "tier_50", label: "50 Products Package", limit: 50, price: 1000, description: "Expand catalog to 50 products" },
    { tier: "tier_100", label: "100 Products Package", limit: 100, price: 1500, description: "Scale catalog to 100 products" },
    { tier: "tier_150", label: "150 Products Package", limit: 150, price: 2000, description: "Scale catalog to 150 products" },
    { tier: "tier_200", label: "200 Products Package", limit: 200, price: 2500, description: "Enterprise catalog to 200 products" },
  ];

  const transactions = statusData?.transactions || [];

  const handleStartUpgrade = async (tier) => {
    setProcessingTier(tier);
    setErrorMessage("");
    try {
      const res = await checkoutPackageUpgrade(siteId, { targetTier: tier.tier, targetLimit: tier.limit });
      if (res?.success) {
        if (res.instantUpgrade) {
          toast.success("Package upgraded using existing credits!");
          await loadStatus();
          onPackageUpgraded?.(res.newLimit);
          setProcessingTier(null);
          return;
        }
        setPendingTxn(res);
        setCheckoutStep("confirm");
      } else {
        setErrorMessage(res?.message || "Failed to create checkout transaction");
      }
    } catch (err) {
      setErrorMessage(err.message || "Failed to proceed to upgrade checkout");
    } finally {
      setProcessingTier(null);
    }
  };

  const handleSimulatePayment = async (status = "success") => {
    if (!pendingTxn?.transactionId) return;
    setCheckoutStep("paying");
    setErrorMessage("");

    try {
      // Simulate quick gateway processing delay
      await new Promise((r) => setTimeout(r, 900));

      const res = await verifyPackagePayment(siteId, {
        transactionId: pendingTxn.transactionId,
        paymentMethod: "Razorpay / UPI",
        paymentReference: `PAY_${Date.now()}_${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
        status,
      });

      if (res?.success) {
        setCheckoutStep("success");
        toast.success(`Upgraded to ${res.newLimit} products successfully!`);
        await loadStatus();
        onPackageUpgraded?.(res.newLimit);
      } else {
        setCheckoutStep("error");
        setErrorMessage(res?.message || "Payment verification failed");
      }
    } catch (err) {
      setCheckoutStep("error");
      setErrorMessage(err.message || "Payment verification encountered an error");
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[500] bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget && !checkoutStep) onClose?.();
      }}
      style={{ fontFamily: '"Geist", "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
    >
      <div className="w-full max-w-4xl bg-[#edf1f5] text-[#0f172a] rounded-3xl border border-[#d8e1ea] shadow-2xl overflow-hidden flex flex-col my-auto animate-in zoom-in-95 duration-200">
        {/* Header Bar */}
        <div className="px-6 py-5 border-b border-[#d8e1ea] flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-[#0f172a] flex items-center justify-center text-white shadow-xs">
              <Sparkles className="w-5 h-5 text-emerald-400" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-[#0f172a]">Product Capacity &amp; Pricing</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#edf3ec] text-[#346538] border border-[#bbf7d0]">
                  {usage.currentTier.toUpperCase().replace("_", " ")}
                </span>
              </div>
              <p className="text-xs text-[#64748b] mt-0.5">
                Scale your store catalog with non-cumulative package pricing &amp; differential upgrades.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl text-[#64748b] hover:text-[#0f172a] hover:bg-[#edf1f5] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Usage Stats Ribbon */}
        <div className="px-6 py-3.5 bg-[#f8fafc] border-b border-[#d8e1ea] flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-6">
            <div>
              <span className="text-[#64748b] block text-[10px] uppercase tracking-wider font-semibold">Active Products</span>
              <span className="text-sm font-bold text-[#0f172a]">
                {usage.activeProducts} <span className="text-[#64748b] text-xs font-normal">/ {usage.purchasedLimit} allowed</span>
              </span>
            </div>
            <div className="h-7 w-px bg-[#d8e1ea]" />
            <div>
              <span className="text-[#64748b] block text-[10px] uppercase tracking-wider font-semibold">Available Slots</span>
              <span className={`text-sm font-bold ${usage.remainingSlots === 0 ? "text-[#c4242a]" : "text-[#2e7d32]"}`}>
                {usage.remainingSlots} slots remaining
              </span>
            </div>
            <div className="h-7 w-px bg-[#d8e1ea]" />
            <div>
              <span className="text-[#64748b] block text-[10px] uppercase tracking-wider font-semibold">Total Paid to Date</span>
              <span className="text-sm font-bold text-[#0f172a]">{money(usage.totalPaid)}</span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1 bg-[#edf1f5] p-1 rounded-xl border border-[#d8e1ea]">
            <button
              type="button"
              onClick={() => { setActiveTab("packages"); setCheckoutStep(null); }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                activeTab === "packages"
                  ? "bg-white text-[#0f172a] shadow-xs border border-[#d8e1ea]"
                  : "text-[#64748b] hover:text-[#0f172a]"
              }`}
            >
              <Package className="w-3.5 h-3.5 inline mr-1.5" />
              Packages
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab("history"); setCheckoutStep(null); }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                activeTab === "history"
                  ? "bg-white text-[#0f172a] shadow-xs border border-[#d8e1ea]"
                  : "text-[#64748b] hover:text-[#0f172a]"
              }`}
            >
              <History className="w-3.5 h-3.5 inline mr-1.5" />
              Transactions ({transactions.length})
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto max-h-[68vh]">
          {checkoutStep === "confirm" && pendingTxn ? (
            <div className="max-w-lg mx-auto bg-white border border-[#d8e1ea] rounded-2xl p-6 shadow-sm animate-in zoom-in-95 duration-150">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-9 h-9 rounded-xl bg-[#edf1f5] border border-[#d8e1ea] text-[#0f172a] flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#0f172a]">Confirm Differential Upgrade</h3>
                  <p className="text-xs text-[#64748b]">Transaction ID: {pendingTxn.transactionId}</p>
                </div>
              </div>

              <div className="space-y-3 bg-[#f8fafc] rounded-xl p-4 border border-[#d8e1ea] text-xs mb-5">
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Target Package:</span>
                  <span className="font-semibold text-[#0f172a]">{pendingTxn.targetLimit} Products Limit</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Full Package Price:</span>
                  <span className="font-semibold text-[#334155]">{money(pendingTxn.packagePrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Already Paid Credit:</span>
                  <span className="font-semibold text-[#2e7d32]">- {money(pendingTxn.creditApplied)}</span>
                </div>
                <div className="border-t border-[#d8e1ea] pt-2 flex justify-between text-sm font-bold">
                  <span className="text-[#0f172a]">Differential Amount Payable:</span>
                  <span className="text-[#0f172a] text-base">{money(pendingTxn.amountCharged)}</span>
                </div>
              </div>

              <div className="p-3 bg-[#edf3ec] border border-[#bbf7d0] rounded-xl text-xs text-[#346538] mb-5 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#2e7d32] shrink-0 mt-0.5" />
                <span>
                  Differential guarantee: You are only charged the ₹{pendingTxn.amountCharged} difference. Additional product slots unlock instantly upon verified payment.
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCheckoutStep(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-[#d8e1ea] bg-white text-xs font-semibold text-[#334155] hover:bg-[#f8fafc] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleSimulatePayment("success")}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Pay {money(pendingTxn.amountCharged)} &amp; Unlock</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : checkoutStep === "paying" ? (
            <div className="py-16 text-center bg-white rounded-2xl border border-[#d8e1ea]">
              <div className="w-12 h-12 border-3 border-[#0f172a] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <h3 className="text-base font-bold text-[#0f172a]">Verifying Secure Payment...</h3>
              <p className="text-xs text-[#64748b] mt-1">Contacting payment gateway and verifying signature</p>
            </div>
          ) : checkoutStep === "success" ? (
            <div className="max-w-md mx-auto text-center py-8 bg-white rounded-2xl border border-[#d8e1ea] p-6">
              <div className="w-16 h-16 bg-[#edf3ec] text-[#2e7d32] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#bbf7d0]">
                <Check className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-[#0f172a]">Payment Verified &amp; Slots Unlocked!</h3>
              <p className="text-xs text-[#64748b] mt-2 mb-6">
                Your store has been upgraded to <strong className="text-[#2e7d32]">{usage.purchasedLimit} active products</strong>. You can now immediately add new products.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                Return to Product Creator
              </button>
            </div>
          ) : checkoutStep === "error" ? (
            <div className="max-w-md mx-auto text-center py-8 bg-white rounded-2xl border border-[#d8e1ea] p-6">
              <div className="w-16 h-16 bg-[#fdebec] text-[#c4242a] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#f5c2c7]">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-[#0f172a]">Payment Unsuccessful</h3>
              <p className="text-xs text-[#9f2f2d] mt-2 mb-6">{errorMessage || "The payment transaction could not be verified."}</p>
              <div className="flex gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => setCheckoutStep(null)}
                  className="px-5 py-2.5 rounded-xl border border-[#d8e1ea] bg-white text-xs font-semibold text-[#334155] hover:bg-[#f8fafc] cursor-pointer"
                >
                  Back to Packages
                </button>
                <button
                  type="button"
                  onClick={() => handleSimulatePayment("success")}
                  className="px-5 py-2.5 rounded-xl bg-[#0f172a] hover:bg-[#1e293b] text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  Retry Payment
                </button>
              </div>
            </div>
          ) : activeTab === "packages" ? (
            <div>
              {usage.isLimitReached && (
                <div className="mb-6 p-4 rounded-2xl bg-[#fbf3db] border border-[#f5d08a] flex items-start gap-3 text-xs text-[#956400]">
                  <AlertCircle className="w-5 h-5 text-[#92400e] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-[#92400e] text-sm">Product Limit Reached ({usage.purchasedLimit} Active Products)</h4>
                    <p className="mt-1 text-[#78350f]">
                      You have utilized all {usage.purchasedLimit} product slots. To publish additional products, choose an upgrade package below. Any previously paid amounts are credited automatically!
                    </p>
                  </div>
                </div>
              )}

              {errorMessage && (
                <div className="mb-4 p-3 rounded-xl bg-[#fdebec] border border-[#f5c2c7] text-[#9f2f2d] text-xs">
                  {errorMessage}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {tiers.map((t) => {
                  const isCurrent = usage.purchasedLimit === t.limit;
                  const isPast = usage.purchasedLimit > t.limit;
                  const differential = Math.max(0, t.price - usage.totalPaid);

                  return (
                    <div
                      key={t.tier}
                      className={`relative rounded-2xl border p-5 flex flex-col justify-between transition-all ${
                        isCurrent
                          ? "bg-white border-2 border-[#0f172a] shadow-md"
                          : isPast
                          ? "bg-[#f8fafc] border-[#d8e1ea] opacity-70"
                          : "bg-white border-[#d8e1ea] hover:border-[#94a3b8] hover:shadow-md"
                      }`}
                    >
                      {isCurrent && (
                        <span className="absolute -top-3 right-4 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#0f172a] text-white tracking-wide shadow-xs">
                          CURRENT PLAN
                        </span>
                      )}

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-base font-bold text-[#0f172a]">{t.label}</h4>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-lg bg-[#edf1f5] text-[#334155] border border-[#d8e1ea]">
                            {t.limit} Products
                          </span>
                        </div>

                        <div className="my-3">
                          <div className="flex items-baseline gap-1">
                            <span className="text-2xl font-extrabold text-[#0f172a]">
                              {t.price === 0 ? "Free" : money(t.price)}
                            </span>
                            {t.price > 0 && <span className="text-[#64748b] text-xs">total package</span>}
                          </div>
                          {differential < t.price && differential > 0 && (
                            <p className="text-[11px] font-semibold text-[#2e7d32] mt-1">
                              Only {money(differential)} difference with credit
                            </p>
                          )}
                        </div>

                        <p className="text-xs text-[#64748b] mb-4">{t.description}</p>

                        <ul className="space-y-2 text-xs text-[#334155] mb-5">
                          <li className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-[#2e7d32] shrink-0" />
                            <span>Up to {t.limit} active sellable items</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-[#2e7d32] shrink-0" />
                            <span>Dynamic Category &amp; Subcategory filters</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-[#2e7d32] shrink-0" />
                            <span>Instant storefront live sync</span>
                          </li>
                        </ul>
                      </div>

                      <div>
                        {isCurrent ? (
                          <div className="w-full py-2.5 rounded-xl bg-[#edf1f5] border border-[#d8e1ea] text-center text-xs font-bold text-[#334155]">
                            Active Package
                          </div>
                        ) : isPast ? (
                          <div className="w-full py-2.5 rounded-xl bg-[#f8fafc] border border-[#d8e1ea] text-center text-xs font-semibold text-[#64748b]">
                            Included in Current Plan
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={processingTier === t.tier}
                            onClick={() => handleStartUpgrade(t)}
                            className="w-full py-2.5 rounded-xl bg-[#0f172a] hover:bg-[#1e293b] text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            <span>Upgrade for {money(differential)}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div>
              <h3 className="text-sm font-bold text-[#0f172a] mb-3">Package Payment &amp; Upgrade History</h3>
              {transactions.length === 0 ? (
                <div className="py-12 text-center text-[#64748b] text-xs bg-white rounded-2xl border border-[#d8e1ea]">
                  <History className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  No payment transactions recorded yet. Free starter tier is active.
                </div>
              ) : (
                <div className="overflow-x-auto bg-white rounded-2xl border border-[#d8e1ea]">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-[#f8fafc] border-b border-[#d8e1ea] text-[#64748b] font-semibold">
                        <th className="py-2.5 px-3">Date</th>
                        <th className="py-2.5 px-3">Transaction ID</th>
                        <th className="py-2.5 px-3">Package Limit</th>
                        <th className="py-2.5 px-3">Credit Applied</th>
                        <th className="py-2.5 px-3">Charged Amount</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f1f5f9]">
                      {transactions.map((txn) => (
                        <tr key={txn._id || txn.transactionId} className="hover:bg-[#f8fafc]">
                          <td className="py-3 px-3 text-[#334155]">
                            {new Date(txn.createdAt).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </td>
                          <td className="py-3 px-3 font-mono text-[#64748b]">{txn.transactionId}</td>
                          <td className="py-3 px-3 font-semibold text-[#0f172a]">{txn.targetLimit} Products</td>
                          <td className="py-3 px-3 text-[#64748b]">{money(txn.creditApplied)}</td>
                          <td className="py-3 px-3 font-bold text-[#2e7d32]">{money(txn.amountCharged)}</td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                txn.paymentStatus === "verified"
                                  ? "bg-[#edf3ec] text-[#346538] border border-[#bbf7d0]"
                                  : txn.paymentStatus === "pending"
                                  ? "bg-[#fbf3db] text-[#956400] border border-[#f5d08a]"
                                  : "bg-[#fdebec] text-[#9f2f2d] border border-[#f5c2c7]"
                              }`}
                            >
                              {txn.paymentStatus.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
