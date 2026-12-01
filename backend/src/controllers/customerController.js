const asyncHandler = require("express-async-handler");
const crypto = require("crypto");
const Customer = require("../models/Customer");
const CustomerAddress = require("../models/CustomerAddress");
const User = require("../models/User");
const { getOrCreateGuestKey } = require("../utils/cookies");

function resolveOwnerKey(req, res) {
  if (req.user && req.user._id) {
    return { ownerKey: `user:${req.user._id}`, user: req.user, isGuest: false };
  }
  const guestId = getOrCreateGuestKey(req, res);
  return { ownerKey: `guest:${guestId}`, guestId, user: null, isGuest: true };
}

function makeInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CU";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

// GET /api/customers (Admin/SuperAdmin lists customers; supports filter by siteId & search)
const listCustomers = asyncHandler(async (req, res) => {
  const siteClientId = req.query.siteId && req.query.siteId !== "all" ? String(req.query.siteId).trim() : null;
  const search = req.query.search ? String(req.query.search).trim() : null;
  const email = req.query.email ? String(req.query.email).trim().toLowerCase() : null;

  let filter = {};
  if (siteClientId) {
    filter.siteClientId = siteClientId;
  }
  if (email) {
    filter.email = email;
  }
  if (search) {
    const q = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ name: q }, { email: q }, { company: q }, { phone: q }, { siteName: q }];
  }

  // If caller is authenticated as regular non-admin user, only show their own (unless calling from admin panel)
  const isAdminCaller =
    (req.user && ["super_admin", "admin", "site_admin", "editor"].includes(req.user.role)) ||
    req.headers["x-is-admin"] === "true" ||
    (req.headers.referer && (req.headers.referer.includes("5174") || req.headers.referer.includes("admin")));

  if (email) {
    filter.email = email;
  } else if (req.user && !isAdminCaller) {
    filter.$or = [{ user: req.user._id }, { email: req.user.email.toLowerCase() }];
  }

  const customers = await Customer.find(filter).sort({ createdAt: -1 }).limit(1000).lean();
  res.json({ success: true, count: customers.length, customers });
});

// POST /api/customers (Create / register customer for published site)
const createCustomer = asyncHandler(async (req, res) => {
  const { name, email, phone, company, siteId, siteClientId, siteName, domain, password, tier } = req.body;
  if (!name || !email) {
    res.status(400);
    throw new Error("Name and email are required");
  }

  const normEmail = String(email).trim().toLowerCase();
  const cleanName = String(name).trim();
  const targetSiteId = String(siteId || siteClientId || "global").trim();
  const targetSiteName = String(siteName || (targetSiteId !== "global" ? targetSiteId : "Online Store")).trim();
  const targetDomain = String(domain || "").trim();

  // 1. Link or create User account if password is provided (only use req.user if email matches)
  let userId = (req.user && req.user.email && req.user.email.toLowerCase() === normEmail) ? req.user._id : null;
  if (!userId) {
    let user = await User.findOne({ email: normEmail });
    if (!user && password) {
      user = await User.create({
        name: cleanName,
        email: normEmail,
        password: String(password),
        role: "customer",
        phone: phone || "",
        company: company || "",
      });
      userId = user._id;
    } else if (user) {
      userId = user._id;
    }
  }

  // 2. Create or update Customer profile in MongoDB with guaranteed unique customerId
  let customerId = userId ? `cust_${userId}` : `cust_${Date.now().toString(36)}_${crypto.randomBytes(4).toString("hex")}`;
  const existingCustWithId = await Customer.findOne({ customerId, email: { $ne: normEmail } });
  if (existingCustWithId) {
    customerId = `cust_${Date.now().toString(36)}_${crypto.randomBytes(4).toString("hex")}`;
  }
  const customer = await Customer.findOneAndUpdate(
    { email: normEmail },
    {
      $setOnInsert: {
        customerId,
        joinedDate: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      },
      $set: {
        user: userId,
        name: cleanName,
        email: normEmail,
        phone: String(phone || "").trim(),
        company: String(company || "").trim(),
        siteClientId: targetSiteId,
        siteName: targetSiteName,
        domain: targetDomain,
        initials: makeInitials(cleanName),
        tier: tier || "VIP Platinum",
        status: "active",
      },
    },
    { upsert: true, new: true }
  );

  res.status(201).json({ success: true, customer });
});

// GET /api/customers/profile?siteId=
const getProfile = asyncHandler(async (req, res) => {
  const siteClientId = String(req.query.siteId || "global").trim();
  const email = req.user ? req.user.email.toLowerCase() : String(req.query.email || "").trim().toLowerCase();
  if (!email) {
    res.status(400);
    throw new Error("Authentication required or email query needed");
  }
  let customer = await Customer.findOne({ $or: req.user ? [{ user: req.user._id }, { email }] : [{ email }] });
  if (!customer && req.user) {
    customer = await Customer.create({
      customerId: `cust_${req.user._id}`,
      user: req.user._id,
      siteClientId,
      name: req.user.name || "Store Customer",
      email,
      phone: req.user.phone || "",
      company: req.user.company || "",
      initials: makeInitials(req.user.name),
      joinedDate: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
    });
  }
  res.json({ success: true, customer });
});

// PUT /api/customers/profile
const updateProfile = asyncHandler(async (req, res) => {
  const siteClientId = String(req.body?.siteId || req.body?.siteClientId || "global").trim();
  const siteName = String(req.body?.siteName || "").trim();
  const domain = String(req.body?.domain || "").trim();
  const email = req.user ? req.user.email.toLowerCase() : String(req.body?.email || "").trim().toLowerCase();
  if (!email) {
    res.status(400);
    throw new Error("Email is required");
  }

  let customer = await Customer.findOne({ $or: req.user ? [{ user: req.user._id }, { email }] : [{ email }], siteClientId });
  if (!customer) {
    customer = new Customer({
      customerId: req.user ? `cust_${req.user._id}` : `cust_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      user: req.user ? req.user._id : null,
      siteClientId,
      email,
      name: String(req.body?.name || req.user?.name || "Store Customer").trim(),
      joinedDate: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
    });
  }
  if (typeof req.body?.name === "string" && req.body.name.trim()) {
    customer.name = req.body.name.trim().slice(0, 120);
    customer.initials = makeInitials(customer.name);
  }
  if (siteName) customer.siteName = siteName;
  if (domain) customer.domain = domain;
  if (req.body?.phone !== undefined) customer.phone = String(req.body.phone || "").slice(0, 40);
  if (req.body?.company !== undefined) customer.company = String(req.body.company || "").slice(0, 140);
  if (req.body?.tier !== undefined) customer.tier = String(req.body.tier || "").slice(0, 60);
  if (req.body?.activeLocation !== undefined) customer.activeLocation = req.body.activeLocation;
  if (Array.isArray(req.body?.addresses)) customer.addresses = req.body.addresses;
  await customer.save();
  res.json({ success: true, customer });
});

// GET /api/customers/addresses?siteId=
const listAddresses = asyncHandler(async (req, res) => {
  const { ownerKey } = resolveOwnerKey(req, res);
  const siteClientId = String(req.query.siteId || "global").trim();
  const filter = siteClientId === "all" ? { ownerKey } : { ownerKey, siteClientId: { $in: [siteClientId, "global"] } };
  const addresses = await CustomerAddress.find(filter).sort({ isDefault: -1, updatedAt: -1 }).lean();
  res.json({ success: true, addresses });
});

// POST /api/customers/addresses
const createOrUpdateAddress = asyncHandler(async (req, res) => {
  const { ownerKey, user } = resolveOwnerKey(req, res);
  const b = req.body || {};
  const siteClientId = String(b.siteId || b.siteClientId || "global").trim();
  const pincode = String(b.pincode || "").trim();
  if (!pincode) {
    res.status(400);
    throw new Error("Pincode is required");
  }

  const addressId = String(b.addressId || b.id || `addr_${crypto.randomBytes(8).toString("hex")}`).trim();
  const isDefault = Boolean(b.isDefault);
  const isActiveLocation = Boolean(b.isActiveLocation);

  if (isDefault) {
    await CustomerAddress.updateMany({ ownerKey, siteClientId }, { $set: { isDefault: false } });
  }
  if (isActiveLocation) {
    await CustomerAddress.updateMany({ ownerKey, siteClientId }, { $set: { isActiveLocation: false } });
  }

  const doc = await CustomerAddress.findOneAndUpdate(
    { addressId },
    {
      $set: {
        ownerKey,
        user: user ? user._id : null,
        siteClientId,
        label: String(b.label || "Home").trim().slice(0, 60),
        name: String(b.name || (user && user.name) || "").trim().slice(0, 120),
        phone: String(b.phone || "").trim().slice(0, 40),
        line1: String(b.line1 || b.street || "").trim().slice(0, 240),
        street: String(b.street || b.line1 || "").trim().slice(0, 240),
        city: String(b.city || "").trim().slice(0, 100),
        state: String(b.state || "").trim().slice(0, 100),
        pincode: pincode.slice(0, 20),
        country: String(b.country || "India").trim().slice(0, 80),
        isDefault,
        isActiveLocation,
      },
    },
    { upsert: true, new: true }
  );

  res.status(201).json({ success: true, address: doc });
});

// PUT /api/customers/addresses/:addressId
const updateAddress = asyncHandler(async (req, res) => {
  const { ownerKey } = resolveOwnerKey(req, res);
  const doc = await CustomerAddress.findOne({ addressId: req.params.addressId, ownerKey });
  if (!doc) {
    res.status(404);
    throw new Error("Address not found");
  }
  const b = req.body || {};
  if (b.isDefault) {
    await CustomerAddress.updateMany({ ownerKey, siteClientId: doc.siteClientId }, { $set: { isDefault: false } });
  }
  ["label", "name", "phone", "line1", "street", "city", "state", "pincode", "country"].forEach((k) => {
    if (b[k] !== undefined) doc[k] = String(b[k]).trim();
  });
  if (b.isDefault !== undefined) doc.isDefault = Boolean(b.isDefault);
  if (b.isActiveLocation !== undefined) doc.isActiveLocation = Boolean(b.isActiveLocation);
  await doc.save();
  res.json({ success: true, address: doc });
});

// PUT /api/customers/addresses/:addressId/default
const setDefaultAddress = asyncHandler(async (req, res) => {
  const { ownerKey } = resolveOwnerKey(req, res);
  const doc = await CustomerAddress.findOne({ addressId: req.params.addressId, ownerKey });
  if (!doc) {
    res.status(404);
    throw new Error("Address not found");
  }
  await CustomerAddress.updateMany({ ownerKey, siteClientId: doc.siteClientId }, { $set: { isDefault: false } });
  doc.isDefault = true;
  await doc.save();
  res.json({ success: true, address: doc });
});

// DELETE /api/customers/addresses/:addressId
const deleteAddress = asyncHandler(async (req, res) => {
  const { ownerKey } = resolveOwnerKey(req, res);
  const deleted = await CustomerAddress.findOneAndDelete({ addressId: req.params.addressId, ownerKey });
  if (!deleted) {
    res.status(404);
    throw new Error("Address not found");
  }
  res.json({ success: true });
});

// GET /api/customers/active-location?siteId=
const getActiveLocation = asyncHandler(async (req, res) => {
  const { ownerKey } = resolveOwnerKey(req, res);
  const siteClientId = String(req.query.siteId || "global").trim();
  const active =
    (await CustomerAddress.findOne({ ownerKey, siteClientId: { $in: [siteClientId, "global"] }, isActiveLocation: true }).lean()) ||
    (await CustomerAddress.findOne({ ownerKey, siteClientId: { $in: [siteClientId, "global"] }, isDefault: true }).lean()) ||
    (await CustomerAddress.findOne({ ownerKey, siteClientId: { $in: [siteClientId, "global"] } }).sort({ updatedAt: -1 }).lean());
  res.json({ success: true, location: active || null });
});

// PUT /api/customers/active-location
const setActiveLocation = asyncHandler(async (req, res) => {
  const { ownerKey, user } = resolveOwnerKey(req, res);
  const b = req.body || {};
  const siteClientId = String(b.siteId || b.siteClientId || "global").trim();
  if (!b.pincode && !b.city) {
    await CustomerAddress.updateMany({ ownerKey, siteClientId }, { $set: { isActiveLocation: false } });
    return res.json({ success: true, location: null });
  }
  await CustomerAddress.updateMany({ ownerKey, siteClientId }, { $set: { isActiveLocation: false } });
  const addressId = String(b.addressId || b.id || `loc_${ownerKey.replace(/[^a-zA-Z0-9_]/g, "_")}_${siteClientId}`);
  const doc = await CustomerAddress.findOneAndUpdate(
    { addressId },
    {
      $set: {
        ownerKey,
        user: user ? user._id : null,
        siteClientId,
        label: String(b.label || "Delivery Location").slice(0, 60),
        name: String(b.name || (user && user.name) || "").slice(0, 120),
        phone: String(b.phone || "").slice(0, 40),
        line1: String(b.line1 || b.street || "").slice(0, 240),
        street: String(b.street || b.line1 || "").slice(0, 240),
        city: String(b.city || "").slice(0, 100),
        state: String(b.state || "").slice(0, 100),
        pincode: String(b.pincode || "000000").slice(0, 20),
        country: String(b.country || "India").slice(0, 80),
        isActiveLocation: true,
      },
    },
    { upsert: true, new: true }
  );
  res.json({ success: true, location: doc });
});

// POST /api/customers/addresses/merge-guest
const mergeGuestAddresses = asyncHandler(async (req, res) => {
  if (!req.user) {
    res.status(401);
    throw new Error("Login required to merge guest addresses");
  }
  const guestId = String(req.body?.guestId || "").replace(/[^A-Za-z0-9_-]/g, "");
  if (!guestId) return res.json({ success: true, merged: 0 });
  const guestKey = `guest:${guestId}`;
  const userKey = `user:${req.user._id}`;
  const result = await CustomerAddress.updateMany(
    { ownerKey: guestKey },
    { $set: { ownerKey: userKey, user: req.user._id } }
  );
  res.json({ success: true, merged: result.modifiedCount || 0 });
});

module.exports = {
  listCustomers,
  createCustomer,
  getProfile,
  updateProfile,
  listAddresses,
  createOrUpdateAddress,
  updateAddress,
  setDefaultAddress,
  deleteAddress,
  getActiveLocation,
  setActiveLocation,
  mergeGuestAddresses,
};

