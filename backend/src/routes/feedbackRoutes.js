const express = require("express");
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const rateLimit = require("express-rate-limit");
const asyncHandler = require("express-async-handler");
const Feedback = require("../models/Feedback");
const { protectOrApiKey, authorize } = require("../middleware/auth");
const { validate, rules } = require("../middleware/validate");

const router = express.Router();
const feedbackFilePath = path.resolve(__dirname, "../../../shared/data/feedback.json");

const publicFeedbackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.PUBLIC_WRITE_LIMIT || 30),
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many feedback submissions, try again later" },
});

function readFeedbackFile() {
  try {
    if (fs.existsSync(feedbackFilePath)) return JSON.parse(fs.readFileSync(feedbackFilePath, "utf8"));
  } catch {}
  return [];
}

function writeFeedbackFile(data) {
  try {
    fs.mkdirSync(path.dirname(feedbackFilePath), { recursive: true });
    fs.writeFileSync(feedbackFilePath, JSON.stringify(data, null, 2), "utf8");
  } catch {}
}

function serializeFeedback(doc) {
  const obj = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: obj.feedbackId || obj.id,
    userName: obj.userName,
    userEmail: obj.userEmail,
    category: obj.category,
    rating: obj.rating,
    title: obj.title,
    message: obj.message,
    status: obj.status,
    adminNotes: obj.adminNotes || "",
    deviceInfo: obj.deviceInfo || "Web Browser",
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}

// GET /api/feedback
router.get(
  "/",
  asyncHandler(async (req, res) => {
    if (mongoose.connection.readyState !== 1) {
      return res.json(readFeedbackFile());
    }
    const docs = await Feedback.find().sort({ createdAt: -1 }).limit(200);
    return res.json(docs.map(serializeFeedback));
  })
);

// POST /api/feedback
router.post(
  "/",
  publicFeedbackLimiter,
  validate(rules.feedbackCreate),
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    const feedbackId = String(payload.id || `FB-${Math.floor(2000 + Math.random() * 8000)}`).trim();
    const safeRating = Math.min(5, Math.max(1, Number(payload.rating) || 5));

    if (mongoose.connection.readyState !== 1) {
      const item = {
        id: feedbackId,
        userName: String(payload.userName || "Anonymous Contributor").slice(0, 80),
        userEmail: String(payload.userEmail || "anonymous@example.com").slice(0, 120),
        category: String(payload.category || "General").slice(0, 60),
        rating: safeRating,
        title: String(payload.title || "User Feedback").slice(0, 140),
        message: String(payload.message || "").slice(0, 2000),
        status: "pending",
        adminNotes: "",
        deviceInfo: String(payload.deviceInfo || "Web Browser").slice(0, 120),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const feedbacks = readFeedbackFile();
      writeFeedbackFile([item, ...feedbacks.filter((f) => f.id !== item.id)]);
      return res.status(201).json(item);
    }

    const created = await Feedback.create({
      feedbackId,
      userName: String(payload.userName || "Anonymous Contributor").slice(0, 80),
      userEmail: String(payload.userEmail || "anonymous@example.com").slice(0, 120),
      category: String(payload.category || "General").slice(0, 60),
      rating: safeRating,
      title: String(payload.title || "User Feedback").slice(0, 140),
      message: String(payload.message || "").slice(0, 2000),
      status: "pending",
      deviceInfo: String(payload.deviceInfo || "Web Browser").slice(0, 120),
    });
    return res.status(201).json(serializeFeedback(created));
  })
);

const guardAdmin = [
  protectOrApiKey,
  (req, res, next) => {
    if (req.apiClient) return next();
    return authorize("super_admin", "admin", "site_admin")(req, res, next);
  },
];

// PATCH /api/feedback/:id
router.patch(
  "/:id",
  ...guardAdmin,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const allowedStatus = ["pending", "reviewed", "resolved", "archived"];
    const updates = {};
    if (allowedStatus.includes(req.body.status)) updates.status = req.body.status;
    if (typeof req.body.adminNotes === "string") updates.adminNotes = req.body.adminNotes.slice(0, 1000);

    if (mongoose.connection.readyState !== 1) {
      const feedbacks = readFeedbackFile();
      const idx = feedbacks.findIndex((f) => f.id === id);
      if (idx === -1) return res.status(404).json({ error: "Feedback not found" });
      feedbacks[idx] = { ...feedbacks[idx], ...updates, updatedAt: new Date().toISOString() };
      writeFeedbackFile(feedbacks);
      return res.json(feedbacks[idx]);
    }

    const doc = await Feedback.findOneAndUpdate({ feedbackId: id }, { $set: updates }, { new: true });
    if (!doc) return res.status(404).json({ error: "Feedback not found" });
    return res.json(serializeFeedback(doc));
  })
);

// DELETE /api/feedback/:id
router.delete(
  "/:id",
  ...guardAdmin,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (mongoose.connection.readyState !== 1) {
      writeFeedbackFile(readFeedbackFile().filter((f) => f.id !== id));
      return res.json({ success: true, id });
    }
    await Feedback.deleteOne({ feedbackId: id });
    return res.json({ success: true, id });
  })
);

module.exports = router;
