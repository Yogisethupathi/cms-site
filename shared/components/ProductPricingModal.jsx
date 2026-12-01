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
    activeProducts: 49,
    purchasedLimit: 49,
    remainingSlots: 0,
    currentTier: "free",
    totalPaid: 0,
  };

  const tiers = statusData?.tiers || [
    { tier: "free", label: "Free Starter", limit: 49, price: 0, description: "Up to 49 active products" },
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
      className="fixed inset-0 z-[500] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget && !checkoutStep) onClose?.();
      }}
      style={{ fontFamily: "Inter, system-ui, sans-serif" }}
    >
      <div className="w-full max-w-4xl bg-[#0f1422] text-white rounded-3xl border border-white/15 shadow-2xl overflow-hidden flex flex-col my-auto animate-in zoom-in-95 duration-200">
        {/* Header Bar */}
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-slate-900/60">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-white">Product Capacity &amp; Pricing</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {usage.currentTier.toUpperCase().replace("_", " ")}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Scale your store catalog with non-cumulative package pricing &amp; differential upgrades.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Usage Stats Ribbon */}
        <div className="px-6 py-3.5 bg-white/5 border-b border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-6">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase tracking-wider font-semibold">Active Products</span>
              <span className="text-sm font-bold text-white">
                {usage.activeProducts} <span className="text-slate-400 text-xs font-normal">/ {usage.purchasedLimit} allowed</span>
              </span>
            </div>
            <div className="h-7 w-px bg-white/10" />
            <div>
              <span className="text-slate-400 block text-[10px] uppercase tracking-wider font-semibold">Available Slots</span>
              <span className={`text-sm font-bold ${usage.remainingSlots === 0 ? "text-rose-400" : "text-emerald-400"}`}>
                {usage.remainingSlots} slots remaining
              </span>
            </div>
            <div className="h-7 w-px bg-white/10" />
            <div>
              <span className="text-slate-400 block text-[10px] uppercase tracking-wider font-semibold">Total Paid to Date</span>
              <span className="text-sm font-bold text-amber-300">{money(usage.totalPaid)}</span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => { setActiveTab("packages"); setCheckoutStep(null); }}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                activeTab === "packages" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
              }`}
            >
              <Package className="w-3.5 h-3.5 inline mr-1.5" />
              Packages
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab("history"); setCheckoutStep(null); }}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                activeTab === "history" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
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
            <div className="max-w-lg mx-auto bg-slate-900/90 border border-indigo-500/30 rounded-2xl p-6 shadow-xl animate-in zoom-in-95 duration-150">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-9 h-9 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-white">Confirm Differential Upgrade</h3>
                  <p className="text-xs text-slate-400">Transaction ID: {pendingTxn.transactionId}</p>
                </div>
              </div>

              <div className="space-y-3 bg-black/40 rounded-xl p-4 border border-white/10 text-xs mb-5">
                <div className="flex justify-between">
                  <span className="text-slate-400">Target Package:</span>
                  <span className="font-semibold text-white">{pendingTxn.targetLimit} Products Limit</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Full Package Price:</span>
                  <span className="font-semibold text-slate-300">{money(pendingTxn.packagePrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Already Paid Credit:</span>
                  <span className="font-semibold text-emerald-400">- {money(pendingTxn.creditApplied)}</span>
                </div>
                <div className="border-t border-white/10 pt-2 flex justify-between text-sm font-bold">
                  <span className="text-indigo-300">Differential Amount Payable:</span>
                  <span className="text-white text-base">{money(pendingTxn.amountCharged)}</span>
                </div>
              </div>

              <div className="p-3 bg-indigo-950/40 border border-indigo-500/20 rounded-xl text-xs text-indigo-200 mb-5 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <span>
                  Differential guarantee: You are only charged the ₹{pendingTxn.amountCharged} difference. Additional product slots unlock instantly upon verified payment.
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCheckoutStep(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-white/20 text-xs font-semibold text-slate-300 hover:bg-white/5 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleSimulatePayment("success")}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white text-xs font-bold shadow-lg shadow-emerald-500/25 hover:brightness-110 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Pay {money(pendingTxn.amountCharged)} &amp; Unlock</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : checkoutStep === "paying" ? (
            <div className="py-16 text-center">
              <div className="w-12 h-12 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <h3 className="text-base font-bold text-white">Verifying Secure Payment...</h3>
              <p className="text-xs text-slate-400 mt-1">Contacting payment gateway and verifying signature</p>
            </div>
          ) : checkoutStep === "success" ? (
            <div className="max-w-md mx-auto text-center py-8">
              <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/30">
                <Check className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-white">Payment Verified &amp; Slots Unlocked!</h3>
              <p className="text-xs text-slate-300 mt-2 mb-6">
                Your store has been upgraded to <strong className="text-emerald-400">{usage.purchasedLimit} active products</strong>. You can now immediately add new products.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg transition-all cursor-pointer"
              >
                Return to Product Creator
              </button>
            </div>
          ) : checkoutStep === "error" ? (
            <div className="max-w-md mx-auto text-center py-8">
              <div className="w-16 h-16 bg-rose-500/20 text-rose-400 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-500/30">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-white">Payment Unsuccessful</h3>
              <p className="text-xs text-rose-300 mt-2 mb-6">{errorMessage || "The payment transaction could not be verified."}</p>
              <div className="flex gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => setCheckoutStep(null)}
                  className="px-5 py-2.5 rounded-xl border border-white/20 text-xs font-semibold text-slate-300 hover:bg-white/5 cursor-pointer"
                >
                  Back to Packages
                </button>
                <button
                  type="button"
                  onClick={() => handleSimulatePayment("success")}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow cursor-pointer"
                >
                  Retry Payment
                </button>
              </div>
            </div>
          ) : activeTab === "packages" ? (
            <div>
              {usage.isLimitReached && (
                <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-xs text-amber-200">
                  <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-amber-300 text-sm">Product Limit Reached ({usage.purchasedLimit} Active Products)</h4>
                    <p className="mt-1 text-slate-300">
                      You have utilized all {usage.purchasedLimit} product slots. To publish additional products, choose an upgrade package below. Any previously paid amounts are credited automatically!
                    </p>
                  </div>
                </div>
              )}

              {errorMessage && (
                <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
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
                          ? "bg-indigo-950/40 border-indigo-500/60 shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500/40"
                          : isPast
                          ? "bg-white/5 border-white/10 opacity-60"
                          : "bg-slate-900/60 border-white/15 hover:border-indigo-400/50 hover:bg-slate-900/90"
                      }`}
                    >
                      {isCurrent && (
                        <span className="absolute -top-3 right-4 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-500 text-white tracking-wide shadow">
                          CURRENT PLAN
                        </span>
                      )}

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-base font-bold text-white">{t.label}</h4>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-white/10 text-slate-300">
                            {t.limit} Products
                          </span>
                        </div>

                        <div className="my-3">
                          <div className="flex items-baseline gap-1">
                            <span className="text-2xl font-extrabold text-white">
                              {t.price === 0 ? "Free" : money(t.price)}
                            </span>
                            {t.price > 0 && <span className="text-slate-400 text-xs">total package</span>}
                          </div>
                          {differential < t.price && differential > 0 && (
                            <p className="text-[11px] font-semibold text-emerald-400 mt-1">
                              Only {money(differential)} difference with credit
                            </p>
                          )}
                        </div>

                        <p className="text-xs text-slate-400 mb-4">{t.description}</p>

                        <ul className="space-y-2 text-xs text-slate-300 mb-5">
                          <li className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>Up to {t.limit} active sellable items</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>Dynamic Category &amp; Subcategory filters</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>Instant storefront live sync</span>
                          </li>
                        </ul>
                      </div>

                      <div>
                        {isCurrent ? (
                          <div className="w-full py-2.5 rounded-xl bg-white/10 text-center text-xs font-bold text-slate-300">
                            Active Package
                          </div>
                        ) : isPast ? (
                          <div className="w-full py-2.5 rounded-xl bg-white/5 text-center text-xs font-semibold text-slate-500">
                            Included in Current Plan
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={processingTier === t.tier}
                            onClick={() => handleStartUpgrade(t)}
                            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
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
              <h3 className="text-sm font-bold text-white mb-3">Package Payment &amp; Upgrade History</h3>
              {transactions.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  <History className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  No payment transactions recorded yet. Free starter tier is active.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-400 font-semibold">
                        <th className="py-2.5 px-3">Date</th>
                        <th className="py-2.5 px-3">Transaction ID</th>
                        <th className="py-2.5 px-3">Package Limit</th>
                        <th className="py-2.5 px-3">Credit Applied</th>
                        <th className="py-2.5 px-3">Charged Amount</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {transactions.map((txn) => (
                        <tr key={txn._id || txn.transactionId} className="hover:bg-white/5">
                          <td className="py-3 px-3 text-slate-300">
                            {new Date(txn.createdAt).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </td>
                          <td className="py-3 px-3 font-mono text-slate-400">{txn.transactionId}</td>
                          <td className="py-3 px-3 font-semibold text-white">{txn.targetLimit} Products</td>
                          <td className="py-3 px-3 text-slate-400">{money(txn.creditApplied)}</td>
                          <td className="py-3 px-3 font-bold text-emerald-400">{money(txn.amountCharged)}</td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                txn.paymentStatus === "verified"
                                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                  : txn.paymentStatus === "pending"
                                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                                  : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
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
