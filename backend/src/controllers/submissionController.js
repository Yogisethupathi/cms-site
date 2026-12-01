const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const Site = require("../models/Site");
const User = require("../models/User");
const Submission = require("../models/Submission");
const { sendMail, escapeHtml } = require("../services/mailer");
const { notify } = require("../services/notifier");
const { EMAIL_RE, cleanObject, clamp } = require("../utils/validators");

const TYPES = ["reservation", "booking", "enquiry", "contact", "franchise", "newsletter", "feedback", "other"];
const STATUSES = ["new", "confirmed", "done", "spam"];
const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const fail = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};

async function notifyOwner(site, sub) {
  try {
    const owner = await User.findById(site.owner).select("email name");
    if (!owner) return;
    const lines = [
      `Type: ${sub.type}`,
      sub.name && `Name: ${sub.name}`,
      sub.email && `Email: ${sub.email}`,
      sub.phone && `Phone: ${sub.phone}`,
      sub.message && `Message: ${sub.message}`,
      ...Object.entries(sub.data || {}).map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`),
    ].filter(Boolean);
    await sendMail({
      to: owner.email,
      subject: `New ${sub.type} on ${site.title}`,
      text: `You received a new ${sub.type} on "${site.title}".\n\n${lines.join("\n")}`,
      html: `<p>You received a new <b>${escapeHtml(sub.type)}</b> on <b>${escapeHtml(site.title)}</b>.</p><pre>${escapeHtml(lines.join("\n"))}</pre>`,
    });
  } catch (e) {
    /* never block the visitor */
  }
}

// POST /api/public/submissions/:siteId    (no auth — site visitors)
// body: { type, name, email, phone, message, data:{...}, sourceBlock, website(honeypot) }
const submitPublic = asyncHandler(async (req, res) => {
  const { siteId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(siteId)) fail(res, 404, "Site not found");
  const site = await Site.findOne({ _id: siteId, isTrashed: false }).select("owner clientId title");
  if (!site) fail(res, 404, "Site not found");

  const b = req.body || {};
  // Honeypot: real visitors never fill the hidden "website" field. Pretend success to bots.
  if (b.website) return res.status(201).json({ success: true, id: "ok" });

  const type = TYPES.includes(b.type) ? b.type : "enquiry";
  const email = clamp(b.email, 200).toLowerCase();
  if (email && !EMAIL_RE.test(email)) fail(res, 400, "Email address is not valid");
  if (type === "newsletter" && !email) fail(res, 400, "Email is required to subscribe");

  const data = cleanObject(b.data && typeof b.data === "object" ? b.data : {});
  if (JSON.stringify(data).length > 20000) fail(res, 413, "Submission is too large");
  if (!email && !clamp(b.name, 1) && !clamp(b.phone, 1) && !clamp(b.message, 1) && !Object.keys(data).length) {
    fail(res, 400, "Submission is empty");
  }

  if (type === "newsletter") {
    const exists = await Submission.exists({ site: site._id, type: "newsletter", email });
    if (exists) return res.json({ success: true, id: "existing", message: "You're already subscribed" });
  }

  const sub = await Submission.create({
    owner: site.owner,
    site: site._id,
    siteClientId: site.clientId,
    type,
    name: clamp(b.name, 120),
    email,
    phone: clamp(b.phone, 30),
    message: clamp(b.message, 5000),
    data,
    sourceBlock: clamp(b.sourceBlock, 80),
    ip: req.ip || "",
  });
  notifyOwner(site, sub); // fire and forget
  notify(site.owner, { type: "submission", title: `New ${sub.type}${sub.name ? ` from ${sub.name}` : ""}`, body: sub.message.slice(0, 140), link: "#submissions", data: { submissionId: sub._id } });
  res.status(201).json({ success: true, id: sub._id });
});

async function ownerFilter(req) {
  const filter = { owner: req.user._id };
  if (typeof req.query.siteId === "string" && req.query.siteId) {
    const s = req.query.siteId;
    if (mongoose.Types.ObjectId.isValid(s) && s.length === 24) {
      const site = await Site.findOne({ _id: s, owner: req.user._id }).select("clientId");
      filter.siteClientId = site ? site.clientId : "__none__";
    } else filter.siteClientId = s;
  }
  if (TYPES.includes(req.query.type)) filter.type = req.query.type;
  if (STATUSES.includes(req.query.status)) filter.status = req.query.status;
  if (typeof req.query.q === "string" && req.query.q.trim()) {
    const re = new RegExp(escapeRe(req.query.q.trim()), "i");
    filter.$or = [{ name: re }, { email: re }, { phone: re }, { message: re }];
  }
  const range = {};
  if (req.query.from && !Number.isNaN(new Date(req.query.from))) range.$gte = new Date(req.query.from);
  if (req.query.to && !Number.isNaN(new Date(req.query.to))) range.$lte = new Date(req.query.to);
  if (Object.keys(range).length) filter.createdAt = range;
  return filter;
}

// GET /api/submissions?siteId=&type=&status=&q=&from=&to=&page=&limit=
const list = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 25));
  const filter = await ownerFilter(req);
  const [total, rows] = await Promise.all([
    Submission.countDocuments(filter),
    Submission.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
  ]);
  res.json({ success: true, total, page, pages: Math.ceil(total / limit) || 1, submissions: rows });
});

// GET /api/submissions/stats?siteId=
const stats = asyncHandler(async (req, res) => {
  const filter = { owner: req.user._id };
  if (req.query.siteId) filter.siteClientId = String(req.query.siteId);
  const rows = await Submission.find(filter).select("type status").lean();
  const byStatus = {};
  const byType = {};
  for (const r of rows) {
    byStatus[r.status] = (byStatus[r.status] || 0) + 1;
    byType[r.type] = (byType[r.type] || 0) + 1;
  }
  res.json({ success: true, total: rows.length, unread: byStatus.new || 0, byStatus, byType });
});

// PATCH /api/submissions/:id   { status?, note? }
const update = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) fail(res, 404, "Submission not found");
  const sub = await Submission.findOne({ _id: req.params.id, owner: req.user._id });
  if (!sub) fail(res, 404, "Submission not found");
  if (req.body.status !== undefined) {
    if (!STATUSES.includes(req.body.status)) fail(res, 400, `status must be one of: ${STATUSES.join(", ")}`);
    sub.status = req.body.status;
  }
  if (req.body.note !== undefined) sub.note = clamp(req.body.note, 2000);
  await sub.save();
  res.json({ success: true, submission: sub });
});

// DELETE /api/submissions/:id
const remove = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) fail(res, 404, "Submission not found");
  const out = await Submission.deleteOne({ _id: req.params.id, owner: req.user._id });
  if (!out.deletedCount) fail(res, 404, "Submission not found");
  res.json({ success: true, message: "Submission deleted" });
});

const cell = (v) => {
  let s = v === undefined || v === null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

// GET /api/submissions/export.csv  (same filters as the list)
const exportCsv = asyncHandler(async (req, res) => {
  const rows = await Submission.find(await ownerFilter(req)).sort({ createdAt: -1 }).limit(10000).lean();
  const lines = [["Received", "Type", "Status", "Name", "Email", "Phone", "Message", "Details"].map(cell).join(",")];
  for (const r of rows) {
    lines.push([new Date(r.createdAt).toISOString(), r.type, r.status, r.name, r.email, r.phone, r.message, r.data].map(cell).join(","));
  }
  res.set({ "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="submissions.csv"' });
  res.send(lines.join("\r\n"));
});

module.exports = { submitPublic, list, stats, update, remove, exportCsv };