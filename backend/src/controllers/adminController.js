const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const User = require("../models/User");
const Site = require("../models/Site");
const SiteSetting = require("../models/SiteSetting");
const UserData = require("../models/UserData");
const Upload = require("../models/Upload");
const FormResponse = require("../models/FormResponse");
const FormSubmission = require("../models/FormSubmission");
const ElectroCustomer = require("../models/ElectroCustomer");
const ElectroOrder = require("../models/ElectroOrder");
const ElectroActivity = require("../models/ElectroActivity");
const AuditLog = require("../models/AuditLog");
const StaffMember = require("../models/StaffMember");
const PublishedSite = require("../models/PublishedSite");
const SiteCollaborator = require("../models/SiteCollaborator");
const Submission = require("../models/Submission");
const Order = require("../models/Order");
const SiteVersion = require("../models/SiteVersion");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");
const PageView = require("../models/PageView");
const Notification = require("../models/Notification");
const SiteTheme = require("../models/SiteTheme");
const Page = require("../models/Page");
const UserPreference = require("../models/UserPreference");
const Design = require("../models/Design");
const Asset = require("../models/Asset");
const SyncItem = require("../models/SyncItem");
const Ticket = require("../models/Ticket");
const { isSuperAdminRole, normalizeRole } = require("../middleware/auth");
const { normalizeTicketAttachments, serializeTicket } = require("../utils/ticketHelpers");
const { ROLES } = User;

const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const fail = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};
const isId = (id) => mongoose.Types.ObjectId.isValid(id);

async function lastSuperAdminGuard(res, userBeingChanged, newRole, newStatus) {
  if (!isSuperAdminRole(userBeingChanged.role)) return;
  const isDemoting = newRole && !isSuperAdminRole(newRole);
  const isSuspending = newStatus && newStatus !== "active";
  if (!isDemoting && !isSuspending) return;

  const count = await User.countDocuments({
    role: { $in: ["superadmin", "super_admin"] },
    status: "active",
  });
  if (count <= 1) {
    fail(res, 400, "Cannot demote or suspend the last active super admin");
  }
}

// GET /api/admin/users?q=&role=&status=&page=&limit=
const listUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const filter = {};

  if (req.query.role && ROLES.includes(req.query.role)) filter.role = req.query.role;
  if (req.query.status && ["active", "suspended"].includes(req.query.status)) filter.status = req.query.status;
  if (req.query.q) {
    const re = new RegExp(escapeRe(req.query.q), "i");
    filter.$or = [{ name: re }, { email: re }, { company: re }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  const uids = users.map((u) => u._id);
  const siteCounts = await Site.aggregate([
    { $match: { owner: { $in: uids }, isTrashed: false } },
    { $group: { _id: "$owner", count: { $sum: 1 } } },
  ]);
  const siteMap = new Map(siteCounts.map((s) => [String(s._id), s.count]));

  res.json({
    success: true,
    count: users.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    users: users.map((u) => ({
      ...u,
      sitesCount: siteMap.get(String(u._id)) || 0,
    })),
  });
});

// POST /api/admin/users
const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, company, phone } = req.body;
  if (!name || !email || !password) fail(res, 400, "Name, email and password are required");

  const callerIsSuperAdmin = isSuperAdminRole(req.user?.role);
  if (!callerIsSuperAdmin && role !== undefined) {
    fail(res, 403, "Forbidden: Only Super Admin can assign account roles.");
  }
  if (role && !ROLES.includes(role)) fail(res, 400, `role must be one of: ${ROLES.join(", ")}`);

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) fail(res, 409, "A user with that email already exists");

  const user = await User.create({
    name,
    email,
    password,
    role: callerIsSuperAdmin ? role || "admin" : "admin",
    company: company || "",
    phone: phone || "",
  });

  res.status(201).json({ success: true, user });
});

// PATCH /api/admin/users/:id
const updateUser = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) fail(res, 404, "User not found");
  const user = await User.findById(req.params.id);
  if (!user) fail(res, 404, "User not found");

  const { name, email, role, status, company, phone, password } = req.body;
  const callerIsSuperAdmin = isSuperAdminRole(req.user?.role);
  const isSelf = String(req.user._id) === String(req.params.id);

  // Never allow users to modify their own role or non-SuperAdmin to modify roles
  if (role !== undefined) {
    if (isSelf && normalizeRole(role) !== normalizeRole(user.role)) {
      fail(res, 403, "Forbidden: Users cannot modify their own role.");
    }
    if (!callerIsSuperAdmin && normalizeRole(role) !== normalizeRole(user.role)) {
      fail(res, 403, "Forbidden: Only Super Admin can modify account roles.");
    }
  }
  if (!callerIsSuperAdmin && (isSuperAdminRole(user.role) || normalizeRole(user.role) === "developer")) {
    fail(res, 403, "Forbidden: You cannot modify a privileged account.");
  }

  await lastSuperAdminGuard(res, user, role, status);

  if (role && !ROLES.includes(role)) fail(res, 400, `role must be one of: ${ROLES.join(", ")}`);
  if (status && !["active", "suspended"].includes(status)) fail(res, 400, "status must be active or suspended");

  if (email && email.toLowerCase() !== user.email) {
    const clash = await User.findOne({ email: email.toLowerCase() });
    if (clash) fail(res, 409, "Email already in use");
    user.email = email.toLowerCase();
  }

  if (typeof name === "string" && name.trim()) user.name = name.trim();
  if (role && callerIsSuperAdmin && !isSelf) user.role = role;
  if (status) user.status = status;
  if (company !== undefined) user.company = company;
  if (phone !== undefined) user.phone = phone;

  if (password && password.length >= 6) {
    user.password = password;
    user.tokenVersion += 1;
  }
  if (status === "suspended") user.tokenVersion += 1;

  await user.save();
  res.json({ success: true, user });
});

// POST /api/admin/users/:id/force-logout
const forceLogout = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) fail(res, 404, "User not found");
  const user = await User.findById(req.params.id);
  if (!user) fail(res, 404, "User not found");
  user.tokenVersion += 1;
  await user.save();
  res.json({ success: true, message: `Invalidated all active sessions for ${user.email}` });
});

// POST /api/admin/users/force-logout-all
const forceLogoutAll = asyncHandler(async (req, res) => {
  const r = await User.updateMany({}, { $inc: { tokenVersion: 1 } });
  res.json({ success: true, message: `Signed out all users (${r.modifiedCount} accounts updated)` });
});

// DELETE /api/admin/users/:id
const deleteUser = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) fail(res, 404, "User not found");
  if (String(req.user._id) === String(req.params.id)) {
    fail(res, 400, "You cannot delete your own account from the admin panel");
  }

  const user = await User.findById(req.params.id);
  if (!user) fail(res, 404, "User not found");
  await lastSuperAdminGuard(res, user, "viewer", undefined);

  const owner = user._id;
  await Promise.all(
    [
      Site,
      SiteSetting,
      UserData,
      Upload,
      FormResponse,
      FormSubmission,
      ElectroCustomer,
      ElectroOrder,
      ElectroActivity,
      AuditLog,
      StaffMember,
      PublishedSite,
      Submission,
      Order,
      SiteVersion,
      Product,
      Coupon,
      PageView,
      SiteTheme,
      Page,
      Design,
      Asset,
      SyncItem,
    ].map((M) => M.deleteMany({ owner }))
  );
  await SiteCollaborator.deleteMany({ $or: [{ owner }, { user: owner }] });
  await Notification.deleteMany({ user: owner });
  await UserPreference.deleteMany({ user: owner });
  await user.deleteOne();
  res.json({ success: true, message: "User and all of their data were deleted" });
});

// GET /api/admin/sites?q=&owner=&trashed=&page=&limit=
const listAllSites = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 25));
  const filter = {};

  if (req.query.owner && isId(req.query.owner)) filter.owner = req.query.owner;
  if (req.query.trashed === "true") filter.isTrashed = true;
  else if (req.query.trashed === "false") filter.isTrashed = false;

  if (req.query.q) {
    const re = new RegExp(escapeRe(req.query.q), "i");
    filter.$or = [{ title: re }, { subdomain: re }, { customDomain: re }];
  }

  const [sites, total] = await Promise.all([
    Site.find(filter)
      .populate("owner", "name email role status")
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Site.countDocuments(filter),
  ]);

  res.json({ success: true, count: sites.length, total, page, pages: Math.ceil(total / limit), sites });
});

// GET /api/admin/stats
const stats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    activeUsers,
    suspendedUsers,
    totalSites,
    publishedSites,
    trashedSites,
    rolesAgg,
    recentLogins,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ status: "active" }),
    User.countDocuments({ status: "suspended" }),
    Site.countDocuments(),
    Site.countDocuments({ isPublished: true, isTrashed: false }),
    Site.countDocuments({ isTrashed: true }),
    User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
    User.find({ lastLoginAt: { $ne: null } })
      .sort({ lastLoginAt: -1 })
      .limit(10)
      .select("name email role lastLoginAt")
      .lean(),
  ]);

  res.json({
    success: true,
    stats: {
      users: {
        total: totalUsers,
        active: activeUsers,
        suspended: suspendedUsers,
        byRole: Object.fromEntries(rolesAgg.map((r) => [r._id, r.count])),
      },
      sites: {
        total: totalSites,
        published: publishedSites,
        trashed: trashedSites,
      },
      recentLogins,
    },
  });
});

// GET /api/admin/audit-logs
const listAuditLogs = asyncHandler(async (req, res) => {
  const limit = Math.min(250, Math.max(1, parseInt(req.query.limit, 10) || 100));
  const docs = await AuditLog.find().sort({ createdAt: -1 }).limit(limit).lean();
  const logs = docs.map((d) => ({
    id: d.logId,
    _id: d._id,
    actor: d.actor || (d.data && d.data.actor) || "",
    user: (d.data && d.data.user) || d.actor || "",
    action: d.action,
    target: (d.data && d.data.target) || "",
    severity: d.severity || "info",
    status: (d.data && d.data.status) || "success",
    ip: d.ip || "127.0.0.1",
    timestamp: (d.data && d.data.timestamp) || d.createdAt,
    details: (d.data && d.data.details) || "",
    ...d.data,
  }));
  res.json({ success: true, count: logs.length, logs });
});

// POST /api/admin/audit-logs
const addAuditLog = asyncHandler(async (req, res) => {
  const b = req.body || {};
  const logId = String(b.id || b.logId || `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const doc = await AuditLog.findOneAndUpdate(
    { owner: req.user._id, logId },
    {
      $setOnInsert: {
        owner: req.user._id,
        logId,
        actor: String(b.actor || b.user || req.user.email || "").slice(0, 140),
        action: String(b.action || "ADMIN_ACTION").slice(0, 160),
        severity: String(b.severity || "info").slice(0, 30),
        ip: String(b.ip || req.ip || ""),
        data: b,
      },
    },
    { upsert: true, new: true }
  );
  res.status(201).json({ success: true, log: doc });
});

// GET /api/admin/staff
const listStaff = asyncHandler(async (req, res) => {
  const docs = await StaffMember.find().sort({ seq: 1, createdAt: 1 }).limit(500).lean();
  const staff = docs.map((d) => ({
    ...(d.data || {}),
    id: d.staffId,
    name: d.name,
    email: d.email,
    role: d.role,
  }));
  res.json({ success: true, count: staff.length, staff });
});

// POST /api/admin/staff   { staff: [...] } or single staff member
const saveStaff = asyncHandler(async (req, res) => {
  const items = Array.isArray(req.body?.staff) ? req.body.staff : [req.body];
  const saved = [];
  for (let i = 0; i < items.length; i++) {
    const m = items[i];
    if (!m || (!m.email && !m.name)) continue;
    const staffId = String(m.id || m.staffId || `staff_${Date.now()}_${i}`);
    const { password: _dropPassword, ...safeData } = m;
    const doc = await StaffMember.findOneAndUpdate(
      { staffId },
      {
        $set: {
          owner: req.user._id,
          staffId,
          name: String(m.name || "").trim(),
          email: String(m.email || "").trim().toLowerCase(),
          role: String(m.role || "Editor").trim(),
          seq: i,
          data: safeData,
        },
      },
      { upsert: true, new: true }
    );
    saved.push(doc);
  }
  res.status(201).json({ success: true, count: saved.length });
});

// DELETE /api/admin/staff/:staffId
const deleteStaff = asyncHandler(async (req, res) => {
  await StaffMember.findOneAndDelete({ staffId: req.params.staffId });
  res.json({ success: true });
});

// POST /api/admin/tickets - Admin Panel submits engineering ticket to Developer queue
const submitTicket = asyncHandler(async (req, res) => {
  const {
    fromName,
    issue,
    description,
    subject,
    message,
    severity,
    priority,
    category,
    attachments,
    screenshots,
    images,
    id,
  } = req.body || {};
  const finalIssue = String(issue || subject || "").trim();
  const finalDesc = String(description || message || "").trim();
  const finalFrom = String(fromName || req.user?.name || req.user?.email || "Admin User").trim();

  if (!finalIssue || !finalDesc) {
    fail(res, 400, "Issue summary and description are required.");
  }

  const now = new Date().toISOString();
  const ticketId = String(id || `DEV-${Math.floor(1000 + Math.random() * 9000)}`).trim();
  const rawSev = severity || priority || "medium";
  const safeSeverity = ["low", "medium", "high", "critical"].includes(rawSev) ? rawSev : "medium";
  const safeAttachments = normalizeTicketAttachments(attachments || screenshots || images);
  const created = await Ticket.create({
    ticketId,
    fromName: finalFrom,
    issue: finalIssue,
    description: finalDesc,
    severity: safeSeverity,
    status: "open",
    category: String(category || "Operations").trim(),
    attachments: safeAttachments,
    createdBy: req.user?._id || undefined,
    history: [{ timestamp: now, event: `Ticket logged by ${finalFrom}` }],
  });
  res.status(201).json({ success: true, data: serializeTicket(created) });
});

module.exports = {
  listUsers,
  createUser,
  updateUser,
  forceLogout,
  forceLogoutAll,
  deleteUser,
  listAllSites,
  stats,
  listAuditLogs,
  addAuditLog,
  listStaff,
  saveStaff,
  deleteStaff,
  submitTicket,
};
