const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const Site = require("../models/Site");
const Coupon = require("../models/Coupon");
const { findOwnedSite } = require("../services/publishService");
const { evaluate } = require("../services/couponService");
const { clamp } = require("../utils/validators");

const TYPES = ["percent", "fixed", "free_delivery"];
const fail = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};
const dateOrNull = (v) => (v === null || v === "" ? null : !Number.isNaN(new Date(v).getTime()) ? new Date(v) : undefined);

async function readFields(req, res, partial) {
  const b = req.body || {};
  const out = {};
  if (!partial || b.code !== undefined) {
    const code = clamp(b.code, 40).toUpperCase().replace(/\s+/g, "");
    if (!/^[A-Z0-9_-]{3,40}$/.test(code)) fail(res, 400, "Code must be 3-40 letters, numbers, - or _");
    out.code = code;
  }
  if (!partial || b.type !== undefined) {
    if (!TYPES.includes(b.type)) fail(res, 400, `type must be one of: ${TYPES.join(", ")}`);
    out.type = b.type;
  }
  const type = out.type || b.type;
  if (b.value !== undefined || (!partial && type !== "free_delivery")) {
    const v = Number(b.value);
    if (type !== "free_delivery" && !(v > 0)) fail(res, 400, "value must be greater than 0");
    if (type === "percent" && v > 100) fail(res, 400, "A percent coupon can't exceed 100");
    out.value = type === "free_delivery" ? 0 : v;
  }
  if (b.description !== undefined) out.description = clamp(b.description, 200);
  if (b.minSubtotal !== undefined) out.minSubtotal = Math.max(0, Number(b.minSubtotal) || 0);
  if (b.maxDiscount !== undefined) out.maxDiscount = b.maxDiscount === null ? null : Math.max(0, Number(b.maxDiscount) || 0);
  if (b.usageLimit !== undefined) out.usageLimit = b.usageLimit === null ? null : Math.max(1, parseInt(b.usageLimit, 10) || 1);
  if (b.perCustomerLimit !== undefined) out.perCustomerLimit = b.perCustomerLimit === null ? null : Math.max(1, parseInt(b.perCustomerLimit, 10) || 1);
  for (const k of ["startsAt", "expiresAt"]) {
    if (b[k] !== undefined) {
      const d = dateOrNull(b[k]);
      if (d === undefined) fail(res, 400, `${k} is not a valid date`);
      out[k] = d;
    }
  }
  if (b.active !== undefined) out.active = Boolean(b.active);
  return out;
}

// GET /api/coupons?siteId=
const list = asyncHandler(async (req, res) => {
  const filter = { owner: req.user._id };
  if (req.query.siteId) {
    const site = await findOwnedSite(req.user._id, String(req.query.siteId));
    filter.siteClientId = { $in: ["", site ? site.clientId : "__none__"] };
  }
  const coupons = await Coupon.find(filter).sort({ createdAt: -1 }).lean();
  res.json({ success: true, count: coupons.length, coupons });
});

// POST /api/coupons   { siteId? (omit = all my sites), code, type, value, ... }
const create = asyncHandler(async (req, res) => {
  let siteClientId = "";
  if (req.body.siteId) {
    const site = await findOwnedSite(req.user._id, String(req.body.siteId));
    if (!site) fail(res, 404, "Site not found");
    siteClientId = site.clientId;
  }
  const f = await readFields(req, res, false);
  if (await Coupon.exists({ owner: req.user._id, siteClientId, code: f.code })) fail(res, 409, "You already have a coupon with that code");
  const c = await Coupon.create({ ...f, owner: req.user._id, siteClientId });
  res.status(201).json({ success: true, coupon: c });
});

async function owned(req, res) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) fail(res, 404, "Coupon not found");
  const c = await Coupon.findOne({ _id: req.params.id, owner: req.user._id });
  if (!c) fail(res, 404, "Coupon not found");
  return c;
}

// PATCH /api/coupons/:id
const update = asyncHandler(async (req, res) => {
  const c = await owned(req, res);
  const f = await readFields({ body: { type: c.type, ...req.body } }, res, true);
  if (f.code && f.code !== c.code && (await Coupon.exists({ owner: c.owner, siteClientId: c.siteClientId, code: f.code, _id: { $ne: c._id } }))) {
    fail(res, 409, "You already have a coupon with that code");
  }
  c.set(f);
  await c.save();
  res.json({ success: true, coupon: c });
});

// DELETE /api/coupons/:id
const remove = asyncHandler(async (req, res) => {
  const c = await owned(req, res);
  await c.deleteOne();
  res.json({ success: true, message: "Coupon deleted" });
});

// POST /api/public/coupons/:siteId/validate   { code, subtotal, deliveryFee?, email?, phone? }
const validatePublic = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.siteId)) fail(res, 404, "Site not found");
  const site = await Site.findOne({ _id: req.params.siteId, isTrashed: false }).select("owner clientId");
  if (!site) fail(res, 404, "Site not found");
  const b = req.body || {};
  const subtotal = Number(b.subtotal);
  if (!(subtotal >= 0)) fail(res, 400, "subtotal is required");
  try {
    const r = await evaluate({ owner: site.owner, siteClientId: site.clientId, code: b.code, subtotal, deliveryFee: Number(b.deliveryFee) || 0, email: b.email, phone: b.phone });
    res.json({ success: true, valid: true, code: r.coupon.code, description: r.coupon.description, discount: r.discount, freeDelivery: r.freeDelivery });
  } catch (err) {
    if (err.statusCode === 400) return res.json({ success: true, valid: false, message: err.message });
    throw err;
  }
});

module.exports = { list, create, update, remove, validatePublic };