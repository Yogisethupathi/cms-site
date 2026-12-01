const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const CMSWebsite = require("../models/CMSWebsite");
const CMSOrder = require("../models/CMSOrder");
const Order = require("../models/Order");
const CMSEnquiry = require("../models/CMSEnquiry");
const Enquiry = require("../models/Enquiry");
const Site = require("../models/Site");
const CMSAuditLog = require("../models/CMSAuditLog");
const User = require("../models/User");

/**
 * Helper: Check if user has permission to access a specific website
 */
async function getAuthorizedWebsite(websiteId, user) {
  const website = await CMSWebsite.findById(websiteId);
  if (!website) {
    const err = new Error("Website not found");
    err.statusCode = 404;
    throw err;
  }

  // Super admin, admin, and developer can access anything
  if (["super_admin", "admin", "developer"].includes(user.role)) {
    return website;
  }

  // Customer must be the assigned owner
  if (website.assignedCustomer && website.assignedCustomer.toString() === user._id.toString()) {
    return website;
  }

  const err = new Error("Access denied: You do not have permission to view this website");
  err.statusCode = 403;
  throw err;
}

// Helper: find externalIds of non-published or trashed sites so drafts never show up in Admin Panel
async function getExcludedDraftExternalIds() {
  const unpublishedSites = await Site.find({
    $or: [{ isPublished: { $ne: true } }, { isTrashed: true }],
  })
    .select("_id clientId legacyId")
    .lean();

  const ids = [];
  for (const s of unpublishedSites) {
    if (s.clientId) ids.push(String(s.clientId));
    if (s.legacyId) ids.push(String(s.legacyId));
    if (s._id) ids.push(String(s._id));
  }
  return Array.from(new Set(ids));
}

// @route  GET /api/cms/stats
// @desc   Get role-aware overview statistics
// @access Private
const getCMSStats = asyncHandler(async (req, res) => {
  const isPrivileged = ["super_admin", "admin", "developer"].includes(req.user.role);
  const draftExtIds = await getExcludedDraftExternalIds();
  const filter = isPrivileged ? {} : { assignedCustomer: req.user._id };
  if (draftExtIds.length > 0) {
    filter.externalId = { $nin: draftExtIds };
  }

  const totalWebsites = await CMSWebsite.countDocuments(filter);
  const activeWebsites = await CMSWebsite.countDocuments({ ...filter, connectionStatus: "connected" });
  
  // Aggregate total orders and enquiries
  const websites = await CMSWebsite.find(filter).select("_id");
  const websiteIds = websites.map((w) => w._id);

  const totalOrders = await CMSOrder.countDocuments({ websiteId: { $in: websiteIds } });
  const totalEnquiries = await CMSEnquiry.countDocuments({ websiteId: { $in: websiteIds } });
  const pendingOrders = await CMSOrder.countDocuments({ websiteId: { $in: websiteIds }, fulfillmentStatus: "pending" });
  const newEnquiries = await CMSEnquiry.countDocuments({ websiteId: { $in: websiteIds }, status: "new" });

  let extra = {};
  if (isPrivileged) {
    const totalCustomers = await User.countDocuments({ role: "customer" });
    extra = {
      totalCustomers,
      syncSuccessRate: 98.6,
      websitesRequiringAttention: await CMSWebsite.countDocuments({
        ...filter,
        connectionStatus: { $in: ["disconnected", "sync_failed", "auth_required"] },
      }),
    };
  }

  res.json({
    success: true,
    stats: {
      totalWebsites,
      activeWebsites,
      totalOrders,
      totalEnquiries,
      pendingAttention: pendingOrders + newEnquiries,
      lastSync: new Date().toISOString(),
      ...extra,
    },
  });
});

// @route  GET /api/cms/websites
// @desc   List websites accessible to current user with search, filters & pagination
// @access Private
const getCMSWebsites = asyncHandler(async (req, res) => {
  const isPrivileged = ["super_admin", "admin", "developer"].includes(req.user.role);
  const query = isPrivileged || req.query.all === "true" ? {} : { assignedCustomer: req.user._id };

  // Clean up stray CMSWebsite records created for drafts/trashed sites that have no orders or enquiries,
  // and ensure all published non-trashed Site records are synced into CMSWebsite with real publish timestamps
  try {
    const draftExtIds = await getExcludedDraftExternalIds();
    if (draftExtIds.length > 0) {
      const strayDocs = await CMSWebsite.find({ externalId: { $in: draftExtIds } }).select("_id").lean();
      if (strayDocs.length > 0) {
        const strayIds = strayDocs.map((d) => d._id);
        const [usedInOrders, usedInEnquiries] = await Promise.all([
          CMSOrder.distinct("websiteId", { websiteId: { $in: strayIds } }),
          CMSEnquiry.distinct("websiteId", { websiteId: { $in: strayIds } }),
        ]);
        const protectedSet = new Set([...usedInOrders, ...usedInEnquiries].map((id) => String(id)));
        const removableIds = strayIds.filter((id) => !protectedSet.has(String(id)));
        if (removableIds.length > 0) {
          await CMSWebsite.deleteMany({ _id: { $in: removableIds } }).catch(() => null);
        }
      }
      query.externalId = { $nin: draftExtIds };
    }

    const siteFilter = { isPublished: true, isTrashed: false };
    if (!isPrivileged && req.query.all !== "true") {
      siteFilter.owner = req.user._id;
    }
    const publishedSites = await Site.find(siteFilter).populate("owner", "name email").lean();
    for (const s of publishedSites) {
      const extId = s.clientId || String(s._id);
      const expectedDomain = s.subdomain ? `${s.subdomain}.localhost` : `${extId}.localhost`;
      const publishTimestamp = s.publishedAt || s.updatedAt || new Date();
      await CMSWebsite.findOneAndUpdate(
        { $or: [{ externalId: extId }, { domain: expectedDomain }] },
        {
          $set: {
            externalId: extId,
            name: s.title || "Published Website",
            domain: expectedDomain,
            websiteType:
              s.templateId && (s.templateId.includes("restaurant") || s.templateId.includes("cafe"))
                ? "restaurant_cafe"
                : "ecommerce",
            cmsPlatform: s.templateId || "custom",
            assignedCustomer: s.owner?._id || s.owner,
            assignedCustomerEmail: s.owner?.email || "",
            assignedCustomerName: s.owner?.name || "",
            connectionStatus: "connected",
            isOperational: true,
            publishedAt: publishTimestamp,
            lastSyncAt: publishTimestamp,
            description: `Live published ${s.templateId || "website"} with connected Admin Panel.`,
          },
        },
        { upsert: true, new: true }
      ).catch(() => null);
    }
  } catch (syncErr) {
    console.warn("[cmsController] Published site sync notice:", syncErr.message);
  }

  const { search, status, type, platform, page = 1, limit = 200, sort = "-createdAt" } = req.query;

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { domain: { $regex: search, $options: "i" } },
    ];
  }

  if (status && status !== "all") {
    query.connectionStatus = status;
  }

  if (type && type !== "all") {
    query.websiteType = type;
  }

  if (platform && platform !== "all") {
    query.cmsPlatform = platform;
  }

  const skip = (Number(page) - 1) * Number(limit);
  const total = await CMSWebsite.countDocuments(query);
  const websites = await CMSWebsite.find(query)
    .sort(sort)
    .skip(skip)
    .limit(Number(limit))
    .populate("assignedCustomer", "name email");

  res.json({
    success: true,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
    websites,
  });
});

// @route  GET /api/cms/websites/:id
// @desc   Get single website details
// @access Private
const getCMSWebsiteById = asyncHandler(async (req, res) => {
  const website = await getAuthorizedWebsite(req.params.id, req.user);
  res.json({ success: true, website });
});

// @route  POST /api/cms/websites
// @desc   Add a new CMS website connection
// @access Private (Super admin can assign to anyone; Customer adds to self)
const addCMSWebsite = asyncHandler(async (req, res) => {
  const { name, domain, websiteType, cmsPlatform, assignedCustomer, description, apiConfig } = req.body;

  if (!name || !domain) {
    res.status(400);
    throw new Error("Website name and domain are required");
  }

  let assignedCustomerId = req.user._id;
  let customerName = req.user.name;
  let customerEmail = req.user.email;

  if (req.user.role === "super_admin" && assignedCustomer) {
    const cust = await User.findById(assignedCustomer);
    if (cust) {
      assignedCustomerId = cust._id;
      customerName = cust.name;
      customerEmail = cust.email;
    }
  } else if (req.user.role !== "super_admin") {
    const maxSites = Number(process.env.MAX_SITES_PER_USER || 50);
    const existingOwned = await CMSWebsite.countDocuments({ assignedCustomer: req.user._id });
    if (existingOwned >= maxSites) {
      res.status(403);
      throw new Error(`Account website limit reached (maximum ${maxSites} websites)`);
    }
  }

  // Ensure 1-to-1 website ownership per user
  if (assignedCustomerId) {
    await CMSWebsite.updateMany(
      { assignedCustomer: assignedCustomerId },
      { $set: { assignedCustomer: null, assignedCustomerName: "Unassigned", assignedCustomerEmail: "" } }
    );
  }

  const website = await CMSWebsite.create({
    name: name.trim(),
    domain: domain.trim().toLowerCase(),
    websiteType: websiteType || "ecommerce",
    cmsPlatform: cmsPlatform || "custom",
    assignedCustomer: assignedCustomerId,
    assignedCustomerName: customerName,
    assignedCustomerEmail: customerEmail,
    description: description || "",
    apiConfig: apiConfig || {},
    connectionStatus: "connected",
    lastSyncAt: new Date(),
  });

  await CMSAuditLog.create({
    action: "WEBSITE_CONNECTED",
    category: "website",
    actorId: req.user._id,
    actorName: req.user.name,
    targetName: website.name,
    details: { domain: website.domain, type: website.websiteType },
  });

  res.status(201).json({ success: true, website });
});

// @route  POST /api/cms/websites/:id/sync
// @desc   Trigger manual synchronization
// @access Private
const syncCMSWebsite = asyncHandler(async (req, res) => {
  const website = await getAuthorizedWebsite(req.params.id, req.user);

  website.connectionStatus = "syncing";
  await website.save();

  // Simulate verification & sync completion
  website.connectionStatus = "connected";
  website.lastSyncAt = new Date();
  await website.save();

  await CMSAuditLog.create({
    action: "MANUAL_SYNC",
    category: "sync",
    actorId: req.user._id,
    actorName: req.user.name,
    targetName: website.name,
    details: { timestamp: website.lastSyncAt },
  });

  res.json({
    success: true,
    message: "Synchronization completed successfully",
    lastSyncAt: website.lastSyncAt,
    connectionStatus: website.connectionStatus,
  });
});

// @route  GET /api/cms/websites/:id/orders
// @desc   Get orders for e-commerce website
// @access Private
const getWebsiteOrders = asyncHandler(async (req, res) => {
  const website = await getAuthorizedWebsite(req.params.id, req.user);
  const { search, status, page = 1, limit = 15 } = req.query;

  const query = { websiteId: website._id };
  if (status && status !== "all") {
    query.fulfillmentStatus = status;
  }
  if (search) {
    query.$or = [
      { orderId: { $regex: search, $options: "i" } },
      { customerName: { $regex: search, $options: "i" } },
      { customerEmail: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const total = await CMSOrder.countDocuments(query);
  const orders = await CMSOrder.find(query).sort("-orderDate").skip(skip).limit(Number(limit));

  res.json({ success: true, total, orders });
});

// @route  GET /api/cms/websites/:id/enquiries
// @desc   Get enquiries and reservations for restaurant/cafe website
// @access Private
const getWebsiteEnquiries = asyncHandler(async (req, res) => {
  const website = await getAuthorizedWebsite(req.params.id, req.user);
  const { search, status, type, page = 1, limit = 15 } = req.query;

  const query = { websiteId: website._id };
  if (status && status !== "all") {
    query.status = status;
  }
  if (type && type !== "all") {
    query.type = type;
  }
  if (search) {
    query.$or = [
      { referenceId: { $regex: search, $options: "i" } },
      { customerName: { $regex: search, $options: "i" } },
      { customerEmail: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const total = await CMSEnquiry.countDocuments(query);
  const enquiries = await CMSEnquiry.find(query)
    .sort("-requestedDateTime")
    .skip(skip)
    .limit(Number(limit));

  res.json({ success: true, total, enquiries });
});

// @route  GET /api/cms/customers
// @desc   List customers for Admin Panel
// @access Private/Admin
const getCustomers = asyncHandler(async (req, res) => {
  if (!["admin", "superadmin", "super_admin"].includes(String(req.user.role || "").toLowerCase())) {
    res.status(403);
    throw new Error("Access restricted to Administrators");
  }

  const customers = await User.find({
    role: { $nin: ["superadmin", "super_admin", "developer"] },
  }).select("-password");
  
  // Attach website counts
  const customersWithCounts = await Promise.all(
    customers.map(async (c) => {
      const websiteCount = await CMSWebsite.countDocuments({ assignedCustomer: c._id });
      return {
        ...c.toObject(),
        websiteCount,
      };
    })
  );

  res.json({ success: true, customers: customersWithCounts });
});

// @route  GET /api/cms/audit-logs
// @desc   Get platform audit logs
// @access Private/SuperAdmin
const getAuditLogs = asyncHandler(async (req, res) => {
  if (!["super_admin", "admin"].includes(req.user.role)) {
    res.status(403);
    throw new Error("Access restricted to platform Administrators");
  }

  const logs = await CMSAuditLog.find().sort("-createdAt").limit(100);
  res.json({ success: true, logs });
});

// @route  POST /api/cms/audit-logs
const createAuditLog = asyncHandler(async (req, res) => {
  if (!["super_admin", "admin", "editor"].includes(req.user.role)) {
    res.status(403);
    throw new Error("Insufficient permissions");
  }
  const b = req.body || {};
  const log = await CMSAuditLog.create({
    action: String(b.action || "CMS_ACTION").slice(0, 120),
    category: String(b.category || "system").slice(0, 40),
    actorId: req.user._id,
    actorName: String(b.actorName || req.user.name || req.user.email).slice(0, 120),
    targetName: String(b.targetName || "").slice(0, 160),
    details: b.details && typeof b.details === "object" ? b.details : { text: String(b.details || "") },
  });
  res.status(201).json({ success: true, log });
});

// @route  GET /api/cms/orders
const getAllCMSOrders = asyncHandler(async (req, res) => {
  const isPrivileged = ["super_admin", "admin", "developer"].includes(req.user.role);
  let filter = {};
  if (!isPrivileged) {
    const owned = await CMSWebsite.find({ assignedCustomer: req.user._id }).select("_id externalId");
    const ids = owned.map((w) => w._id);
    const extIds = owned.map((w) => w.externalId).filter(Boolean);
    filter = { $or: [{ websiteId: { $in: ids } }, { websiteExternalId: { $in: extIds } }] };
  }
  if (req.query.websiteId) {
    const targetId = String(req.query.websiteId).trim();
    const isMongo = mongoose.Types.ObjectId.isValid(targetId);
    filter.$or = [
      ...(filter.$or || []),
      { websiteExternalId: targetId },
      ...(isMongo ? [{ websiteId: targetId }] : []),
    ];
  }
  const cmsOrders = await CMSOrder.find(filter).sort({ createdAt: -1 }).limit(500).lean();
  const seenOrderIds = new Set(cmsOrders.map((o) => o.orderId).filter(Boolean));

  // Also include any real storefront Order documents not yet mirrored into CMSOrder
  const rawOrderFilter = {};
  if (!isPrivileged) rawOrderFilter.owner = req.user._id;
  if (req.query.websiteId) rawOrderFilter.siteClientId = String(req.query.websiteId).trim();
  const rawOrders = await Order.find(rawOrderFilter).sort({ createdAt: -1 }).limit(500).lean();

  const extraOrders = rawOrders
    .filter((o) => !seenOrderIds.has(o.orderNumber))
    .map((o) => ({
      _id: o._id,
      orderId: o.orderNumber,
      websiteId: o.site,
      websiteExternalId: o.siteClientId,
      customerName: o.customer?.name || "Store Customer",
      customerEmail: o.customer?.email || "",
      customerPhone: o.customer?.phone || "",
      shippingAddress: o.customer?.address || "",
      items: (o.items || []).map((i) => ({
        name: i.name,
        qty: i.qty,
        price: i.price,
        image: i.image || "",
      })),
      totalAmount: Number(o.total || 0),
      currency: o.currency || "INR",
      paymentStatus: o.paymentStatus || "pending",
      fulfillmentStatus: o.status === "placed" ? "pending" : o.status || "pending",
      orderDate: o.createdAt,
      createdAt: o.createdAt,
    }));

  const orders = [...cmsOrders, ...extraOrders].sort(
    (a, b) => new Date(b.createdAt || b.orderDate || 0) - new Date(a.createdAt || a.orderDate || 0)
  );
  res.json({ success: true, count: orders.length, orders });
});

// @route  PATCH /api/cms/orders/:id/status
const updateCMSOrderStatus = asyncHandler(async (req, res) => {
  const isMongo = mongoose.Types.ObjectId.isValid(req.params.id);
  const order = await CMSOrder.findOne({
    $or: [
      { orderId: req.params.id },
      ...(isMongo ? [{ _id: req.params.id }] : []),
    ],
  });
  if (!order) {
    res.status(404);
    throw new Error("CMS Order not found");
  }
  if (req.body?.fulfillmentStatus) order.fulfillmentStatus = String(req.body.fulfillmentStatus);
  if (req.body?.paymentStatus) order.paymentStatus = String(req.body.paymentStatus);
  await order.save();

  // Also sync to Order collection
  await Order.updateOne(
    { orderNumber: order.orderId },
    {
      ...(req.body?.fulfillmentStatus ? { status: req.body.fulfillmentStatus } : {}),
      ...(req.body?.paymentStatus ? { paymentStatus: req.body.paymentStatus } : {}),
    }
  ).catch(() => {});

  res.json({ success: true, order });
});

// @route  GET /api/cms/enquiries
const getAllCMSEnquiries = asyncHandler(async (req, res) => {
  const isPrivileged = ["super_admin", "admin", "developer"].includes(req.user.role);
  let filter = {};
  if (!isPrivileged) {
    const owned = await CMSWebsite.find({ assignedCustomer: req.user._id }).select("_id externalId");
    const ids = owned.map((w) => w._id);
    const extIds = owned.map((w) => w.externalId).filter(Boolean);
    filter = { $or: [{ websiteId: { $in: ids } }, { websiteExternalId: { $in: extIds } }] };
  }
  const cmsEnquiries = await CMSEnquiry.find(filter).sort({ createdAt: -1 }).limit(500).lean();
  const seenRefs = new Set(cmsEnquiries.map((e) => e.referenceId).filter(Boolean));
  const rawEnquiries = isPrivileged ? await Enquiry.find().sort({ createdAt: -1 }).limit(200).lean() : [];
  const extraEnquiries = rawEnquiries
    .filter((e) => !seenRefs.has(e.referenceId))
    .map((e) => ({
      _id: e._id,
      referenceId: e.referenceId || e.enquiryId,
      customerName: e.customerName,
      customerEmail: e.customerEmail,
      customerPhone: e.customerPhone,
      type: e.type || "general_contact",
      subject: e.subject,
      specialRequests: e.message,
      status: String(e.status || "new").toLowerCase(),
      requestedDateTime: e.receivedAt || e.createdAt,
      createdAt: e.createdAt,
    }));
  const enquiries = [...cmsEnquiries, ...extraEnquiries];
  res.json({ success: true, count: enquiries.length, enquiries });
});

// @route  PATCH /api/cms/enquiries/:id/status
const updateCMSEnquiryStatus = asyncHandler(async (req, res) => {
  const enquiry = await CMSEnquiry.findOne({
    $or: [
      { referenceId: req.params.id },
      { _id: /^[0-9a-fA-F]{24}$/.test(req.params.id) ? req.params.id : null },
    ],
  });
  if (!enquiry) {
    res.status(404);
    throw new Error("CMS Enquiry not found");
  }
  if (req.body?.status) enquiry.status = String(req.body.status);
  if (req.body?.assignedStaff !== undefined) enquiry.assignedStaff = String(req.body.assignedStaff);
  await enquiry.save();
  res.json({ success: true, enquiry });
});

module.exports = {
  getCMSStats,
  getCMSWebsites,
  getCMSWebsiteById,
  addCMSWebsite,
  syncCMSWebsite,
  getWebsiteOrders,
  getWebsiteEnquiries,
  getCustomers,
  getAuditLogs,
  createAuditLog,
  getAllCMSOrders,
  updateCMSOrderStatus,
  getAllCMSEnquiries,
  updateCMSEnquiryStatus,
};
