const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const ReferralProgram = require("../models/ReferralProgram");

const referralsFilePath = path.resolve(__dirname, "../../../shared/data/referrals.json");

const DEFAULT_STATE = {
  balance: 0,
  points: 0,
  referralPrefix: "ZS-",
  referralHandle: "YOGI",
  discountEnabled: true,
  discountType: "percent",
  discountValue: 15,
  minOrderAmount: 0,
  maxDiscountAmount: 2000,
  referrerRewardPoints: 25,
  referrerRewardCash: 25,
  customCoupons: [],
  generatedReferrals: [],
  history: [],
};

function readFileFallback() {
  try {
    if (fs.existsSync(referralsFilePath)) {
      return { ...DEFAULT_STATE, ...JSON.parse(fs.readFileSync(referralsFilePath, "utf8")) };
    }
  } catch {}
  return { ...DEFAULT_STATE };
}

function writeFileMirror(doc) {
  try {
    fs.mkdirSync(path.dirname(referralsFilePath), { recursive: true });
    fs.writeFileSync(
      referralsFilePath,
      JSON.stringify(
        {
          balance: doc.balance || 0,
          points: doc.points || 0,
          referralPrefix: doc.referralPrefix || "ZS-",
          referralHandle: doc.referralHandle || "YOGI",
          discountEnabled: doc.discountEnabled !== false,
          discountType: doc.discountType || "percent",
          discountValue: Number(doc.discountValue ?? 15),
          minOrderAmount: Number(doc.minOrderAmount ?? 0),
          maxDiscountAmount: Number(doc.maxDiscountAmount ?? 2000),
          referrerRewardPoints: Number(doc.referrerRewardPoints ?? 25),
          referrerRewardCash: Number(doc.referrerRewardCash ?? 25),
          customCoupons: doc.customCoupons || [],
          generatedReferrals: doc.generatedReferrals || [],
          history: doc.history || [],
          updatedAt: new Date().toISOString(),
        },
        null,
        2
      ),
      "utf8"
    );
  } catch {}
}

async function getOrInitProgram() {
  if (mongoose.connection.readyState !== 1) {
    return readFileFallback();
  }
  let doc = await ReferralProgram.findOne({ key: "global" });
  if (!doc) {
    const seed = readFileFallback();
    doc = await ReferralProgram.create({
      key: "global",
      balance: seed.balance || 0,
      points: seed.points || 0,
      referralPrefix: seed.referralPrefix || "ZS-",
      referralHandle: seed.referralHandle || "YOGI",
      discountEnabled: seed.discountEnabled !== false,
      discountType: seed.discountType || "percent",
      discountValue: Number(seed.discountValue ?? 15),
      minOrderAmount: Number(seed.minOrderAmount ?? 0),
      maxDiscountAmount: Number(seed.maxDiscountAmount ?? 2000),
      referrerRewardPoints: Number(seed.referrerRewardPoints ?? 25),
      referrerRewardCash: Number(seed.referrerRewardCash ?? 25),
      customCoupons: Array.isArray(seed.customCoupons) ? seed.customCoupons : [],
      generatedReferrals: Array.isArray(seed.generatedReferrals) ? seed.generatedReferrals : [],
      history: Array.isArray(seed.history) ? seed.history : [],
    });
  }
  return doc;
}

function formatResponse(doc) {
  const obj = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    balance: Number(obj.balance || 0),
    points: Number(obj.points || 0),
    referralPrefix: obj.referralPrefix || "ZS-",
    referralHandle: obj.referralHandle || "YOGI",
    discountEnabled: obj.discountEnabled !== false,
    discountType: obj.discountType || "percent",
    discountValue: Number(obj.discountValue ?? 15),
    minOrderAmount: Number(obj.minOrderAmount ?? 0),
    maxDiscountAmount: Number(obj.maxDiscountAmount ?? 2000),
    referrerRewardPoints: Number(obj.referrerRewardPoints ?? 25),
    referrerRewardCash: Number(obj.referrerRewardCash ?? 25),
    customCoupons: obj.customCoupons || [],
    generatedReferrals: obj.generatedReferrals || [],
    history: obj.history || [],
    updatedAt: obj.updatedAt ? new Date(obj.updatedAt).toISOString() : new Date().toISOString(),
  };
}

// GET /api/referrals
const getReferrals = asyncHandler(async (req, res) => {
  const doc = await getOrInitProgram();
  res.json(formatResponse(doc));
});

// POST / PUT / PATCH /api/referrals
const updateReferrals = asyncHandler(async (req, res) => {
  const ALLOWED_PATCH_FIELDS = [
    "balance",
    "points",
    "referralPrefix",
    "referralHandle",
    "discountEnabled",
    "discountType",
    "discountValue",
    "minOrderAmount",
    "maxDiscountAmount",
    "referrerRewardPoints",
    "referrerRewardCash",
    "customCoupons",
    "generatedReferrals",
    "history",
  ];

  const patch = {};
  for (const field of ALLOWED_PATCH_FIELDS) {
    if (req.body[field] !== undefined) {
      patch[field] = req.body[field];
    }
  }

  if (mongoose.connection.readyState !== 1) {
    const next = { ...readFileFallback(), ...patch, updatedAt: new Date().toISOString() };
    writeFileMirror(next);
    return res.json(next);
  }

  const doc = await getOrInitProgram();
  Object.assign(doc, patch);
  await doc.save();
  const formatted = formatResponse(doc);
  writeFileMirror(formatted);
  res.json(formatted);
});

// POST /api/referrals/validate  { code, subtotal }
const validateReferralCode = asyncHandler(async (req, res) => {
  const rawCode = String(req.body.code || "").trim().toUpperCase();
  const subtotal = Math.max(0, Number(req.body.subtotal || 0));
  if (!rawCode) {
    return res.status(400).json({ valid: false, discountAmount: 0, message: "Enter a promo or referral code" });
  }

  const state = formatResponse(await getOrInitProgram());
  const fullReferralCode = `${state.referralPrefix || ""}${state.referralHandle || ""}`.trim().toUpperCase();
  const handleOnly = String(state.referralHandle || "").trim().toUpperCase();

  const genMatch = (state.generatedReferrals || []).find(
    (g) => g && String(g.code || "").trim().toUpperCase() === rawCode
  );
  if (genMatch) {
    if (genMatch.active === false) {
      return res.json({ valid: false, discountAmount: 0, message: `Referral code ${rawCode} is currently paused` });
    }
    const maxUses = Number(genMatch.maxUses || 0);
    if (maxUses > 0 && Number(genMatch.uses || 0) >= maxUses) {
      return res.json({ valid: false, discountAmount: 0, message: `Referral code ${rawCode} has reached its usage limit` });
    }
    const minOrder = Number(genMatch.minOrderAmount || 0);
    if (subtotal < minOrder) {
      return res.json({
        valid: false,
        discountAmount: 0,
        message: `Minimum order ₹${minOrder.toLocaleString("en-IN")} required for ${rawCode}`,
      });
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
    return res.json({
      valid: discountAmount > 0,
      discountAmount,
      code: rawCode,
      label,
      isReferral: true,
      rewardPoints: Number(genMatch.rewardPoints ?? state.referrerRewardPoints ?? 25),
      message: `Referral ${rawCode} (${label}) applied!`,
    });
  }

  if (state.discountEnabled && (rawCode === fullReferralCode || (handleOnly && rawCode === handleOnly))) {
    const minOrder = Number(state.minOrderAmount || 0);
    if (subtotal < minOrder) {
      return res.json({
        valid: false,
        discountAmount: 0,
        message: `Minimum order ₹${minOrder.toLocaleString("en-IN")} required for ${fullReferralCode}`,
      });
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
    return res.json({
      valid: discountAmount > 0,
      discountAmount,
      code: fullReferralCode,
      label,
      isReferral: true,
      message: `Referral discount ${label} applied!`,
    });
  }

  return res.json({ valid: false, discountAmount: 0, message: "Invalid or inactive promo / referral code" });
});

// POST /api/referrals/redeem
const redeemReferral = asyncHandler(async (req, res) => {
  const payload = req.body || {};
  const rawCode = String(payload.code || "").trim().toUpperCase();
  const discountAmount = Math.max(0, Number(payload.discountAmount || 0));
  const subtotal = Math.max(0, Number(payload.subtotal || 0));
  const siteName = String(payload.siteName || "Storefront").slice(0, 120);

  if (mongoose.connection.readyState !== 1) {
    const cur = readFileFallback();
    const matched = (cur.generatedReferrals || []).find((g) => String(g.code || "").toUpperCase() === rawCode);
    const pts = Number(payload.rewardPoints ?? matched?.rewardPoints ?? cur.referrerRewardPoints ?? 25);
    const cash = Number(payload.rewardCash ?? matched?.rewardPoints ?? cur.referrerRewardCash ?? pts);
    const tx = {
      id: `tx_${Date.now()}`,
      date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      type: payload.type || "Website Order",
      code: rawCode,
      siteName,
      subtotal,
      discountAmount,
      points: pts,
      cashAmount: cash,
      description: payload.description || `Code ${rawCode} applied on ${siteName} (₹${discountAmount.toLocaleString("en-IN")} off)`,
    };
    const next = {
      ...cur,
      points: (Number(cur.points) || 0) + pts,
      balance: Number(((Number(cur.balance) || 0) + cash).toFixed(2)),
      generatedReferrals: matched
        ? cur.generatedReferrals.map((g) =>
            g.id === matched.id
              ? {
                  ...g,
                  uses: (Number(g.uses) || 0) + 1,
                  totalDiscountGiven: Number(((Number(g.totalDiscountGiven) || 0) + discountAmount).toFixed(2)),
                  lastUsedAt: new Date().toISOString(),
                }
              : g
          )
        : cur.generatedReferrals,
      history: [tx, ...(cur.history || [])],
    };
    writeFileMirror(next);
    return res.json(next);
  }

  const doc = await getOrInitProgram();
  const matched = (doc.generatedReferrals || []).find((g) => String(g.code || "").toUpperCase() === rawCode);
  const earnedPts = Number(payload.rewardPoints ?? matched?.rewardPoints ?? doc.referrerRewardPoints ?? 25);
  const earnedCash = Number(payload.rewardCash ?? matched?.rewardPoints ?? doc.referrerRewardCash ?? earnedPts);

  if (matched) {
    matched.uses = (Number(matched.uses) || 0) + 1;
    matched.totalDiscountGiven = Number(((Number(matched.totalDiscountGiven) || 0) + discountAmount).toFixed(2));
    matched.lastUsedAt = new Date().toISOString();
  }

  doc.points = (Number(doc.points) || 0) + earnedPts;
  doc.balance = Number(((Number(doc.balance) || 0) + earnedCash).toFixed(2));
  doc.history.unshift({
    id: `tx_${Date.now()}`,
    date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
    type: payload.type || "Website Order",
    code: rawCode,
    siteName,
    subtotal,
    discountAmount,
    points: earnedPts,
    cashAmount: earnedCash,
    description:
      payload.description ||
      `Code ${rawCode || `${doc.referralPrefix}${doc.referralHandle}`} applied on ${siteName} (₹${discountAmount.toLocaleString("en-IN")} off)`,
  });

  await doc.save();
  const formatted = formatResponse(doc);
  writeFileMirror(formatted);
  res.json(formatted);
});

module.exports = {
  getReferrals,
  updateReferrals,
  validateReferralCode,
  redeemReferral,
};

