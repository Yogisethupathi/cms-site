const asyncHandler = require("express-async-handler");
const { buildBootstrap, applyChanges } = require("../services/syncService");
const Site = require("../models/Site");
const SyncItem = require("../models/SyncItem");
const Order = require("../models/Order");
const FormResponse = require("../models/FormResponse");
const FormSubmission = require("../models/FormSubmission");
const Design = require("../models/Design");

// @route  GET /api/sync/bootstrap
// @desc   Everything the frontend keeps in localStorage, as { items: {key: string} }.
const bootstrap = asyncHandler(async (req, res) => {
  const data = await buildBootstrap(req.user._id);
  res.json({ success: true, user: req.user, ...data });
});

// @route  POST /api/sync/changes
// @desc   Apply a batch of localStorage changes: { changes: [...] }
const changes = asyncHandler(async (req, res) => {
  const list = req.body && req.body.changes;
  if (!Array.isArray(list)) {
    res.status(400);
    throw new Error("`changes` must be an array");
  }
  if (list.length > 1000) {
    res.status(400);
    throw new Error("Too many changes in one request (max 1000)");
  }
  const result = await applyChanges(req.user._id, list);
  res.json({ success: result.errors.length === 0, ...result });
});

// @route  GET /api/sync/summary — database counts for the user
const summary = asyncHandler(async (req, res) => {
  const uid = req.user._id;
  const [sites, trashed, orders, forms, designs] = await Promise.all([
    Site.countDocuments({ owner: uid, isTrashed: false }),
    Site.countDocuments({ owner: uid, isTrashed: true }),
    Order.countDocuments({ owner: uid }),
    FormSubmission.countDocuments({ site: { $in: (await Site.find({ owner: uid }).select("_id")).map((s) => s._id) } }),
    Design.countDocuments({ owner: uid, isTrashed: false }),
  ]);
  res.json({
    success: true,
    user: { email: req.user.email },
    counts: { sites, trashedSites: trashed, orders, formResponses: forms, designs },
  });
});

module.exports = { bootstrap, changes, applyChanges: changes, summary };
