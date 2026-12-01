const Coupon = require("../models/Coupon");
const Order = require("../models/Order");

const round2 = (n) => Math.round(n * 100) / 100;

class CouponError extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 400;
  }
}

/**
 * Finds a usable coupon and works out the discount. Throws CouponError with a customer-friendly
 * message. Does NOT consume a use — call redeem() once the order is really created.
 */
async function evaluate({ owner, siteClientId, code, subtotal, deliveryFee = 0, email = "", phone = "" }) {
  const clean = String(code || "").trim().toUpperCase();
  if (!clean) throw new CouponError("Enter a coupon code");

  const candidates = await Coupon.find({ owner, code: clean, siteClientId: { $in: ["", String(siteClientId)] } });
  const coupon = candidates.find((c) => c.siteClientId === String(siteClientId)) || candidates[0];
  if (!coupon || !coupon.active) throw new CouponError("That coupon code is not valid");

  const now = new Date();
  if (coupon.startsAt && now < coupon.startsAt) throw new CouponError("This coupon is not active yet");
  if (coupon.expiresAt && now > coupon.expiresAt) throw new CouponError("This coupon has expired");
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new CouponError("This coupon has been fully redeemed");
  if (subtotal < coupon.minSubtotal) throw new CouponError(`Add items worth ₹${coupon.minSubtotal} or more to use this coupon`);

  if (coupon.perCustomerLimit && (email || phone)) {
    const who = [];
    if (email) who.push({ "customer.email": String(email).toLowerCase() });
    if (phone) who.push({ "customer.phone": String(phone) });
    const used = await Order.countDocuments({ couponId: coupon._id, status: { $ne: "cancelled" }, $or: who });
    if (used >= coupon.perCustomerLimit) throw new CouponError("You have already used this coupon");
  }

  let discount = 0;
  let freeDelivery = false;
  if (coupon.type === "percent") {
    discount = round2((subtotal * Math.min(100, coupon.value)) / 100);
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  } else if (coupon.type === "fixed") {
    discount = Math.min(coupon.value, subtotal);
  } else if (coupon.type === "free_delivery") {
    freeDelivery = true;
    discount = 0;
  }
  return { coupon, discount: round2(discount), freeDelivery, deliveryFee: freeDelivery ? 0 : deliveryFee };
}

/** Atomically uses one redemption. Returns false if the limit was reached in the meantime. */
async function redeem(coupon) {
  const filter = { _id: coupon._id };
  if (coupon.usageLimit) filter.usedCount = { $lt: coupon.usageLimit };
  const out = await Coupon.updateOne(filter, { $inc: { usedCount: 1 } });
  return (out.modifiedCount ?? out.nModified ?? 0) > 0;
}

async function release(couponId) {
  if (!couponId) return;
  await Coupon.updateOne({ _id: couponId, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } });
}

module.exports = { evaluate, redeem, release, CouponError };