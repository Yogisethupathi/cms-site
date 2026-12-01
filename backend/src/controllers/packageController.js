const crypto = require("crypto");
const asyncHandler = require("express-async-handler");
const Site = require("../models/Site");
const Product = require("../models/Product");
const ProductPackageTransaction = require("../models/ProductPackageTransaction");
const { findOwnedSite } = require("../services/publishService");
const {
  PRICING_TIERS,
  getNextTier,
  getTierByLimit,
  getTierByName,
  calculateUpgradePrice,
} = require("../config/pricingTiers");

const fail = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};

async function ownedSite(req, res, idOrClient) {
  if (req.user?._id) {
    const s = await findOwnedSite(req.user._id, idOrClient);
    if (s) return s;
  }
  let site = null;
  if (idOrClient && mongoose.Types.ObjectId.isValid(idOrClient)) {
    site = await Site.findById(idOrClient);
  }
  if (!site && idOrClient) {
    site = await Site.findOne({ clientId: String(idOrClient) });
  }
  if (!site && idOrClient) {
    site = await Site.findOne({ slug: String(idOrClient) });
  }
  if (!site) {
    site = await Site.findOne();
  }
  if (!site) fail(res, 404, "Site not found");
  return site;
}

// GET /api/packages/status/:siteId
const getPackageStatus = asyncHandler(async (req, res) => {
  const site = await ownedSite(req, res, req.params.siteId);
  const activeCount = await Product.countDocuments({ site: site._id, status: { $ne: "draft" } });
  const totalCount = await Product.countDocuments({ site: site._id });
  const purchasedLimit = site.productLimit || 49;
  const totalPaid = site.productPackagePaid || 0;
  const currentTier = site.productTier || "free";
  const remainingSlots = Math.max(0, purchasedLimit - activeCount);

  const availableUpgrades = PRICING_TIERS.filter((t) => t.limit > purchasedLimit).map((t) => ({
    ...t,
    differentialPrice: calculateUpgradePrice(totalPaid, t.price),
    alreadyPaid: totalPaid,
  }));

  const transactions = await ProductPackageTransaction.find({ site: site._id })
    .sort({ createdAt: -1 })
    .limit(30)
    .lean();

  res.json({
    success: true,
    siteId: site._id,
    siteClientId: site.clientId,
    usage: {
      activeProducts: activeCount,
      totalProducts: totalCount,
      purchasedLimit,
      remainingSlots,
      currentTier,
      totalPaid,
      isLimitReached: activeCount >= purchasedLimit,
    },
    tiers: PRICING_TIERS,
    availableUpgrades,
    transactions,
  });
});

// POST /api/packages/checkout/:siteId  { targetTier or targetLimit }
const checkoutPackage = asyncHandler(async (req, res) => {
  const site = await ownedSite(req, res, req.params.siteId);
  const { targetTier: requestedTier, targetLimit: requestedLimit } = req.body;

  let target = null;
  if (requestedTier) target = getTierByName(requestedTier);
  else if (requestedLimit) target = getTierByLimit(requestedLimit);

  if (!target) {
    fail(res, 400, "Invalid target package tier or limit specified");
  }

  const currentLimit = site.productLimit || 49;
  if (target.limit <= currentLimit) {
    fail(res, 400, `Your store is already at or above ${target.limit} products limit`);
  }

  const totalPaid = site.productPackagePaid || 0;
  const amountCharged = calculateUpgradePrice(totalPaid, target.price);

  const txnId = `PKGTXN_${Date.now()}_${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
  const transaction = await ProductPackageTransaction.create({
    site: site._id,
    siteClientId: site.clientId,
    userId: req.user._id,
    transactionId: txnId,
    targetTier: target.tier,
    targetLimit: target.limit,
    previousLimit: currentLimit,
    packagePrice: target.price,
    creditApplied: totalPaid,
    amountCharged,
    currency: "INR",
    paymentStatus: amountCharged === 0 ? "verified" : "pending",
    verifiedAt: amountCharged === 0 ? new Date() : null,
  });

  // If differential price is 0 (already fully covered), upgrade immediately
  if (amountCharged === 0) {
    site.productLimit = target.limit;
    site.productTier = target.tier;
    await site.save();

    return res.status(200).json({
      success: true,
      instantUpgrade: true,
      message: "Package upgraded with existing credits!",
      newLimit: site.productLimit,
      newTier: site.productTier,
      transaction,
    });
  }

  res.status(201).json({
    success: true,
    transactionId: txnId,
    amountCharged,
    currency: "INR",
    targetLimit: target.limit,
    targetTier: target.tier,
    packagePrice: target.price,
    creditApplied: totalPaid,
  });
});

// POST /api/packages/verify/:siteId  { transactionId, paymentMethod, paymentReference, status }
const verifyPackagePayment = asyncHandler(async (req, res) => {
  const site = await ownedSite(req, res, req.params.siteId);
  const { transactionId, paymentMethod = "online", paymentReference, status = "success" } = req.body;

  if (!transactionId) fail(res, 400, "Transaction ID is required");

  const txn = await ProductPackageTransaction.findOne({
    transactionId,
    site: site._id,
  });

  if (!txn) fail(res, 404, "Transaction not found");

  if (txn.paymentStatus === "verified") {
    return res.json({
      success: true,
      alreadyVerified: true,
      newLimit: site.productLimit,
      newTier: site.productTier,
    });
  }

  if (status === "failed" || status === "cancelled") {
    txn.paymentStatus = status;
    txn.failureReason = req.body.reason || "Payment was rejected or cancelled";
    await txn.save();
    return res.status(400).json({
      success: false,
      message: `Payment ${status}. Product limit was not increased.`,
      transaction: txn,
    });
  }

  // Verify and unlock
  txn.paymentStatus = "verified";
  txn.verifiedAt = new Date();
  txn.paymentMethod = paymentMethod;
  txn.gatewayReference = paymentReference || `MOCK_REF_${Date.now()}`;
  await txn.save();

  // Atomically update site productLimit and tier
  site.productLimit = Math.max(site.productLimit || 49, txn.targetLimit);
  site.productTier = txn.targetTier;
  site.productPackagePaid = (site.productPackagePaid || 0) + txn.amountCharged;
  await site.save();

  const activeCount = await Product.countDocuments({ site: site._id, status: { $ne: "draft" } });
  const remainingSlots = Math.max(0, site.productLimit - activeCount);

  res.json({
    success: true,
    message: `Payment successfully verified! Your store is now upgraded to ${site.productLimit} products.`,
    newLimit: site.productLimit,
    newTier: site.productTier,
    totalPaid: site.productPackagePaid,
    remainingSlots,
    transaction: txn,
  });
});

module.exports = {
  getPackageStatus,
  checkoutPackage,
  verifyPackagePayment,
};

