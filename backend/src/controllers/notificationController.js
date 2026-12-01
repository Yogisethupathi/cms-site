const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const Notification = require("../models/Notification");

// GET /api/notifications?unread=true&limit=
const list = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.unread === "true") filter.read = false;
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 30));
  const [items, unread] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).limit(limit).lean(),
    Notification.countDocuments({ user: req.user._id, read: false }),
  ]);
  res.json({ success: true, unread, notifications: items });
});

// GET /api/notifications/unread-count
const unreadCount = asyncHandler(async (req, res) => {
  res.json({ success: true, unread: await Notification.countDocuments({ user: req.user._id, read: false }) });
});

// POST /api/notifications/read-all
const readAll = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { $set: { read: true, readAt: new Date() } });
  res.json({ success: true, unread: 0 });
});

// PATCH /api/notifications/:id/read
const markRead = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(404);
    throw new Error("Notification not found");
  }
  const out = await Notification.updateOne({ _id: req.params.id, user: req.user._id }, { $set: { read: true, readAt: new Date() } });
  if (!(out.matchedCount ?? out.n ?? 0)) {
    res.status(404);
    throw new Error("Notification not found");
  }
  res.json({ success: true });
});

// DELETE /api/notifications/:id
const remove = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(404);
    throw new Error("Notification not found");
  }
  const out = await Notification.deleteOne({ _id: req.params.id, user: req.user._id });
  if (!out.deletedCount) {
    res.status(404);
    throw new Error("Notification not found");
  }
  res.json({ success: true });
});

module.exports = { list, unreadCount, readAll, markRead, remove };