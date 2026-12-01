import React, { useEffect, useMemo, useState } from "react";
import {
  Gift,
  Copy,
  Check,
  Tag,
  Sparkles,
  Plus,
  Trash2,
  Percent,
  IndianRupee,
  RefreshCw,
  ShoppingBag,
  Wand2,
  Shuffle,
  QrCode,
  ExternalLink,
  Search,
  Share2,
  Globe,
  Layers,
} from "lucide-react";
import {
  REFERRAL_EVENT_NAME,
  REFERRAL_STORAGE_KEY,
  fetchReferralState,
  generateRandomReferralHandle,
  getCachedReferralState,
  saveReferralState,
} from "@shared/utils/referralDiscounts.js";
import { getPortalOrigin } from "@shared/utils/portalUrls.js";

const PREFIX_PRESETS = ["ZS-", "REF-", "VIP-", "MARQ-", "FEST-"];

function getStorefrontOrigin() {
  return getPortalOrigin("frontend");
}

function buildReferralUrl(targetPath, code) {
  const origin = getStorefrontOrigin();
  const cleanPath = String(targetPath || "/").trim() || "/";
  const normalizedPath = cleanPath.startsWith("/") ? cleanPath : `/${cleanPath}`;
  const sep = normalizedPath.includes("?") ? "&" : "?";
  return `${origin}${normalizedPath}${sep}ref=${encodeURIComponent(code)}`;
}

export default function CMSReferralRewardsView({ currentUser, websites = [], onNavigate }) {
  const [state, setState] = useState(() => getCachedReferralState());

  // Generator form state
  const [campaignLabel, setCampaignLabel] = useState("Creator Launch");
  const [prefix, setPrefix] = useState(state.referralPrefix || "ZS-");
  const [handle, setHandle] = useState(() => generateRandomReferralHandle(6));
  const [targetPath, setTargetPath] = useState("/");
  const [discountType, setDiscountType] = useState(state.discountType || "percent");
  const [discountValue, setDiscountValue] = useState(String(state.discountValue ?? 15));
  const [minOrderAmount, setMinOrderAmount] = useState(String(state.minOrderAmount ?? 0));
  const [maxDiscountAmount, setMaxDiscountAmount] = useState(String(state.maxDiscountAmount ?? 2000));
  const [rewardPoints, setRewardPoints] = useState(String(state.referrerRewardPoints ?? 25));
  const [maxUses, setMaxUses] = useState("0");

  // UI feedback states
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedReferralId, setSelectedReferralId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [copiedShareText, setCopiedShareText] = useState(false);
  const [qrFailed, setQrFailed] = useState(false);

  // Additional quick coupon builder (preserved for compatibility)
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponValue, setNewCouponValue] = useState("10");
  const [newCouponType, setNewCouponType] = useState("percent");

  useEffect(() => {
    let active = true;
    const syncLatest = (selectFirst = false) => {
      fetchReferralState().then((fresh) => {
        if (!active || !fresh) return;
        setState((prev) =>
          prev.updatedAt === fresh.updatedAt &&
          (prev.history?.length || 0) === (fresh.history?.length || 0) &&
          (prev.generatedReferrals?.length || 0) === (fresh.generatedReferrals?.length || 0)
            ? prev
            : fresh
        );
        if (selectFirst && Array.isArray(fresh.generatedReferrals) && fresh.generatedReferrals.length > 0) {
          setSelectedReferralId((prev) => prev || fresh.generatedReferrals[0].id);
        }
      });
    };

    syncLatest(true);

    const handleSync = (e) => {
      const next = e?.detail || getCachedReferralState();
      setState(next);
    };
    const handleStorage = (e) => {
      if (e.key === REFERRAL_STORAGE_KEY) {
        setState(getCachedReferralState());
      }
    };
    const handleFocus = () => syncLatest(false);
    const interval = setInterval(() => {
      if (typeof document === "undefined" || !document.hidden) {
        syncLatest(false);
      }
    }, 4000);

    window.addEventListener(REFERRAL_EVENT_NAME, handleSync);
    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);
    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener(REFERRAL_EVENT_NAME, handleSync);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);
    };
  }, []);

  const generatedList = Array.isArray(state.generatedReferrals) ? state.generatedReferrals : [];
  const historyList = Array.isArray(state.history) ? state.history : [];
  const customCoupons = Array.isArray(state.customCoupons) ? state.customCoupons : [];

  const targetOptions = useMemo(() => {
    const base = [{ label: "All Ecommerce Storefronts (/)", value: "/" }];
    const list = Array.isArray(websites) ? websites : [];
    const seen = new Set(["/"]);
    for (const site of list) {
      const sub = site?.subdomain || site?.slug || site?.id;
      if (!sub) continue;
      const pathVal = `/?site=${encodeURIComponent(sub)}`;
      if (seen.has(pathVal)) continue;
      seen.add(pathVal);
      base.push({ label: `${site.name || sub} (?site=${sub})`, value: pathVal });
    }
    return base;
  }, [websites]);

  const draftCleanPrefix = (prefix || "ZS-").trim().toUpperCase();
  const draftCleanHandle = (handle || "CODE").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "") || "CODE";
  const draftFullCode = `${draftCleanPrefix}${draftCleanHandle}`;

  const activePreview = useMemo(() => {
    if (selectedReferralId) {
      const found = generatedList.find((g) => g.id === selectedReferralId);
      if (found) return found;
    }
    if (generatedList.length > 0) return generatedList[0];
    return {
      id: "draft_preview",
      code: draftFullCode,
      label: campaignLabel || "Draft Referral",
      targetPath,
      discountType,
      discountValue: Number(discountValue) || 15,
      minOrderAmount: Number(minOrderAmount) || 0,
      maxDiscountAmount: Number(maxDiscountAmount) || 0,
      rewardPoints: Number(rewardPoints) || 25,
      maxUses: Number(maxUses) || 0,
      uses: 0,
      active: true,
      isDraft: true,
    };
  }, [
    selectedReferralId,
    generatedList,
    draftFullCode,
    campaignLabel,
    targetPath,
    discountType,
    discountValue,
    minOrderAmount,
    maxDiscountAmount,
    rewardPoints,
    maxUses,
  ]);

  const previewUrl = buildReferralUrl(activePreview.targetPath, activePreview.code);

  useEffect(() => {
    setQrFailed(false);
  }, [previewUrl]);

  const copyText = (text, key) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(key);
    setTimeout(() => setCopiedId((cur) => (cur === key ? null : cur)), 1800);
  };

  const handleShuffleHandle = () => {
    setIsSpinning(true);
    setHandle(generateRandomReferralHandle(6));
    setTimeout(() => setIsSpinning(false), 320);
  };

  const buildReferralRecord = (customCodeOverride = null, labelSuffix = "") => {
    const code = customCodeOverride || draftFullCode;
    return {
      id: `ref_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      code,
      label: `${(campaignLabel || "Campaign Referral").trim()}${labelSuffix}`,
      targetPath: targetPath || "/",
      discountType: discountType === "fixed" ? "fixed" : "percent",
      discountValue: Math.max(1, Number(discountValue) || 10),
      minOrderAmount: Math.max(0, Number(minOrderAmount) || 0),
      maxDiscountAmount: Math.max(0, Number(maxDiscountAmount) || 0),
      rewardPoints: Math.max(1, Number(rewardPoints) || 25),
      maxUses: Math.max(0, Number(maxUses) || 0),
      uses: 0,
      totalDiscountGiven: 0,
      active: true,
      createdAt: new Date().toISOString(),
    };
  };

  const handleGenerateOne = async (e) => {
    e?.preventDefault();
    setIsGenerating(true);
    const entry = buildReferralRecord();
    const deduped = generatedList.filter((g) => String(g.code || "").toUpperCase() !== entry.code);
    const nextList = [entry, ...deduped];
    const updated = await saveReferralState({
      generatedReferrals: nextList,
      referralPrefix: draftCleanPrefix,
    });
    setState(updated);
    setSelectedReferralId(entry.id);
    setHandle(generateRandomReferralHandle(6));
    setIsGenerating(false);
  };

  const handleBulkGenerate = async () => {
    setIsGenerating(true);
    const created = [];
    const usedCodes = new Set(generatedList.map((g) => String(g.code || "").toUpperCase()));
    for (let i = 0; i < 3; i += 1) {
      let candidate = `${draftCleanPrefix}${generateRandomReferralHandle(6)}`;
      while (usedCodes.has(candidate)) {
        candidate = `${draftCleanPrefix}${generateRandomReferralHandle(6)}`;
      }
      usedCodes.add(candidate);
      created.push(buildReferralRecord(candidate, ` #${i + 1}`));
    }
    const updated = await saveReferralState({
      generatedReferrals: [...created, ...generatedList],
    });
    setState(updated);
    setSelectedReferralId(created[0].id);
    setIsGenerating(false);
  };

  const handleToggleReferral = async (refId) => {
    const nextList = generatedList.map((g) =>
      g.id === refId ? { ...g, active: g.active === false } : g
    );
    const updated = await saveReferralState({ generatedReferrals: nextList });
    setState(updated);
  };

  const handleDeleteReferral = async (refId) => {
    const nextList = generatedList.filter((g) => g.id !== refId);
    const updated = await saveReferralState({ generatedReferrals: nextList });
    setState(updated);
    if (selectedReferralId === refId) {
      setSelectedReferralId(nextList[0]?.id || null);
    }
  };

  const handleAddCustomCoupon = async (e) => {
    e.preventDefault();
    const code = newCouponCode.trim().toUpperCase().replace(/\s+/g, "");
    if (!code) return;
    const val = Math.max(1, Number(newCouponValue) || 10);
    const filtered = customCoupons.filter((c) => String(c.code || "").toUpperCase() !== code);
    const nextList = [
      { id: `cpn_${Date.now()}`, code, type: newCouponType, value: val, active: true },
      ...filtered,
    ];
    const updated = await saveReferralState({ customCoupons: nextList });
    setState(updated);
    setNewCouponCode("");
  };

  const handleDeleteCoupon = async (couponId) => {
    const updated = await saveReferralState({
      customCoupons: customCoupons.filter((c) => c.id !== couponId),
    });
    setState(updated);
  };

  const handleClearHistory = async () => {
    const updated = await saveReferralState({
      history: [],
      balance: 0,
      points: 0,
    });
    setState(updated);
  };

  const filteredGenerated = generatedList.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      String(item.code || "").toLowerCase().includes(q) ||
      String(item.label || "").toLowerCase().includes(q) ||
      String(item.targetPath || "").toLowerCase().includes(q)
    );
  });

  const totalUses = generatedList.reduce((acc, g) => acc + (Number(g.uses) || 0), 0);
  const activeCount = generatedList.filter((g) => g.active !== false).length;

  const discountBadgeText = (item) =>
    item.discountType === "fixed"
      ? `₹${Number(item.discountValue || 0).toLocaleString("en-IN")} OFF`
      : `${Number(item.discountValue || 0)}% OFF`;

  const shareMessage = `Use my referral code ${activePreview.code} at checkout to unlock ${discountBadgeText(activePreview)}! Shop now: ${previewUrl}`;

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-200">
      {/* ── Top Header & Breadcrumb ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight uppercase text-[#0f172a]">
            REFERRAL GENERATOR
          </h1>
          <span className="clay-pill text-[10px] font-semibold text-indigo-700 bg-indigo-50 inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-indigo-600" />
            <span>Storefront Sync Active</span>
          </span>
          <span className="clay-pill text-[10px] font-semibold text-emerald-700 bg-emerald-50 font-mono-numbers">
            {activeCount} Active Codes · {totalUses} Uses
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-[#64748b]">
          <button
            type="button"
            onClick={() => onNavigate?.("dashboard")}
            className="hover:text-[#0f172a] font-medium transition-colors cursor-pointer"
          >
            Dashboard
          </button>
          <span>&gt;</span>
          <span className="font-semibold text-[#0f172a]">Referral Generator</span>
        </div>
      </div>

      {/* ── Top Row: Referral Builder (Left) + Generated Link / QR Kit (Right) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Generator Studio */}
        <form onSubmit={handleGenerateOne} className="lg:col-span-7 clay-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#e2e8f0]">
            <div className="flex items-center gap-2.5">
              <span className="w-1 h-5 rounded-full bg-indigo-600 shrink-0" />
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#0f172a]">
                  Generate Trackable Referral Code &amp; Link
                </h2>
                <p className="text-xs text-[#64748b]">
                  Every generated code works automatically on storefront carts and `?ref=` links.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleBulkGenerate}
              disabled={isGenerating}
              className="clay-btn px-3 py-1.5 text-xs font-bold text-[#0f172a] inline-flex items-center gap-1.5 cursor-pointer"
              title="Generate 3 unique codes at once"
            >
              <Layers className="w-3.5 h-3.5 text-indigo-600" />
              <span>Bulk +3</span>
            </button>
          </div>

          {/* Row 1: Campaign Label + Storefront Target */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                Campaign / Partner Name
              </label>
              <input
                type="text"
                value={campaignLabel}
                onChange={(e) => setCampaignLabel(e.target.value)}
                placeholder="e.g. Diwali Creator, VIP Partner"
                className="w-full px-3 py-2 text-xs font-semibold clay-inset text-[#0f172a] outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#475569] mb-1 flex items-center gap-1">
                <Globe className="w-3 h-3 text-indigo-600" />
                <span>Target Ecommerce Storefront</span>
              </label>
              <select
                value={targetPath}
                onChange={(e) => setTargetPath(e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold clay-inset text-[#0f172a] outline-none cursor-pointer"
              >
                {targetOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Prefix + Handle + Random Generator Button */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label className="text-[11px] font-semibold text-[#475569]">
                Prefix &amp; Referral Code Handle
              </label>
              <div className="flex items-center gap-1">
                {PREFIX_PRESETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPrefix(p)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold transition-all cursor-pointer ${
                      prefix === p
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-stretch gap-2">
              <div className="flex-1 flex items-stretch rounded-xl overflow-hidden border border-[#cbd5e1] bg-white shadow-inner">
                <input
                  type="text"
                  value={prefix}
                  onChange={(e) => setPrefix(e.target.value)}
                  className="w-20 px-2.5 py-2 text-xs font-mono font-bold text-slate-700 bg-slate-100 border-r border-slate-200 outline-none uppercase text-center"
                />
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="AUTO OR CUSTOM"
                  className="flex-1 px-3 py-2 text-xs font-mono font-bold text-[#0f172a] outline-none uppercase bg-white"
                />
                <button
                  type="button"
                  onClick={handleShuffleHandle}
                  className="px-3.5 py-2 bg-slate-50 hover:bg-indigo-50 text-indigo-700 border-l border-slate-200 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
                  title="Generate random code"
                >
                  <Shuffle className={`w-3.5 h-3.5 transition-transform duration-300 ${isSpinning ? "rotate-180" : ""}`} />
                  <span>Randomize</span>
                </button>
              </div>
            </div>
          </div>

          {/* Row 3: Discount Rules for Generated Code */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div>
              <label className="block text-[11px] font-semibold text-[#475569] mb-1">Discount Type</label>
              <div className="clay-inset p-1 flex gap-1">
                <button
                  type="button"
                  onClick={() => setDiscountType("percent")}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    discountType === "percent" ? "bg-white text-[#0f172a] shadow-xs" : "text-[#64748b]"
                  }`}
                >
                  <Percent className="w-3 h-3" />
                  <span>%</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDiscountType("fixed")}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    discountType === "fixed" ? "bg-white text-[#0f172a] shadow-xs" : "text-[#64748b]"
                  }`}
                >
                  <IndianRupee className="w-3 h-3" />
                  <span>₹</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                Discount ({discountType === "percent" ? "%" : "₹"})
              </label>
              <input
                type="number"
                min="1"
                max={discountType === "percent" ? "100" : "100000"}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold clay-inset text-[#0f172a] outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#475569] mb-1">Min Order (₹)</label>
              <input
                type="number"
                min="0"
                value={minOrderAmount}
                onChange={(e) => setMinOrderAmount(e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold clay-inset text-[#0f172a] outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#475569] mb-1">Max Cap (₹)</label>
              <input
                type="number"
                min="0"
                value={maxDiscountAmount}
                onChange={(e) => setMaxDiscountAmount(e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold clay-inset text-[#0f172a] outline-none"
              />
            </div>
          </div>

          {/* Row 4: Referrer Reward Points, Max Uses & Submit CTA */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end pt-1">
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold text-[#475569] mb-1">Reward (pts/use)</label>
              <input
                type="number"
                min="1"
                value={rewardPoints}
                onChange={(e) => setRewardPoints(e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold clay-inset text-[#0f172a] outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold text-[#475569] mb-1">Max Uses (0=∞)</label>
              <input
                type="number"
                min="0"
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold clay-inset text-[#0f172a] outline-none"
              />
            </div>

            <div className="sm:col-span-6">
              <button
                type="submit"
                disabled={isGenerating}
                className="w-full clay-btn-primary py-2.5 px-4 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                {isGenerating ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Wand2 className="w-4 h-4 text-amber-400" />
                )}
                <span>Generate Referral Link &amp; Code ({draftFullCode})</span>
              </button>
            </div>
          </div>
        </form>

        {/* Right: Generated Referral Output & QR Kit */}
        <div className="lg:col-span-5 clay-card p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-1 h-5 rounded-full bg-emerald-600 shrink-0" />
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#0f172a]">
                  {activePreview.isDraft ? "Live Generator Preview" : "Generated Referral Kit"}
                </h2>
                <p className="text-[11px] text-[#64748b]">{activePreview.label}</p>
              </div>
            </div>
            <span
              className={`clay-pill text-[10px] font-bold inline-flex items-center gap-1 ${
                activePreview.active !== false ? "text-emerald-700 bg-emerald-50" : "text-slate-500 bg-slate-100"
              }`}
            >
              <Tag className="w-3 h-3" />
              <span>{discountBadgeText(activePreview)}</span>
            </span>
          </div>

          {/* QR + Quick Stats */}
          <div className="clay-inset p-3.5 flex items-center gap-4">
            <div className="w-24 h-24 rounded-xl bg-white p-1.5 border border-[#e2e8f0] shrink-0 flex items-center justify-center shadow-xs">
              {qrFailed ? (
                <QrCode className="w-10 h-10 text-slate-400" />
              ) : (
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(previewUrl)}`}
                  alt={`QR code for ${activePreview.code}`}
                  onError={() => setQrFailed(true)}
                  className="w-full h-full object-contain rounded-lg"
                />
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="px-2.5 py-1 rounded-lg bg-[#0f172a] text-white font-mono text-xs font-bold tracking-wide">
                  {activePreview.code}
                </span>
                <span className="clay-pill text-[10px] font-mono-numbers font-semibold text-indigo-700 bg-indigo-50">
                  +{activePreview.rewardPoints || 25} pts/order
                </span>
              </div>
              <div className="text-[11px] text-[#64748b]">
                Uses:{" "}
                <strong className="text-[#0f172a] font-mono-numbers">
                  {Number(activePreview.uses || 0)}
                  {Number(activePreview.maxUses || 0) > 0 ? ` / ${activePreview.maxUses}` : " (Unlimited)"}
                </strong>
              </div>
              {activePreview.minOrderAmount > 0 && (
                <div className="text-[11px] text-[#64748b]">
                  Min Order: ₹{Number(activePreview.minOrderAmount).toLocaleString("en-IN")}
                </div>
              )}
            </div>
          </div>

          {/* Shareable Link Copy Input */}
          <div>
            <label className="block text-[11px] font-semibold text-[#475569] mb-1">
              Generated Referral Link
            </label>
            <div className="flex items-stretch rounded-xl overflow-hidden border border-[#cbd5e1] bg-[#f8fafc] shadow-inner">
              <input
                type="text"
                readOnly
                value={previewUrl}
                className="flex-1 px-3 py-2 text-xs font-mono text-[#1e293b] bg-transparent outline-none select-all"
              />
              <button
                type="button"
                onClick={() => copyText(previewUrl, "kit_link")}
                className="px-3.5 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white text-xs font-bold transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                {copiedId === "kit_link" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === "kit_link" ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => copyText(activePreview.code, "kit_code")}
              className="clay-btn py-2 px-2.5 text-[11px] font-bold text-[#0f172a] flex items-center justify-center gap-1 cursor-pointer"
            >
              {copiedId === "kit_code" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-600" />}
              <span>{copiedId === "kit_code" ? "Copied" : "Copy Code"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(shareMessage);
                setCopiedShareText(true);
                setTimeout(() => setCopiedShareText(false), 1800);
              }}
              className="clay-btn py-2 px-2.5 text-[11px] font-bold text-[#0f172a] flex items-center justify-center gap-1 cursor-pointer"
            >
              {copiedShareText ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5 text-indigo-600" />}
              <span>{copiedShareText ? "Copied!" : "Share Text"}</span>
            </button>

            <a
              href={previewUrl}
              target="_blank"
              rel="noreferrer"
              className="clay-btn py-2 px-2.5 text-[11px] font-bold text-indigo-700 flex items-center justify-center gap-1 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Test Link</span>
            </a>
          </div>
        </div>
      </div>

      {/* ── Middle Row: Generated Referrals Directory + Additional Store Coupons ── */}
      <div className="clay-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#e2e8f0]">
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-4 rounded-full bg-indigo-600 shrink-0" />
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#0f172a] flex items-center gap-2">
                <span>Generated Referrals &amp; Live Discount Codes</span>
                <span className="clay-pill text-[10px] font-semibold text-emerald-700 bg-emerald-50 inline-flex items-center gap-1">
                  <ShoppingBag className="w-3 h-3" />
                  Synced with Checkout Carts
                </span>
              </h2>
              <p className="text-xs text-[#64748b] mt-0.5">
                Click any row to load its QR code &amp; share kit above, or toggle whether customers can redeem it.
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search code or campaign..."
              className="w-full pl-8 pr-3 py-1.5 text-xs clay-inset outline-none text-[#0f172a]"
            />
          </div>
        </div>

        {filteredGenerated.length === 0 ? (
          <div className="clay-inset p-8 text-center">
            <Wand2 className="w-7 h-7 text-indigo-500 mx-auto mb-2 opacity-80" />
            <div className="text-sm font-bold text-[#0f172a]">
              {generatedList.length === 0 ? "No referral codes generated yet" : "No matching referral codes"}
            </div>
            <p className="text-xs text-[#64748b] mt-1">
              Use the Referral Code &amp; Link Generator above to create your first trackable referral link.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f8fafc] border-y border-[#e2e8f0] text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                  <th className="py-2.5 px-3">CODE / CAMPAIGN</th>
                  <th className="py-2.5 px-3">REFERRAL LINK</th>
                  <th className="py-2.5 px-3">DISCOUNT</th>
                  <th className="py-2.5 px-3">REWARD</th>
                  <th className="py-2.5 px-3">USES</th>
                  <th className="py-2.5 px-3">STATUS</th>
                  <th className="py-2.5 px-3 text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef2f6] text-xs">
                {filteredGenerated.map((item) => {
                  const link = buildReferralUrl(item.targetPath, item.code);
                  const isSelected = activePreview.id === item.id;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedReferralId(item.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? "bg-indigo-50/70" : "hover:bg-slate-50/80"
                      }`}
                    >
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-[#0f172a] text-white font-mono text-[11px] font-bold">
                            {item.code}
                          </span>
                          <span className="font-semibold text-[#0f172a]">{item.label}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 max-w-[260px]">
                        <div className="truncate font-mono text-[11px] text-[#475569]">{link}</div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="clay-pill text-[10px] font-bold text-emerald-700 bg-emerald-50">
                          {discountBadgeText(item)}
                        </span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap font-mono-numbers font-bold text-indigo-700">
                        +{item.rewardPoints || 25} pts
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap font-mono-numbers text-[#334155]">
                        {Number(item.uses || 0)}
                        {Number(item.maxUses || 0) > 0 ? ` / ${item.maxUses}` : ""}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={item.active !== false}
                            onChange={() => handleToggleReferral(item.id)}
                            className="sr-only peer"
                          />
                          <div className="w-8 h-4 bg-slate-300 rounded-full peer peer-checked:bg-emerald-500 relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:after:translate-x-4" />
                          <span className="text-[11px] font-semibold text-[#475569]">
                            {item.active !== false ? "Active" : "Paused"}
                          </span>
                        </label>
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => copyText(link, `row_${item.id}`)}
                            className="clay-btn px-2.5 py-1 text-[11px] font-semibold text-[#0f172a] inline-flex items-center gap-1 cursor-pointer"
                            title="Copy referral link"
                          >
                            {copiedId === `row_${item.id}` ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3 text-slate-500" />
                            )}
                            <span>{copiedId === `row_${item.id}` ? "Copied" : "Copy"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteReferral(item.id)}
                            className="clay-btn p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title="Delete generated referral"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Quick Additional Flat/Percent Store Coupons */}
        <div className="pt-3 border-t border-[#e2e8f0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <form onSubmit={handleAddCustomCoupon} className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#475569]">Quick Checkout Coupons:</span>
            <input
              type="text"
              value={newCouponCode}
              onChange={(e) => setNewCouponCode(e.target.value)}
              placeholder="e.g. FESTIVE20"
              className="px-3 py-1.5 text-xs font-mono uppercase clay-inset outline-none w-36 text-[#0f172a]"
            />
            <select
              value={newCouponType}
              onChange={(e) => setNewCouponType(e.target.value)}
              className="px-2.5 py-1.5 text-xs clay-btn outline-none font-semibold text-[#0f172a]"
            >
              <option value="percent">% Off</option>
              <option value="fixed">₹ Flat</option>
            </select>
            <input
              type="number"
              min="1"
              value={newCouponValue}
              onChange={(e) => setNewCouponValue(e.target.value)}
              className="px-2.5 py-1.5 text-xs font-bold clay-inset outline-none w-20 text-[#0f172a]"
            />
            <button
              type="submit"
              className="clay-btn px-3 py-1.5 text-xs font-bold text-[#0f172a] flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-600" />
              <span>Add Coupon</span>
            </button>
          </form>

          {customCoupons.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {customCoupons.map((cpn) => (
                <span
                  key={cpn.id}
                  className="clay-pill text-[11px] font-mono font-bold text-[#0f172a] inline-flex items-center gap-1.5 bg-indigo-50/70"
                >
                  <span>
                    {cpn.code} ({cpn.type === "fixed" ? `₹${cpn.value}` : `${cpn.value}%`} off)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteCoupon(cpn.id)}
                    className="text-rose-500 hover:text-rose-700 cursor-pointer"
                    title="Delete coupon"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Bottom Row: Website Referral Redemptions + Reward Summary Box (Previous Clean State) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Bottom-Left: Live Website Referral Usage */}
        <div className="lg:col-span-7 clay-card p-5 sm:p-6 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-1 h-4 rounded-full bg-indigo-600 shrink-0" />
              <h2 className="text-sm sm:text-base font-bold text-[#0f172a]">Website Referral Redemptions</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="clay-pill text-[10px] font-mono-numbers font-semibold text-[#64748b]">
                {historyList.length} orders
              </span>
              {historyList.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="clay-btn px-2.5 py-1 text-[10px] font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f8fafc] border-y border-[#e2e8f0] text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                  <th className="py-2.5 px-3">DATE</th>
                  <th className="py-2.5 px-3">CODE / TYPE</th>
                  <th className="py-2.5 px-3">POINTS</th>
                  <th className="py-2.5 px-3">WEBSITE ORDER &amp; DISCOUNT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef2f6] text-xs">
                {historyList.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-14 text-center text-[#64748b]">
                      <div className="font-semibold text-sm text-[#475569]">No referral redemptions yet.</div>
                      <div className="text-xs text-[#94a3b8] mt-1">
                        When a customer applies your referral discount on any ecommerce website, it will appear here automatically.
                      </div>
                    </td>
                  </tr>
                ) : (
                  historyList.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3 whitespace-nowrap font-mono text-[11px] text-[#64748b]">
                        {tx.date}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className="clay-pill text-[10px] font-mono font-bold text-indigo-700 bg-indigo-50">
                          {tx.code || tx.type || "Website Order"}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap font-mono-numbers font-bold text-emerald-700">
                        +{tx.points} pts
                      </td>
                      <td className="py-2.5 px-3 text-[#334155] text-[11px]">{tx.description}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bottom-Right: Clean Reward Balance & Live Discount Box */}
        <div className="lg:col-span-5 clay-card clay-card-interactive p-6 sm:p-8 flex flex-col items-center justify-center text-center min-h-[240px]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] mb-2">
            Referral Rewards Earned
          </div>
          <div className="text-4xl sm:text-5xl font-bold tracking-tight text-[#1e293b] font-mono-numbers">
            ₹ {Number(state.balance || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="clay-pill text-[11px] font-semibold text-indigo-700 bg-indigo-50/90 font-mono-numbers">
              {Number(state.points || 0).toLocaleString("en-IN")} pts earned
            </span>
            <span className="clay-pill text-[11px] font-semibold text-emerald-700 bg-emerald-50 inline-flex items-center gap-1 font-mono-numbers">
              <Tag className="w-3 h-3" />
              <span>
                ₹{" "}
                {historyList
                  .reduce((sum, tx) => sum + (Number(tx.discountAmount) || 0), 0)
                  .toLocaleString("en-IN")}{" "}
                customer discount used
              </span>
            </span>
          </div>
          <p className="mt-4 text-xs text-[#64748b] max-w-xs">
            Live synced across storefronts — every completed checkout using a generated referral code updates this balance and history.
          </p>
        </div>
      </div>
    </div>
  );
}
