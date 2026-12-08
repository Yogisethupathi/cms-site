const express = require("express");
const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const Ticket = require("../models/Ticket");
const { protectOrApiKey, authorize } = require("../middleware/auth");
const { validate, rules } = require("../middleware/validate");
const { normalizeTicketAttachments, serializeTicket } = require("../utils/ticketHelpers");

const router = express.Router();

// Fallback store when running standalone without MongoDB
let ticketFallbackStore = [
  {
    id: "DEV-1042",
    fromName: "Marcus Vance (Store Operations)",
    issue: "Catalog stock decrement race condition during concurrent checkout",
    description:
      "When multiple customers place simultaneous orders for single inventory units, MongoDB inventory count momentarily falls below zero before reconciliation rolls back the second transaction. Need transactional locking on stock deductions.",
    severity: "critical",
    status: "in_progress",
    category: "Inventory & Orders",
    attachments: [],
    createdAt: new Date(Date.now() - 42 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    resolutionNotes: "Investigating atomic findOneAndUpdate with condition filter { stock: { $gte: quantity } }.",
    history: [
      { timestamp: new Date(Date.now() - 42 * 60 * 1000).toISOString(), event: "Ticket submitted by Marcus Vance" },
      { timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(), event: "Status updated to in_progress by Lead Engineer" },
    ],
  },
];

// All ticket management routes require valid Developer JWT authentication or private x-api-key
router.use(protectOrApiKey);
router.use((req, res, next) => {
  if (req.apiClient) return next();
  return authorize("developer")(req, res, next);
});

// GET /api/tickets - List all tickets
router.get(
  "/",
  asyncHandler(async (req, res) => {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ success: true, count: ticketFallbackStore.length, data: ticketFallbackStore });
    }
    const docs = await Ticket.find().sort({ createdAt: -1 }).limit(200);
    const data = docs.map(serializeTicket);
    return res.json({ success: true, count: data.length, data });
  })
);

// POST /api/tickets - Create a new ticket
router.post(
  "/",
  validate(rules.ticketCreate),
  asyncHandler(async (req, res) => {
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
    const finalFrom = String(fromName || req.user?.name || req.user?.email || "Developer").trim();

    if (!finalIssue || !finalDesc) {
      return res.status(400).json({
        success: false,
        message: "Issue summary and description are required.",
      });
    }

    const now = new Date().toISOString();
    const ticketId = String(id || `DEV-${Math.floor(1000 + Math.random() * 9000)}`).trim();
    const rawSev = severity || priority || "medium";
    const safeSeverity = ["low", "medium", "high", "critical"].includes(rawSev) ? rawSev : "medium";
    const safeAttachments = normalizeTicketAttachments(attachments || screenshots || images);
    const history = [{ timestamp: now, event: `Ticket logged by ${finalFrom}` }];

    if (mongoose.connection.readyState !== 1) {
      const newTicket = {
        id: ticketId,
        fromName: finalFrom,
        issue: finalIssue,
        description: finalDesc,
        severity: safeSeverity,
        status: "open",
        category: String(category || "Operations").trim(),
        attachments: safeAttachments,
        createdAt: now,
        updatedAt: now,
        resolutionNotes: "",
        history,
      };
      ticketFallbackStore = [newTicket, ...ticketFallbackStore.filter((t) => t.id !== ticketId)];
      return res.status(201).json({ success: true, data: newTicket });
    }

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
      history,
    });
    return res.status(201).json({ success: true, data: serializeTicket(created) });
  })
);

// PATCH /api/tickets/:id - Update ticket
router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    if (req.user && req.user.role !== "developer") {
      res.status(403);
      throw new Error("Developer privileges required to update engineering tickets.");
    }
    const { id } = req.params;
    const now = new Date().toISOString();
    const allowedStatus = ["open", "in_progress", "resolved", "closed"];

    if (mongoose.connection.readyState !== 1) {
      const index = ticketFallbackStore.findIndex((t) => t.id === id);
      if (index === -1) return res.status(404).json({ success: false, message: `Ticket ${id} not found.` });
      const current = ticketFallbackStore[index];
      const history = [...(current.history || [])];
      if (allowedStatus.includes(req.body.status) && req.body.status !== current.status) {
        history.push({ timestamp: now, event: `Status changed from ${current.status} to ${req.body.status}` });
      }
      if (typeof req.body.resolutionNotes === "string" && req.body.resolutionNotes !== current.resolutionNotes) {
        history.push({ timestamp: now, event: "Resolution notes updated" });
      }
      ticketFallbackStore[index] = {
        ...current,
        ...(allowedStatus.includes(req.body.status) ? { status: req.body.status } : {}),
        ...(typeof req.body.resolutionNotes === "string" ? { resolutionNotes: req.body.resolutionNotes } : {}),
        updatedAt: now,
        history,
      };
      return res.json({ success: true, data: ticketFallbackStore[index] });
    }

    const ticket = await Ticket.findOne({ ticketId: id });
    if (!ticket) return res.status(404).json({ success: false, message: `Ticket ${id} not found.` });

    if (allowedStatus.includes(req.body.status) && req.body.status !== ticket.status) {
      ticket.history.push({ timestamp: now, event: `Status changed from ${ticket.status} to ${req.body.status}` });
      ticket.status = req.body.status;
    }
    if (typeof req.body.resolutionNotes === "string" && req.body.resolutionNotes !== ticket.resolutionNotes) {
      ticket.history.push({ timestamp: now, event: "Resolution notes updated" });
      ticket.resolutionNotes = req.body.resolutionNotes;
    }
    if (["low", "medium", "high", "critical"].includes(req.body.severity)) {
      ticket.severity = req.body.severity;
    }
    await ticket.save();
    return res.json({ success: true, data: serializeTicket(ticket) });
  })
);

// DELETE /api/tickets/:id - Delete ticket
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    if (req.user && req.user.role !== "developer") {
      return authorize("developer")(req, res, () => {});
    }
    const { id } = req.params;
    if (mongoose.connection.readyState !== 1) {
      ticketFallbackStore = ticketFallbackStore.filter((t) => t.id !== id);
      return res.json({ success: true, message: `Ticket ${id} deleted.` });
    }
    await Ticket.deleteOne({ ticketId: id });
    return res.json({ success: true, message: `Ticket ${id} deleted.` });
  })
);

module.exports = router;
