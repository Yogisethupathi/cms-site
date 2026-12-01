const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const Site = require("../models/Site");
const FormResponse = require("../models/FormResponse");
const FormSubmission = require("../models/FormSubmission");
const { HttpError, assertValidId, clamp } = require("../utils/validators");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_TEXT = 5000;

/** Find a block by id in site.blocks and in every page of site.pages. */
function findBlock(site, blockId) {
  const lists = [];
  if (Array.isArray(site.blocks)) lists.push(site.blocks);
  if (Array.isArray(site.pages)) {
    for (const p of site.pages) if (p && Array.isArray(p.blocks)) lists.push(p.blocks);
  }
  for (const list of lists) {
    const hit = list.find((b) => b && String(b.id) === String(blockId));
    if (hit) return hit;
  }
  return null;
}

function normaliseValue(field, raw) {
  if (field.type === "checkbox") return raw === true || raw === "true" || raw === "on";
  if (field.type === "rating") return Number(raw) || 0;
  if (Array.isArray(raw)) return raw.map((v) => String(v).slice(0, 500)).slice(0, 50);
  if (raw === undefined || raw === null) return "";
  return String(raw).slice(0, MAX_TEXT);
}

// POST /api/public/sites/:siteId/forms/:blockId/submissions (no auth)
const submitForm = asyncHandler(async (req, res) => {
  assertValidId(req.params.siteId, "site id");
  const { blockId } = req.params;

  // honeypot: bots fill hidden inputs. Pretend success.
  if (req.body && req.body._hp) return res.status(201).json({ success: true });

  const site = await Site.findOne({ _id: req.params.siteId, isTrashed: false });
  if (!site) throw new HttpError(404, "Form not found");

  const block = findBlock(site, blockId);
  if (!block || !Array.isArray(block.fields) || !block.fields.length) {
    throw new HttpError(404, "Form not found — save the site in the editor first");
  }

  const values = req.body && typeof req.body.values === "object" && req.body.values ? req.body.values : {};
  const errors = {};
  const answers = block.fields.map((f) => {
    const value = normaliseValue(f, values[f.id]);
    const empty =
      f.type === "checkbox" ? !value : f.type === "rating" ? !value : String(value).trim() === "";
    if (f.required && empty) errors[f.id] = `${f.label || "This field"} is required`;
    if (f.type === "email" && value && !EMAIL_RE.test(value)) errors[f.id] = "Please enter a valid email address";
    return { fieldId: String(f.id), label: String(f.label || ""), type: String(f.type || "text"), value };
  });

  if (Object.keys(errors).length) {
    return res.status(400).json({ success: false, message: Object.values(errors)[0], errors });
  }

  const submission = await FormSubmission.create({
    site: site._id,
    blockId: String(blockId),
    answers,
    ip: req.ip || "",
    userAgent: String(req.get("user-agent") || "").slice(0, 500),
  });

  // Also create legacy FormResponse for backward compatibility
  try {
    const submissionId = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const storageKey = `sites_clone_form_responses_${site.clientId || site._id}_${clamp(blockId, 80)}`;
    await FormResponse.create({
      owner: site.owner,
      site: site._id,
      siteClientId: site.clientId || String(site._id),
      blockId: clamp(blockId, 80),
      storageKey,
      submissionId,
      answers,
      submittedAt: new Date(),
    });
  } catch (err) {}

  res.status(201).json({ success: true, submissionId: submission._id });
});

// @route POST /api/public/forms/:siteId/:blockId (legacy public form)
const submitPublicForm = asyncHandler(async (req, res) => {
  const { siteId, blockId } = req.params;
  const isMongo = mongoose.Types.ObjectId.isValid(siteId);
  const site = await Site.findOne({
    ...(isMongo ? { _id: siteId } : { clientId: siteId }),
    isTrashed: false,
  }).select("owner clientId _id blocks pages");
  if (!site) {
    res.status(404);
    throw new Error("Site not found");
  }

  const raw = req.body && req.body.answers;
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 60) {
    res.status(400);
    throw new Error("`answers` must be a non-empty array (max 60 fields)");
  }
  const answers = raw.map((a) => ({
    fieldId: clamp(a && a.fieldId, 80),
    label: clamp(a && a.label, 200),
    type: clamp(a && a.type, 40),
    value:
      typeof (a && a.value) === "boolean" || typeof (a && a.value) === "number"
        ? a.value
        : clamp(a && a.value, 5000),
  }));

  const submissionId = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const submittedAt = new Date();
  const storageKey = `sites_clone_form_responses_${site.clientId}_${clamp(blockId, 80)}`;

  const [doc] = await Promise.all([
    FormResponse.create({
      owner: site.owner,
      site: site._id,
      siteClientId: site.clientId,
      blockId: clamp(blockId, 80),
      storageKey,
      submissionId,
      answers,
      submittedAt,
    }),
    FormSubmission.create({
      site: site._id,
      blockId: clamp(blockId, 80),
      answers,
      ip: req.ip || "",
      userAgent: String(req.get("user-agent") || "").slice(0, 500),
    }),
  ]);

  res.status(201).json({
    success: true,
    message: "Response recorded",
    submissionId: doc.submissionId,
    submittedAt,
    storageKey,
  });
});

async function ownedSite(req) {
  assertValidId(req.params.siteId, "site id");
  const site = await Site.findOne({ _id: req.params.siteId, owner: req.user._id });
  if (!site) throw new HttpError(404, "Site not found");
  return site;
}

// GET /api/sites/:siteId/forms
const listForms = asyncHandler(async (req, res) => {
  const site = await ownedSite(req);
  const blocks = [];
  const walk = (list) => {
    for (const b of list || []) {
      if (b && (b.type === "form" || b.type === "form-block" || Array.isArray(b.fields))) {
        blocks.push({ id: String(b.id), title: b.title || "Form", fieldCount: (b.fields || []).length });
      }
    }
  };
  walk(site.blocks);
  for (const p of site.pages || []) walk(p && p.blocks);

  const stats = await FormSubmission.aggregate([
    { $match: { site: site._id } },
    {
      $group: {
        _id: "$blockId",
        total: { $sum: 1 },
        unread: { $sum: { $cond: ["$isRead", 0, 1] } },
        lastSubmittedAt: { $max: "$createdAt" },
      },
    },
  ]);
  const statMap = Object.fromEntries(stats.map((s) => [s._id, s]));

  res.json({
    success: true,
    forms: blocks.map((b) => ({
      blockId: b.id,
      title: b.title,
      fieldCount: b.fieldCount,
      totalSubmissions: statMap[b.id]?.total || 0,
      unreadCount: statMap[b.id]?.unread || 0,
      lastSubmittedAt: statMap[b.id]?.lastSubmittedAt || null,
    })),
  });
});

// GET /api/sites/:siteId/forms/:blockId/submissions?page=1&limit=50&unreadOnly=true
const listSubmissions = asyncHandler(async (req, res) => {
  const site = await ownedSite(req);
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
  const filter = { site: site._id, blockId: req.params.blockId };
  if (req.query.unreadOnly === "true") filter.isRead = false;

  const [submissions, total, unread] = await Promise.all([
    FormSubmission.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    FormSubmission.countDocuments({ site: site._id, blockId: req.params.blockId }),
    FormSubmission.countDocuments({ site: site._id, blockId: req.params.blockId, isRead: false }),
  ]);
  res.json({ success: true, total, unread, page, pages: Math.ceil(total / limit), submissions });
});

/** CSV cell: quote, double quotes, and neutralise spreadsheet formula injection. */
function csvCell(v) {
  let s = Array.isArray(v) ? v.join("; ") : v === true ? "Yes" : v === false ? "No" : String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

// GET /api/sites/:siteId/forms/:blockId/export.csv
const exportCsv = asyncHandler(async (req, res) => {
  const site = await ownedSite(req);
  const subs = await FormSubmission.find({ site: site._id, blockId: req.params.blockId })
    .sort({ createdAt: -1 })
    .limit(10000);

  const columns = [];
  for (const s of subs) for (const a of s.answers) if (!columns.includes(a.label)) columns.push(a.label);

  const lines = [["Submission Date", ...columns].map(csvCell).join(",")];
  for (const s of subs) {
    const byLabel = Object.fromEntries(s.answers.map((a) => [a.label, a.value]));
    lines.push([s.createdAt.toISOString(), ...columns.map((c) => byLabel[c] ?? "")].map(csvCell).join(","));
  }

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="responses-${req.params.blockId}.csv"`);
  res.send("\uFEFF" + lines.join("\r\n"));
});

// PATCH /api/sites/:siteId/forms/:blockId/submissions/read — mark all read
const markAllRead = asyncHandler(async (req, res) => {
  const site = await ownedSite(req);
  const r = await FormSubmission.updateMany(
    { site: site._id, blockId: req.params.blockId, isRead: false },
    { $set: { isRead: true } }
  );
  res.json({ success: true, updated: r.modifiedCount });
});

// DELETE /api/sites/:siteId/forms/:blockId/submissions/:subId
const deleteSubmission = asyncHandler(async (req, res) => {
  const site = await ownedSite(req);
  assertValidId(req.params.subId, "submission id");
  const r = await FormSubmission.findOneAndDelete({
    _id: req.params.subId,
    site: site._id,
    blockId: req.params.blockId,
  });
  if (!r) throw new HttpError(404, "Submission not found");
  res.json({ success: true });
});

// DELETE /api/sites/:siteId/forms/:blockId/submissions — clear all
const clearSubmissions = asyncHandler(async (req, res) => {
  const site = await ownedSite(req);
  const r = await FormSubmission.deleteMany({ site: site._id, blockId: req.params.blockId });
  res.json({ success: true, deleted: r.deletedCount });
});

// Legacy methods for /api/forms
const listResponses = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
  const filter = { owner: req.user._id };
  if (req.params.siteClientId) filter.siteClientId = String(req.params.siteClientId);
  if (typeof req.query.blockId === "string") filter.blockId = req.query.blockId;

  const [rows, total] = await Promise.all([
    FormResponse.find(filter).sort({ submittedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    FormResponse.countDocuments(filter),
  ]);

  res.json({
    success: true,
    total,
    page,
    pages: Math.ceil(total / limit) || 1,
    responses: rows.map((r) => ({
      id: r.submissionId,
      blockId: r.blockId,
      submittedAt: r.submittedAt,
      answers: r.answers,
    })),
  });
});

const exportResponsesCsv = asyncHandler(async (req, res) => {
  const filter = { owner: req.user._id, siteClientId: String(req.params.siteClientId) };
  if (typeof req.query.blockId === "string") filter.blockId = req.query.blockId;
  const rows = await FormResponse.find(filter).sort({ submittedAt: -1 }).limit(10000).lean();

  const labels = [];
  for (const r of rows)
    for (const a of r.answers || []) if (a.label && !labels.includes(a.label)) labels.push(a.label);

  const lines = [["Submitted at", ...labels].map(csvCell).join(",")];
  for (const r of rows) {
    const byLabel = Object.fromEntries((r.answers || []).map((a) => [a.label, a.value]));
    lines.push(
      [new Date(r.submittedAt).toISOString(), ...labels.map((l) => byLabel[l])].map(csvCell).join(",")
    );
  }

  res.set({
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="form-responses-${req.params.siteClientId}.csv"`,
  });
  res.send(lines.join("\r\n"));
});

const deleteResponse = asyncHandler(async (req, res) => {
  const out = await FormResponse.deleteMany({ owner: req.user._id, submissionId: req.params.submissionId });
  if (!out.deletedCount) {
    res.status(404);
    throw new Error("Response not found");
  }
  res.json({ success: true, message: "Response deleted" });
});

module.exports = {
  findBlock,
  submitForm,
  submitPublicForm,
  listForms,
  listSubmissions,
  exportCsv,
  markAllRead,
  deleteSubmission,
  clearSubmissions,
  listResponses,
  exportResponsesCsv,
  deleteResponse,
};
