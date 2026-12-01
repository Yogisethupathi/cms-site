const crypto = require("crypto");
const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const Site = require("../models/Site");
const User = require("../models/User");
const Order = require("../models/Order");
const Product = require("../models/Product");
const CMSWebsite = require("../models/CMSWebsite");
const CMSOrder = require("../models/CMSOrder");
const Customer = require("../models/Customer");
const Inventory = require("../models/Inventory");
const coupons = require("../services/couponService");
const { notify } = require("../services/notifier");
const payments = require("../services/payments");
const { sendMail, escapeHtml } = require("../services/mailer");
const { EMAIL_RE, clamp, HttpError, assertValidId } = require("../utils/validators");

const STATUSES = Order.STATUSES || ["placed", "confirmed", "preparing", "shipped", "delivered", "cancelled"];
const PAY_STATUSES = ["pending", "paid", "failed", "refunded"];
const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const money = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
const fail = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};
const orderNumber = () =>
  `ORD-${Date.now().toString(36).toUpperCase()}${crypto.randomBytes(2).toString("hex").toUpperCase()}`;

function sendOrderEmails(site, owner, order) {
  const lines = order.items
    .map((i) => `  ${i.qty} x ${i.name}${i.variant ? ` (${i.variant})` : ""} — ${money(i.price * i.qty)}`)
    .join("\n");
  const body = `Order ${order.orderNumber}\n\n${lines}\n\nSubtotal: ${money(order.subtotal)}\nTax: ${money(order.tax)}\nDelivery: ${money(order.deliveryFee)}\nTotal: ${money(order.total)}\nPayment: ${order.paymentMethod === "cod" ? "Cash on delivery" : "Online"}`;
  if (order.customer && order.customer.email) {
    sendMail({
      to: order.customer.email,
      subject: `Your order ${order.orderNumber} at ${site.title}`,
      text: `Thank you for your order, ${order.customer.name || ""}!\n\n${body}`,
      html: `<p>Thank you for your order${order.customer.name ? `, ${escapeHtml(order.customer.name)}` : ""}!</p><pre>${escapeHtml(body)}</pre>`,
    });
  }
  if (owner && owner.email) {
    sendMail({
      to: owner.email,
      subject: `New order ${order.orderNumber} — ${money(order.total)}`,
      text: `${site.title} received a new order.\n\nCustomer: ${order.customer.name} ${order.customer.phone} ${order.customer.email}\nAddress: ${order.customer.address}\n\n${body}`,
      html: `<p><b>${escapeHtml(site.title)}</b> received a new order.</p><pre>${escapeHtml(`Customer: ${order.customer.name} ${order.customer.phone} ${order.customer.email}\nAddress: ${order.customer.address}\n\n${body}`)}</pre>`,
    });
  }
}

// POST /api/public/orders/:siteId or POST /api/orders (no auth required)
const placeOrder = asyncHandler(async (req, res) => {
  const siteId = String(req.params.siteId || req.body?.siteId || req.body?.siteClientId || "global").trim();
  const isMongo = mongoose.Types.ObjectId.isValid(siteId);
  let site = await Site.findOne({
    ...(isMongo ? { _id: siteId } : { $or: [{ clientId: siteId }, { legacyId: siteId }, { subdomain: siteId.toLowerCase() }] }),
    isTrashed: false,
  }).select("owner clientId _id title strictPricing subdomain");

  if (!site) {
    const cmsWeb = await CMSWebsite.findOne({
      $or: [
        ...(isMongo ? [{ _id: siteId }] : []),
        { externalId: siteId },
        { domain: new RegExp(`^${escapeRe(siteId)}`, "i") },
        { name: new RegExp(escapeRe(siteId), "i") },
      ],
    });
    if (cmsWeb) {
      site = {
        _id: cmsWeb._id,
        clientId: cmsWeb.externalId || String(cmsWeb._id),
        title: cmsWeb.name || req.body?.siteName || "Online Store",
        strictPricing: false,
        subdomain: cmsWeb.domain ? cmsWeb.domain.split(".")[0] : "store",
        owner: null,
      };
    } else {
      site = {
        _id: new mongoose.Types.ObjectId(),
        clientId: siteId || "store-client",
        title: req.body?.siteName || "Online Store",
        strictPricing: false,
        subdomain: "store",
        owner: null,
      };
    }
  }

  const b = req.body || {};
  if (!Array.isArray(b.items) || b.items.length === 0 || b.items.length > 100) {
    fail(res, 400, "An order needs between 1 and 100 items");
  }

  const wanted = b.items.map((i) => ({
    productId: i && i.productId && mongoose.Types.ObjectId.isValid(i.productId) ? i.productId : null,
    name: clamp(i && i.name, 200) || "Item",
    price: Math.max(0, Number(i && i.price) || 0),
    qty: Math.min(100, Math.max(1, parseInt(i && i.qty, 10) || 1)),
    variant: clamp(i && i.variant, 80),
    image: clamp(i && i.image, 500),
  }));

  if (site.strictPricing && wanted.some((i) => !i.productId)) {
    fail(res, 400, "All items must come from this store's product catalog");
  }

  const pids = wanted.map((w) => w.productId).filter(Boolean);
  const products = pids.length
    ? await Product.find({ _id: { $in: pids }, site: site._id, active: true }).lean()
    : [];
  const prodMap = new Map(products.map((p) => [String(p._id), p]));

  for (const item of wanted) {
    if (item.productId) {
      const p = prodMap.get(String(item.productId));
      if (!p) fail(res, 400, `Product not available: ${item.name}`);
      item.price = p.price;
      item.name = p.title;
      if (typeof p.inventory === "number" && p.inventory < item.qty) {
        fail(res, 400, `Only ${p.inventory} in stock for "${p.title}"`);
      }
    }
  }

  const subtotal = wanted.reduce((sum, i) => sum + i.price * i.qty, 0);

  let discount = 0;
  let appliedCoupon = null;
  if (b.couponCode) {
    const check = await coupons.validate({
      owner: site.owner,
      siteClientId: site.clientId,
      code: b.couponCode,
      subtotal,
    });
    if (!check.valid) fail(res, 400, check.message);
    discount = check.discount;
    appliedCoupon = check.coupon;
  }

  const taxRate = typeof b.taxRate === "number" ? Math.max(0, Math.min(1, b.taxRate)) : 0.05;
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * taxRate);
  const deliveryFee = Math.max(0, Number(b.deliveryFee) || 0);
  const total = taxable + tax + deliveryFee;

  const paymentMethod = b.paymentMethod === "online" ? "online" : "cod";
  const customer = {
    name: clamp(b.customer && b.customer.name, 120) || "Store Customer",
    email: clamp(b.customer && b.customer.email, 120).toLowerCase() || "shopper@store.local",
    phone: clamp(b.customer && b.customer.phone, 40) || "",
    address: clamp(b.customer && b.customer.address, 500) || "",
  };

  let resolvedOwner = site.owner;
  if (!resolvedOwner || !mongoose.Types.ObjectId.isValid(resolvedOwner)) {
    const adminUser = await User.findOne({ role: { $in: ["super_admin", "admin"] } });
    resolvedOwner = adminUser ? adminUser._id : (req.user?._id || new mongoose.Types.ObjectId());
  }
  let resolvedSiteId = site._id;
  if (!resolvedSiteId || !mongoose.Types.ObjectId.isValid(resolvedSiteId)) {
    const anySite = await Site.findOne({ isTrashed: false }).select("_id");
    resolvedSiteId = anySite ? anySite._id : new mongoose.Types.ObjectId();
  }

  const order = await Order.create({
    owner: resolvedOwner,
    site: resolvedSiteId,
    siteClientId: site.clientId || String(resolvedSiteId),
    orderNumber: orderNumber(),
    items: wanted,
    customer,
    orderType: b.orderType === "delivery" ? "delivery" : "dine_in",
    subtotal,
    discount,
    promoCode: appliedCoupon ? appliedCoupon.code : "",
    tax,
    deliveryFee,
    total,
    paymentMethod,
    paymentStatus: "pending",
    status: "placed",
    statusHistory: [{ status: "placed" }],
    notes: clamp(b.notes, 500),
  });

  if (appliedCoupon) {
    await coupons.recordUse(appliedCoupon._id);
  }

  for (const item of wanted) {
    if (item.productId) {
      await Product.updateOne(
        { _id: item.productId, inventory: { $ne: null } },
        { $inc: { inventory: -item.qty } }
      );
    }
  }

  // Multi-Tenant Synchronizations: CMSWebsite, CMSOrder, Customer, and Inventory
  try {
    const cmsSite = await CMSWebsite.findOne({
      $or: [
        { externalId: site.clientId },
        ...(site.subdomain ? [{ domain: new RegExp(`^${escapeRe(site.subdomain)}`, "i") }] : []),
        { name: site.title },
      ],
    });

    await CMSOrder.create({
      orderId: order.orderNumber,
      websiteId: cmsSite ? cmsSite._id : undefined,
      websiteExternalId: site.clientId || String(site._id),
      websiteName: site.title || req.body?.siteName || "Online Store",
      customerName: customer.name || "Store Customer",
      customerEmail: customer.email || "",
      customerPhone: customer.phone || "",
      totalAmount: total,
      currency: "INR",
      paymentMethod: paymentMethod === "online" ? "Online Payment" : "Cash on Delivery",
      paymentStatus: paymentMethod === "online" ? "paid" : "pending",
      fulfillmentStatus: "processing",
      items: wanted.map((w) => ({
        name: w.name,
        quantity: w.qty,
        price: w.price,
        sku: w.variant || "",
        category: "Products",
        image: w.image || "",
      })),
      deliveryAddress: customer.address || "",
      orderDate: new Date(),
    });

    if (cmsSite) {
      cmsSite.ordersCount = (cmsSite.ordersCount || 0) + 1;
      cmsSite.lastSyncAt = new Date();
      await cmsSite.save();
    }
  } catch (err) {
    console.warn("CMSOrder synchronization notice:", err.message);
  }

  if (customer.email) {
    try {
      const existingCustomer = await Customer.findOne({
        siteClientId: site.clientId || String(site._id),
        email: customer.email,
      });

      if (existingCustomer) {
        existingCustomer.ordersCount = (existingCustomer.ordersCount || 0) + 1;
        if (customer.name && (!existingCustomer.name || existingCustomer.name === "Store Customer")) {
          existingCustomer.name = customer.name;
        }
        if (customer.phone && !existingCustomer.phone) {
          existingCustomer.phone = customer.phone;
        }
        if (customer.address) {
          const addrs = Array.isArray(existingCustomer.addresses) ? existingCustomer.addresses : [];
          if (!addrs.includes(customer.address)) addrs.push(customer.address);
          existingCustomer.addresses = addrs;
        }
        await existingCustomer.save();
      } else {
        await Customer.create({
          customerId: `cust_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`,
          siteClientId: site.clientId || String(site._id),
          siteName: site.title,
          domain: site.subdomain ? `${site.subdomain}.marqwon.app` : "",
          name: customer.name || "Store Customer",
          email: customer.email,
          phone: customer.phone || "",
          tier: "Store Customer",
          status: "active",
          addresses: customer.address ? [customer.address] : [],
          ordersCount: 1,
          totalSpend: `₹${Number(total).toLocaleString("en-IN")}`,
          joinedDate: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
        });
      }
    } catch (err) {
      console.warn("Customer details synchronization notice:", err.message);
    }
  }

  try {
    for (const item of wanted) {
      await Inventory.updateOne(
        {
          websiteId: { $in: [site.clientId, String(site._id), site.subdomain].filter(Boolean) },
          $or: [
            ...(item.productId ? [{ externalId: String(item.productId) }] : []),
            { name: item.name },
          ],
        },
        { $inc: { stock: -item.qty } }
      );
    }
  } catch (err) {
    console.warn("Inventory decrement notice:", err.message);
  }

  if (site.owner) {
    try {
      const owner = await User.findById(site.owner).select("name email");
      await notify({
        user: site.owner,
        type: "order",
        title: `New order: ${order.orderNumber}`,
        message: `${customer.name || "A visitor"} placed an order for ${money(total)}.`,
        link: `/#orders?order=${order._id}`,
        meta: { orderId: order._id, total },
      }).catch(() => {});
      try {
        const ownerUser = resolvedOwner ? await User.findById(resolvedOwner).select("name email") : null;
        if (ownerUser) {
          sendOrderEmails(site, ownerUser, order);
        }
      } catch (e) {
        console.warn("Order email error:", e.message);
      }
    } catch (e) {
      console.warn("Order notification error:", e.message);
    }
  }

  let razorpayOrder = null;
  if (paymentMethod === "online" && payments.isRazorpayConfigured()) {
    try {
      razorpayOrder = await payments.createOrder({
        amount: total,
        receipt: order.orderNumber,
        notes: { orderId: String(order._id), siteId: String(site._id) },
      });
      order.payment = {
        provider: "razorpay",
        orderId: razorpayOrder.id,
      };
      await order.save();
  await CMSOrder.updateOne(
    { orderId: order.orderNumber },
    { fulfillmentStatus: req.body.status === "cancelled" ? "cancelled" : req.body.status === "delivered" ? "delivered" : req.body.status === "shipped" ? "shipped" : "processing" }
  ).catch(() => {});
    } catch (e) {
      console.warn("Razorpay order creation failed:", e.message);
    }
  }


  res.status(201).json({
    success: true,
    order: {
      id: order._id,
      orderNumber: order.orderNumber,
      total: order.total,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      status: order.status,
      razorpayOrder,
    },
  });
});

// POST /api/public/orders/:siteId/:orderNumber/verify-payment
const verifyPayment = asyncHandler(async (req, res) => {
  const { siteId, orderNumber: num } = req.params;
  const isMongo = mongoose.Types.ObjectId.isValid(siteId);
  const site = await Site.findOne({
    ...(isMongo ? { _id: siteId } : { clientId: siteId }),
    isTrashed: false,
  }).select("_id title owner");
  if (!site) fail(res, 404, "Site not found");

  const order = await Order.findOne({ site: site._id, orderNumber: num });
  if (!order) fail(res, 404, "Order not found");

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  const valid = payments.verifyPaymentSignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
  });

  if (!valid) {
    order.paymentStatus = "failed";
    await order.save();
  await CMSOrder.updateOne(
    { orderId: order.orderNumber },
    { fulfillmentStatus: req.body.status === "cancelled" ? "cancelled" : req.body.status === "delivered" ? "delivered" : req.body.status === "shipped" ? "shipped" : "processing" }
  ).catch(() => {});
    fail(res, 400, "Payment signature could not be verified");
  }

  order.paymentStatus = "paid";
  order.status = "confirmed";
  order.payment = {
    provider: "razorpay",
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
    paidAt: new Date(),
  };
  await order.save();
  await CMSOrder.updateOne(
    { orderId: order.orderNumber },
    { fulfillmentStatus: req.body.status === "cancelled" ? "cancelled" : req.body.status === "delivered" ? "delivered" : req.body.status === "shipped" ? "shipped" : "processing" }
  ).catch(() => {});

  res.json({ success: true, message: "Payment verified", order });
});

// POST /api/webhooks/razorpay
const razorpayWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers["x-razorpay-signature"];
  const ok = payments.verifyWebhookSignature(req.body, signature);
  if (!ok) return res.status(400).send("Invalid signature");

  let payload;
  try {
    payload = JSON.parse(req.body.toString("utf8"));
  } catch (e) {
    return res.status(400).send("Invalid JSON");
  }

  const event = payload.event;
  const entity = payload.payload?.payment?.entity;
  if (entity && (event === "payment.captured" || event === "order.paid")) {
    const order = await Order.findOne({ "payment.orderId": entity.order_id });
    if (order && order.paymentStatus !== "paid") {
      order.paymentStatus = "paid";
      order.status = "confirmed";
      order.payment.paymentId = entity.id;
      order.payment.paidAt = new Date();
      await order.save();
  await CMSOrder.updateOne(
    { orderId: order.orderNumber },
    { fulfillmentStatus: req.body.status === "cancelled" ? "cancelled" : req.body.status === "delivered" ? "delivered" : req.body.status === "shipped" ? "shipped" : "processing" }
  ).catch(() => {});
    }
  }
  res.json({ status: "ok" });
});

async function ownerFilter(req) {
  const filter = { owner: req.user._id };
  if (req.query.siteId) {
    if (mongoose.Types.ObjectId.isValid(req.query.siteId)) {
      filter.site = req.query.siteId;
    } else {
      filter.siteClientId = String(req.query.siteId);
    }
  }
  if (req.query.status && STATUSES.includes(req.query.status)) filter.status = req.query.status;
  if (req.query.paymentStatus && PAY_STATUSES.includes(req.query.paymentStatus)) {
    filter.paymentStatus = req.query.paymentStatus;
  }
  if (req.query.q) {
    const re = new RegExp(escapeRe(req.query.q), "i");
    filter.$or = [
      { orderNumber: re },
      { "customer.name": re },
      { "customer.phone": re },
      { "customer.email": re },
    ];
  }
  return filter;
}

// GET /api/orders
const list = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
  const filter = await ownerFilter(req);

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Order.countDocuments(filter),
  ]);

  res.json({ success: true, count: orders.length, total, page, pages: Math.ceil(total / limit), orders });
});

// GET /api/orders/stats
const stats = asyncHandler(async (req, res) => {
  const filter = { owner: req.user._id };
  if (req.query.siteId) {
    if (mongoose.Types.ObjectId.isValid(req.query.siteId)) filter.site = req.query.siteId;
    else filter.siteClientId = String(req.query.siteId);
  }

  const [counts, revenue] = await Promise.all([
    Order.aggregate([
      { $match: filter },
      { $group: { _id: "$status", count: { $sum: 1 }, total: { $sum: "$total" } } },
    ]),
    Order.aggregate([
      { $match: { ...filter, paymentStatus: "paid" } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          total: { $sum: "$total" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: 30 },
    ]),
  ]);

  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, { count: 0, total: 0 }]));
  for (const c of counts) if (byStatus[c._id]) byStatus[c._id] = { count: c.count, total: c.total };

  const perDay = revenue.map((r) => ({ date: r._id, revenue: r.total, orders: r.orders }));

  res.json({
    success: true,
    stats: {
      totalOrders: counts.reduce((sum, c) => sum + c.count, 0),
      totalRevenue: counts.reduce((sum, c) => sum + c.total, 0),
      byStatus,
      revenuePerDay: perDay,
    },
  });
});

// GET /api/orders/:id
const getOne = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) fail(res, 404, "Order not found");
  const order = await Order.findOne({ _id: req.params.id, owner: req.user._id }).lean();
  if (!order) fail(res, 404, "Order not found");
  res.json({ success: true, order });
});

// PATCH /api/orders/:id/status { status }
const updateStatus = asyncHandler(async (req, res) => {
  if (!STATUSES.includes(req.body.status)) fail(res, 400, `status must be one of: ${STATUSES.join(", ")}`);
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) fail(res, 404, "Order not found");
  const order = await Order.findOne({ _id: req.params.id, owner: req.user._id });
  if (!order) fail(res, 404, "Order not found");
  const previous = order.status;
  order.status = req.body.status;
  if (!order.statusHistory) order.statusHistory = [];
  order.statusHistory.push({ status: req.body.status, at: new Date() });
  await order.save();
  await CMSOrder.updateOne(
    { orderId: order.orderNumber },
    { fulfillmentStatus: req.body.status === "cancelled" ? "cancelled" : req.body.status === "delivered" ? "delivered" : req.body.status === "shipped" ? "shipped" : "processing" }
  ).catch(() => {});
  if (previous !== order.status && order.customer && order.customer.email) {
    sendMail({
      to: order.customer.email,
      subject: `Order ${order.orderNumber} is now ${order.status}`,
      text: `Hello ${order.customer.name || ""}, your order ${order.orderNumber} is now: ${order.status}.`,
    });
  }
  res.json({ success: true, order });
});

// Site-scoped helpers
async function ownedSite(req) {
  assertValidId(req.params.siteId, "site id");
  const site = await Site.findOne({ _id: req.params.siteId, owner: req.user._id });
  if (!site) throw new HttpError(404, "Site not found");
  return site;
}

// GET /api/sites/:siteId/orders
const listOrders = asyncHandler(async (req, res) => {
  const site = await ownedSite(req);
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
  const filter = { site: site._id };
  if (req.query.status && STATUSES.includes(req.query.status)) filter.status = req.query.status;

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Order.countDocuments(filter),
  ]);
  res.json({ success: true, total, page, pages: Math.ceil(total / limit), orders });
});

// GET /api/sites/:siteId/orders/:orderId
const getOrder = asyncHandler(async (req, res) => {
  const site = await ownedSite(req);
  assertValidId(req.params.orderId, "order id");
  const order = await Order.findOne({ _id: req.params.orderId, site: site._id });
  if (!order) throw new HttpError(404, "Order not found");
  res.json({ success: true, order });
});

// PATCH /api/sites/:siteId/orders/:orderId/status
const updateOrderStatus = asyncHandler(async (req, res) => {
  const site = await ownedSite(req);
  assertValidId(req.params.orderId, "order id");
  const { status } = req.body;
  if (!STATUSES.includes(status)) throw new HttpError(400, `Status must be one of: ${STATUSES.join(", ")}`);
  const order = await Order.findOne({ _id: req.params.orderId, site: site._id });
  if (!order) throw new HttpError(404, "Order not found");
  if (order.status !== status) {
    order.status = status;
    if (!order.statusHistory) order.statusHistory = [];
    order.statusHistory.push({ status, at: new Date() });
    await order.save();
  await CMSOrder.updateOne(
    { orderId: order.orderNumber },
    { fulfillmentStatus: req.body.status === "cancelled" ? "cancelled" : req.body.status === "delivered" ? "delivered" : req.body.status === "shipped" ? "shipped" : "processing" }
  ).catch(() => {});
  }
  res.json({ success: true, order });
});

// DELETE /api/sites/:siteId/orders/:orderId
const deleteOrder = asyncHandler(async (req, res) => {
  const site = await ownedSite(req);
  assertValidId(req.params.orderId, "order id");
  const r = await Order.findOneAndDelete({ _id: req.params.orderId, site: site._id });
  if (!r) throw new HttpError(404, "Order not found");
  res.json({ success: true });
});

// PATCH /api/orders/:id/payment
const updatePayment = asyncHandler(async (req, res) => {
  if (!PAY_STATUSES.includes(req.body.paymentStatus)) fail(res, 400, `paymentStatus must be one of: ${PAY_STATUSES.join(", ")}`);
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) fail(res, 404, "Order not found");
  const order = await Order.findOne({ _id: req.params.id, owner: req.user._id });
  if (!order) fail(res, 404, "Order not found");
  order.paymentStatus = req.body.paymentStatus;
  if (order.paymentStatus === "paid" && !order.payment.paidAt) {
    order.payment = { ...order.payment.toObject(), paidAt: new Date() };
  }
  await order.save();
  await CMSOrder.updateOne(
    { orderId: order.orderNumber },
    { fulfillmentStatus: req.body.status === "cancelled" ? "cancelled" : req.body.status === "delivered" ? "delivered" : req.body.status === "shipped" ? "shipped" : "processing" }
  ).catch(() => {});
  res.json({ success: true, order });
});

const cell = (v) => {
  let s = v === undefined || v === null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

// GET /api/orders/export.csv
const exportCsv = asyncHandler(async (req, res) => {
  const rows = await Order.find(await ownerFilter(req)).sort({ createdAt: -1 }).limit(10000).lean();
  const lines = [
    ["Order", "Date", "Customer", "Phone", "Email", "Items", "Total", "Payment", "Payment status", "Status"].map(cell).join(","),
  ];
  for (const o of rows) {
    lines.push(
      [
        o.orderNumber,
        new Date(o.createdAt).toISOString(),
        o.customer ? o.customer.name : "",
        o.customer ? o.customer.phone : "",
        o.customer ? o.customer.email : "",
        (o.items || []).map((i) => `${i.qty}x ${i.name}`).join("; "),
        o.total,
        o.paymentMethod,
        o.paymentStatus,
        o.status,
      ].map(cell).join(",")
    );
  }
  res.set({ "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="orders.csv"' });
  res.send(lines.join("\r\n"));
});

module.exports = {
  placeOrder,
  verifyPayment,
  razorpayWebhook,
  list,
  stats,
  getOne,
  updateStatus,
  updatePayment,
  exportCsv,
  listOrders,
  getOrder,
  updateOrderStatus,
  deleteOrder,
};
