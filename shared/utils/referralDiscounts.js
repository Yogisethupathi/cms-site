// ─────────────────────────────────────────────────────────────────────────────
// Referral Rewards & Ecommerce Discount Synchronization Service
// Persists permanently in MongoDB via Express /api/referrals
// ─────────────────────────────────────────────────────────────────────────────
import { apiGet, apiPost } from "./apiClient.js";

export const REFERRAL_STORAGE_KEY = "marqwon_referral_rewards_state";
export const REFERRAL_EVENT_NAME = "marqwon_referral_rewards_updated";

export const DEFAULT_REFERRAL_CONFIG = {
  balance: 0,
  points: 0,
  referralPrefix: "ZS-",
  referralHandle: "YOGI",
  discountEnabled: true,
  discountType: "percent", // "percent" | "fixed"
  discountValue: 15,
  minOrderAmount: 0,
  maxDiscountAmount: 2000,
  referrerRewardPoints: 25,
  referrerRewardCash: 25,
  customCoupons: [],
  generatedReferrals: [],
  history: [],
};

export const REFERRAL_EARN_TIERS = [
  { id: "welcome", name: "Welcome", period: "1 Month", price: 199, pts: 25 },
  { id: "starter_3m", name: "Starter Plan", period: "3 Months", price: 699, pts: 75 },
  { id: "starter_1y", name: "Starter Plan", period: "1 Year", price: 1999, pts: 150 },
  { id: "intermediate_1y", name: "Intermediate", period: "1 Year", price: 3299, pts: 250 },
  { id: "professional_1y", name: "Professional", period: "1 Year", price: 4299, pts: 500 },
];

let memoryReferralState = { ...DEFAULT_REFERRAL_CONFIG };

export function getCachedReferralState() {
  return memoryReferralState;
}

export function setCachedReferralState(state) {
  memoryReferralState = { ...DEFAULT_REFERRAL_CONFIG, ...(state || {}) };
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(REFERRAL_EVENT_NAME, { detail: memoryReferralState }));
  }
}

export async function fetchReferralState() {
  try {
    const remote = await apiGet("/api/referrals");
    if (remote && typeof remote === "object") {
      const merged = { ...DEFAULT_REFERRAL_CONFIG, ...remote };
      setCachedReferralState(merged);
      return merged;
    }
  } catch (err) {
    console.warn("[referralDiscounts] Failed loading referral state:", err.message);
  }
  return getCachedReferralState();
}

export async function saveReferralState(patch) {
  const cur = getCachedReferralState();
  const optimistic = { ...cur, ...patch, updatedAt: new Date().toISOString() };
  setCachedReferralState(optimistic);

  const remote = await apiPost("/api/referrals", patch);
  if (remote && typeof remote === "object") {
    const merged = { ...DEFAULT_REFERRAL_CONFIG, ...remote };
    setCachedReferralState(merged);
    return merged;
  }
  return optimistic;
}

export async function recordReferralUsage({ code, subtotal = 0, discountAmount = 0, siteName = "Storefront", rewardPoints, rewardCash, description, type }) {
  const payload = { code, subtotal, discountAmount, siteName, rewardPoints, rewardCash, description, type };
  const remote = await apiPost("/api/referrals/redeem", payload);
  if (remote && typeof remote === "object") {
    const merged = { ...DEFAULT_REFERRAL_CONFIG, ...remote };
    setCachedReferralState(merged);
    return merged;
  }
  return getCachedReferralState();
}

export function generateRandomReferralHandle(length = 6) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

/**
 * Evaluates a promo or referral code against generated referrals, Admin primary code, custom coupons, and store-native promos.
 */
export function evaluatePromoDiscount(rawCode, subtotal, referralState = null, storeBuiltInCodes = []) {
  const code = String(rawCode || "").trim().toUpperCase();
  if (!code) return { valid: false, discountAmount: 0, message: "Enter a promo or referral code" };

  const state = referralState || getCachedReferralState();
  const fullReferralCode = `${state.referralPrefix || ""}${state.referralHandle || ""}`.trim().toUpperCase();
  const handleOnly = String(state.referralHandle || "").trim().toUpperCase();

  // 1. Check Generated Referrals
  const generatedList = Array.isArray(state.generatedReferrals) ? state.generatedReferrals : [];
  const genMatch = generatedList.find(
    (g) => g && String(g.code || "").trim().toUpperCase() === code
  );
  if (genMatch) {
    if (genMatch.active === false) {
      return { valid: false, discountAmount: 0, message: `Referral code ${code} is currently paused` };
    }
    const maxUses = Number(genMatch.maxUses || 0);
    if (maxUses > 0 && Number(genMatch.uses || 0) >= maxUses) {
      return { valid: false, discountAmount: 0, message: `Referral code ${code} has reached its usage limit` };
    }
    const minOrder = Number(genMatch.minOrderAmount || 0);
    if (subtotal < minOrder) {
      return {
        valid: false,
        discountAmount: 0,
        message: `Minimum order ₹${minOrder.toLocaleString("en-IN")} required for ${code}`,
      };
    }
    let discountAmount = 0;
    if (genMatch.discountType === "fixed") {
      discountAmount = Math.min(subtotal, Math.max(0, Number(genMatch.discountValue) || 0));
    } else {
      const pct = Math.min(100, Math.max(0, Number(genMatch.discountValue) || 0));
      discountAmount = Math.round((subtotal * pct) / 100);
      if (genMatch.maxDiscountAmount && Number(genMatch.maxDiscountAmount) > 0) {
        discountAmount = Math.min(discountAmount, Number(genMatch.maxDiscountAmount));
      }
    }
    const label =
      genMatch.discountType === "fixed"
        ? `₹${Number(genMatch.discountValue || 0).toLocaleString("en-IN")} OFF`
        : `${Number(genMatch.discountValue || 0)}% OFF`;
    return {
      valid: discountAmount > 0,
      discountAmount,
      code,
      label,
      isReferral: true,
      rewardPoints: Number(genMatch.rewardPoints ?? state.referrerRewardPoints ?? 25),
      message: `Referral ${code} (${label}) applied!`,
    };
  }

  // 2. Check Admin Primary Referral Code
  if (state.discountEnabled && (code === fullReferralCode || (handleOnly && code === handleOnly))) {
    const minOrder = Number(state.minOrderAmount || 0);
    if (subtotal < minOrder) {
      return {
        valid: false,
        discountAmount: 0,
        message: `Minimum order ₹${minOrder.toLocaleString("en-IN")} required for ${fullReferralCode}`,
      };
    }
    let discountAmount = 0;
    if (state.discountType === "fixed") {
      discountAmount = Math.min(subtotal, Math.max(0, Number(state.discountValue) || 0));
    } else {
      const pct = Math.min(100, Math.max(0, Number(state.discountValue) || 0));
      discountAmount = Math.round((subtotal * pct) / 100);
      if (state.maxDiscountAmount && Number(state.maxDiscountAmount) > 0) {
        discountAmount = Math.min(discountAmount, Number(state.maxDiscountAmount));
      }
    }
    const label =
      state.discountType === "fixed"
        ? `₹${Number(state.discountValue || 0).toLocaleString("en-IN")} OFF`
        : `${Number(state.discountValue || 0)}% OFF`;
    return {
      valid: discountAmount > 0,
      discountAmount,
      code: fullReferralCode,
      label,
      isReferral: true,
      message: `Referral discount ${label} applied!`,
    };
  }

  // 2. Check Admin custom coupon list
  const customList = Array.isArray(state.customCoupons) ? state.customCoupons : [];
  const customMatch = customList.find(
    (c) => c && c.active !== false && String(c.code || "").trim().toUpperCase() === code
  );
  if (customMatch) {
    const minOrder = Number(customMatch.minOrderAmount || 0);
    if (subtotal < minOrder) {
      return {
        valid: false,
        discountAmount: 0,
        message: `Minimum order ₹${minOrder.toLocaleString("en-IN")} required`,
      };
    }
    const discountAmount =
      customMatch.type === "fixed"
        ? Math.min(subtotal, Math.max(0, Number(customMatch.value) || 0))
        : Math.round((subtotal * Math.min(100, Math.max(0, Number(customMatch.value) || 0))) / 100);
    const label = customMatch.type === "fixed" ? `₹${customMatch.value} OFF` : `${customMatch.value}% OFF`;
    return {
      valid: discountAmount > 0,
      discountAmount,
      code,
      label,
      isReferral: true,
      message: `Coupon ${code} (${label}) applied!`,
    };
  }

  // 3. Check store-native default promo codes
  if (storeBuiltInCodes.includes(code)) {
    const pct = code === "ROYAL20" ? 20 : 10;
    const discountAmount = Math.round((subtotal * pct) / 100);
    return {
      valid: true,
      discountAmount,
      code,
      label: `${pct}% OFF`,
      isReferral: false,
      message: `Promo ${code} (${pct}% OFF) applied!`,
    };
  }

  return { valid: false, discountAmount: 0, message: "Invalid or inactive promo / referral code" };
}

export function getReferralCodeFromUrl() {
  if (typeof window === "undefined") return "";
  try {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref") || "";
    if (ref) {
      sessionStorage.setItem("marqwon_active_ref_code", ref.toUpperCase());
      return ref.toUpperCase();
    }
    return sessionStorage.getItem("marqwon_active_ref_code") || "";
  } catch {
    return "";
  }
}

