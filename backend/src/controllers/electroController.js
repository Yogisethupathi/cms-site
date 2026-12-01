const asyncHandler = require("express-async-handler");
const ElectroCustomer = require("../models/ElectroCustomer");
const ElectroOrder = require("../models/ElectroOrder");
const ElectroActivity = require("../models/ElectroActivity");

const ORDER_STATUSES = ["Pending", "Processing", "Shipped", "In Transit", "Out for Delivery", "Delivered", "Cancelled"];
const today = () => new Date().toISOString().slice(0, 10);
const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const paging = (q) => {
  const page = Math.max(1, parseInt(q.page, 10) || 1);
  const limit = Math.min(200, Math.max(1, parseInt(q.limit, 10) || 50));
  return { page, limit, skip: (page - 1) * limit };
};

const toCustomer = (d) => ({ ...d.data, id: d.customerId });
const toOrder = (d) => ({ ...d.data, orderId: d.orderId });
const toActivity = (d) => ({ ...d.data, id: d.activityId });

function fail(res, status, message) {
  res.status(status);
  throw new Error(message);
}

async function logActivity(owner, activity) {
  const activityId = `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  await ElectroActivity.create({
    owner,
    activityId,
    customerId: String(activity.customerId || ""),
    action: activity.action || "",
    seq: Date.now(),
    data: { id: activityId, timestamp: "Just now", ...activity },
  });
  // keep only the latest 50 entries per account
  const stale = await ElectroActivity.find({ owner }).sort({ seq: -1 }).skip(50).select("_id").lean();
  if (stale.length) await ElectroActivity.deleteMany({ _id: { $in: stale.map((s) => s._id) } });
}

/** Per-customer lifetime numbers computed from their (non-cancelled) orders. */
async function spendByCustomer(owner) {
  const orders = await ElectroOrder.find({ owner, shippingStatus: { $ne: "Cancelled" } })
    .select("customerId totalAmount placedAt")
    .lean();
  const out = new Map();
  for (const o of orders) {
    const row = out.get(o.customerId) || { totalSpend: 0, orders: 0, lastOrderAt: null };
    row.totalSpend += o.totalAmount || 0;
    row.orders += 1;
    if (!row.lastOrderAt || o.placedAt > row.lastOrderAt) row.lastOrderAt = o.placedAt;
    out.set(o.customerId, row);
  }
  return out;
}

// ------------------------------------------------------------------ customers

// GET /api/electro/customers?q=&tier=&status=&page=&limit=
const listCustomers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paging(req.query);
  const filter = { owner: req.user._id };
  if (typeof req.query.tier === "string" && req.query.tier) filter.tier = req.query.tier;
  if (typeof req.query.status === "string" && req.query.status) filter.status = req.query.status;
  if (typeof req.query.q === "string" && req.query.q.trim()) {
    const re = new RegExp(escapeRe(req.query.q.trim()), "i");
    filter.$or = [{ name: re }, { email: re }, { phone: re }, { customerId: re }];
  }

  const [total, rows, spend] = await Promise.all([
    ElectroCustomer.countDocuments(filter),
    ElectroCustomer.find(filter).sort({ seq: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    spendByCustomer(req.user._id),
  ]);

  res.json({
    success: true,
    total,
    page,
    pages: Math.ceil(total / limit) || 1,
    customers: rows.map((d) => {
      const s = spend.get(d.customerId) || {};
      return { ...toCustomer(d), lifetimeSpend: s.totalSpend || 0, totalOrders: s.orders || 0, lastOrderAt: s.lastOrderAt || null };
    }),
  });
});

// GET /api/electro/customers/:id  (with their orders)
const getCustomer = asyncHandler(async (req, res) => {
  const doc = await ElectroCustomer.findOne({ owner: req.user._id, customerId: req.params.id }).lean();
  if (!doc) fail(res, 404, "Customer not found");
  const orders = await ElectroOrder.find({ owner: req.user._id, customerId: doc.customerId }).sort({ placedAt: -1 }).lean();
  res.json({ success: true, customer: toCustomer(doc), orders: orders.map(toOrder) });
});

// POST /api/electro/customers
const createCustomer = asyncHandler(async (req, res) => {
  const b = req.body || {};
  if (typeof b.name !== "string" || !b.name.trim()) fail(res, 400, "Customer name is required");
  if (b.email && !/^\S+@\S+\.\S+$/.test(String(b.email))) fail(res, 400, "Email is not valid");

  const customerId = String(b.id || `CUST-ELX-${Date.now().toString().slice(-6)}`);
  if (await ElectroCustomer.exists({ owner: req.user._id, customerId })) fail(res, 409, "Customer id already exists");

  const data = {
    ...b,
    id: customerId,
    joinedDate: b.joinedDate || today(),
    lastActive: "Just now",
    loyaltyPoints: Number(b.loyaltyPoints) || 100,
    status: b.status || "Active",
    tier: b.tier || "New Customer",
    notes: Array.isArray(b.notes) ? b.notes : [],
    devicesRegistered: Array.isArray(b.devicesRegistered) ? b.devicesRegistered : [],
    recentViews: Array.isArray(b.recentViews) ? b.recentViews : [],
  };
  await ElectroCustomer.create({
    owner: req.user._id,
    customerId,
    name: data.name.trim(),
    email: String(data.email || "").toLowerCase(),
    phone: String(data.phone || ""),
    tier: data.tier,
    status: data.status,
    loyaltyPoints: data.loyaltyPoints,
    seq: Date.now(),
    data,
  });
  await logActivity(req.user._id, {
    customerId,
    customerName: data.name,
    action: "CUSTOMER_ONBOARDED",
    details: `Added new customer ${data.name} (${data.email || "no email"}) with tier ${data.tier}.`,
    type: "info",
  });
  res.status(201).json({ success: true, customer: data });
});

// PATCH /api/electro/customers/:id
const updateCustomer = asyncHandler(async (req, res) => {
  const doc = await ElectroCustomer.findOne({ owner: req.user._id, customerId: req.params.id });
  if (!doc) fail(res, 404, "Customer not found");

  const patch = { ...(req.body || {}) };
  delete patch.id;
  const data = { ...doc.data, ...patch, id: doc.customerId, lastActive: "Just now" };
  doc.set({
    name: String(data.name || ""),
    email: String(data.email || "").toLowerCase(),
    phone: String(data.phone || ""),
    tier: String(data.tier || ""),
    status: String(data.status || ""),
    loyaltyPoints: Number(data.loyaltyPoints) || 0,
    data,
  });
  doc.markModified("data");
  await doc.save();
  res.json({ success: true, customer: data });
});

// DELETE /api/electro/customers/:id
const deleteCustomer = asyncHandler(async (req, res) => {
  const doc = await ElectroCustomer.findOneAndDelete({ owner: req.user._id, customerId: req.params.id });
  if (!doc) fail(res, 404, "Customer not found");
  await logActivity(req.user._id, {
    customerId: doc.customerId,
    customerName: doc.name,
    action: "CUSTOMER_ARCHIVED",
    details: `Customer account ${doc.name} (${doc.customerId}) was archived by admin.`,
    type: "warning",
  });
  res.json({ success: true, message: "Customer deleted" });
});

// POST /api/electro/customers/:id/notes   { text }
const addNote = asyncHandler(async (req, res) => {
  const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
  if (!text) fail(res, 400, "Note text is required");
  const doc = await ElectroCustomer.findOne({ owner: req.user._id, customerId: req.params.id });
  if (!doc) fail(res, 404, "Customer not found");

  const note = { id: `note_${Date.now()}`, text: text.slice(0, 2000), date: today(), author: req.user.name };
  doc.data = { ...doc.data, notes: [...(doc.data.notes || []), note] };
  doc.markModified("data");
  await doc.save();
  res.status(201).json({ success: true, note });
});

// GET /api/electro/customers/export.csv
const exportCustomersCsv = asyncHandler(async (req, res) => {
  const [rows, spend] = await Promise.all([
    ElectroCustomer.find({ owner: req.user._id }).sort({ seq: -1 }).lean(),
    spendByCustomer(req.user._id),
  ]);
  const cell = (v) => {
    let s = v === undefined || v === null ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const header = ["ID", "Name", "Email", "Phone", "Tier", "Status", "City", "Loyalty Points", "Orders", "Lifetime Spend", "Last Order"];
  const lines = [header.map(cell).join(",")];
  for (const d of rows) {
    const s = spend.get(d.customerId) || {};
    lines.push(
      [d.customerId, d.name, d.email, d.phone, d.tier, d.status, d.data?.address?.city, d.loyaltyPoints, s.orders || 0, s.totalSpend || 0, s.lastOrderAt ? new Date(s.lastOrderAt).toISOString().slice(0, 10) : ""]
        .map(cell)
        .join(",")
    );
  }
  res.set({ "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="customers.csv"' });
  res.send(lines.join("\r\n"));
});

// --------------------------------------------------------------------- orders

// GET /api/electro/orders?status=&customerId=&q=&from=&to=&page=&limit=
const listOrders = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paging(req.query);
  const filter = { owner: req.user._id };
  if (typeof req.query.status === "string" && req.query.status) filter.shippingStatus = req.query.status;
  if (typeof req.query.customerId === "string" && req.query.customerId) filter.customerId = req.query.customerId;
  if (typeof req.query.q === "string" && req.query.q.trim()) {
    const re = new RegExp(escapeRe(req.query.q.trim()), "i");
    filter.$or = [{ orderId: re }, { customerName: re }];
  }
  const range = {};
  if (req.query.from && !Number.isNaN(new Date(req.query.from))) range.$gte = new Date(req.query.from);
  if (req.query.to && !Number.isNaN(new Date(req.query.to))) range.$lte = new Date(req.query.to);
  if (Object.keys(range).length) filter.placedAt = range;

  const [total, rows] = await Promise.all([
    ElectroOrder.countDocuments(filter),
    ElectroOrder.find(filter).sort({ seq: -1, placedAt: -1 }).skip(skip).limit(limit).lean(),
  ]);
  res.json({ success: true, total, page, pages: Math.ceil(total / limit) || 1, orders: rows.map(toOrder) });
});

// GET /api/electro/orders/:orderId
const getOrder = asyncHandler(async (req, res) => {
  const doc = await ElectroOrder.findOne({ owner: req.user._id, orderId: req.params.orderId }).lean();
  if (!doc) fail(res, 404, "Order not found");
  res.json({ success: true, order: toOrder(doc) });
});

// POST /api/electro/orders
// Same business rules the storefront checkout used on the client: invoice number,
// loyalty points (1% of total), automatic tier upgrades, activity-stream entry.
const createOrder = asyncHandler(async (req, res) => {
  const b = req.body || {};
  if (!Array.isArray(b.items) || b.items.length === 0) fail(res, 400, "An order needs at least one item");
  for (const it of b.items) {
    if (!it || typeof it.name !== "string" || !(Number(it.price) >= 0) || !(Number(it.qty || 1) >= 1)) {
      fail(res, 400, "Each item needs a name, a price and a quantity of at least 1");
    }
  }

  const subtotal = b.items.reduce((s, it) => s + Number(it.price) * Number(it.qty || 1), 0);
  const discount = Math.max(0, Number(b.discount) || 0);
  const gst = b.gst !== undefined ? Number(b.gst) || 0 : Math.round(subtotal * 0.18);
  const totalAmount = b.totalAmount !== undefined ? Number(b.totalAmount) || 0 : Math.max(0, subtotal + gst - discount);

  const orderId = String(b.orderId || `ELX-${Math.floor(10000 + Math.random() * 90000)}`);
  if (await ElectroOrder.exists({ owner: req.user._id, orderId })) fail(res, 409, "Order id already exists");

  const now = new Date();
  const data = {
    ...b,
    orderId,
    invoiceNumber: `INV-ELX-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    date: b.date || today(),
    time: b.time || now.toTimeString().slice(0, 5),
    subtotal,
    gst,
    discount,
    totalAmount,
    shippingStatus: ORDER_STATUSES.includes(b.shippingStatus) ? b.shippingStatus : "Processing",
    paymentStatus: b.paymentStatus || "Paid",
  };

  // Resolve the customer (by id, then e-mail)
  let customer = null;
  if (b.customerId) customer = await ElectroCustomer.findOne({ owner: req.user._id, customerId: String(b.customerId) });
  if (!customer && b.customerEmail) customer = await ElectroCustomer.findOne({ owner: req.user._id, email: String(b.customerEmail).toLowerCase() });
  if (customer) {
    data.customerId = customer.customerId;
    data.customerName = data.customerName || customer.name;
  }

  await ElectroOrder.create({
    owner: req.user._id,
    orderId,
    customerId: String(data.customerId || ""),
    customerName: String(data.customerName || ""),
    totalAmount,
    paymentStatus: data.paymentStatus,
    shippingStatus: data.shippingStatus,
    placedAt: now,
    seq: Date.now(),
    data,
  });

  if (customer) {
    const spend = (await spendByCustomer(req.user._id)).get(customer.customerId);
    const lifetime = spend ? spend.totalSpend : totalAmount;
    let tier = customer.tier;
    if (lifetime > 250000) tier = "VIP Platinum";
    else if (lifetime > 100000) tier = "Gold Member";
    else if (lifetime > 30000) tier = "Prime Buyer";
    customer.loyaltyPoints = (customer.loyaltyPoints || 0) + Math.round(totalAmount * 0.01);
    customer.tier = tier;
    customer.data = { ...customer.data, loyaltyPoints: customer.loyaltyPoints, tier, lastActive: "Just now" };
    customer.markModified("data");
    await customer.save();
  }

  await logActivity(req.user._id, {
    customerId: data.customerId || "N/A",
    customerName: data.customerName || "Store Visitor",
    action: "ORDER_PLACED",
    details: `Placed order #${orderId} containing ${b.items.length} electronics item(s) total ₹${totalAmount.toLocaleString("en-IN")}.`,
    type: "info",
  });

  res.status(201).json({ success: true, order: data });
});

// PATCH /api/electro/orders/:orderId/status   { status, trackingNumber? }
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, trackingNumber } = req.body || {};
  if (!ORDER_STATUSES.includes(status)) fail(res, 400, `status must be one of: ${ORDER_STATUSES.join(", ")}`);

  const doc = await ElectroOrder.findOne({ owner: req.user._id, orderId: req.params.orderId });
  if (!doc) fail(res, 404, "Order not found");

  doc.shippingStatus = status;
  doc.data = {
    ...doc.data,
    shippingStatus: status,
    ...(status === "Delivered" ? { deliveredOn: today() } : {}),
    ...(trackingNumber ? { trackingNumber: String(trackingNumber).slice(0, 80) } : {}),
  };
  doc.markModified("data");
  await doc.save();

  await logActivity(req.user._id, {
    customerId: doc.customerId,
    customerName: doc.customerName,
    action: `STATUS_UPDATED_${status.toUpperCase().replace(/\s+/g, "_")}`,
    details: `Order #${doc.orderId} status shifted to "${status}". Tracking: ${trackingNumber || doc.data.trackingNumber || "N/A"}`,
    type: status === "Delivered" ? "success" : "info",
  });
  res.json({ success: true, order: toOrder(doc) });
});

// ------------------------------------------------------------ activity + stats

// GET /api/electro/activity
const listActivity = asyncHandler(async (req, res) => {
  const rows = await ElectroActivity.find({ owner: req.user._id }).sort({ seq: -1 }).limit(50).lean();
  res.json({ success: true, activity: rows.map(toActivity) });
});

// GET /api/electro/analytics
const analytics = asyncHandler(async (req, res) => {
  const owner = req.user._id;
  const [totals, byStatus, totalCustomers, vipCustomers, itemRows] = await Promise.all([
    ElectroOrder.aggregate([{ $match: { owner } }, { $group: { _id: null, revenue: { $sum: "$totalAmount" } } }]),
    ElectroOrder.aggregate([{ $match: { owner } }, { $group: { _id: "$shippingStatus", n: { $sum: 1 } } }]),
    ElectroCustomer.countDocuments({ owner }),
    ElectroCustomer.countDocuments({ owner, tier: /VIP|Gold/ }),
    ElectroOrder.find({ owner }).select("data.items").lean(),
  ]);

  const totalRevenue = totals[0]?.revenue || 0;
  const status = Object.fromEntries(byStatus.map((s) => [s._id, s.n]));
  const totalOrders = byStatus.reduce((sum, s) => sum + s.n, 0);

  const categoryBreakdown = {};
  for (const o of itemRows) {
    for (const it of o.data?.items || []) {
      const cat = it.category || "Other";
      categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + (Number(it.price) || 0) * (Number(it.qty) || 1);
    }
  }

  res.json({
    success: true,
    analytics: {
      totalCustomers,
      totalOrders,
      totalRevenue,
      avgOrderValue: totalOrders ? Math.round(totalRevenue / totalOrders) : 0,
      deliveredOrders: status.Delivered || 0,
      pendingOrders: (status.Processing || 0) + (status["In Transit"] || 0) + (status["Out for Delivery"] || 0),
      ordersByStatus: status,
      categoryBreakdown,
      vipCustomersCount: vipCustomers,
    },
  });
});

module.exports = {
  listCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  addNote,
  exportCustomersCsv,
  listOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  listActivity,
  analytics,
};