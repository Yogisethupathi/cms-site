const asyncHandler = require("express-async-handler");
const Design = require("../models/Design");
const { HttpError, assertValidId, pick } = require("../utils/validators");

const WRITABLE = ["title", "templateId", "width", "height", "background", "data", "thumbnail"];

async function owned(req, extra = {}) {
  assertValidId(req.params.id, "design id");
  const d = await Design.findOne({ _id: req.params.id, owner: req.user._id, ...extra });
  if (!d) throw new HttpError(404, "Design not found");
  return d;
}

// GET /api/designs?favorites=true — list omits the heavy `data` payload
const listDesigns = asyncHandler(async (req, res) => {
  const filter = { owner: req.user._id, isTrashed: false };
  if (req.query.favorites === "true") filter.isFavorite = true;
  const designs = await Design.find(filter).select("-data").sort({ lastOpenedAt: -1 });
  res.json({ success: true, count: designs.length, designs });
});

const listTrashed = asyncHandler(async (req, res) => {
  const designs = await Design.find({ owner: req.user._id, isTrashed: true })
    .select("-data")
    .sort({ trashedAt: -1 });
  res.json({ success: true, count: designs.length, designs });
});

const createDesign = asyncHandler(async (req, res) => {
  const design = await Design.create({ ...pick(req.body, WRITABLE), owner: req.user._id });
  res.status(201).json({ success: true, design });
});

const getDesign = asyncHandler(async (req, res) => {
  const design = await owned(req);
  design.lastOpenedAt = new Date();
  await design.save();
  res.json({ success: true, design });
});

// PUT /api/designs/:id — autosave, partial body
const updateDesign = asyncHandler(async (req, res) => {
  assertValidId(req.params.id, "design id");
  const design = await Design.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id, isTrashed: false },
    { $set: pick(req.body, WRITABLE) },
    { new: true, runValidators: true }
  );
  if (!design) throw new HttpError(404, "Design not found");
  res.json({ success: true, design });
});

const setFavorite = asyncHandler(async (req, res) => {
  const d = await owned(req, { isTrashed: false });
  d.isFavorite = typeof req.body.favorite === "boolean" ? req.body.favorite : !d.isFavorite;
  await d.save();
  res.json({ success: true, design: d });
});

const trashDesign = asyncHandler(async (req, res) => {
  const d = await owned(req, { isTrashed: false });
  d.isTrashed = true;
  d.trashedAt = new Date();
  await d.save();
  res.json({ success: true, design: d });
});

const restoreDesign = asyncHandler(async (req, res) => {
  const d = await owned(req, { isTrashed: true });
  d.isTrashed = false;
  d.trashedAt = null;
  d.lastOpenedAt = new Date();
  await d.save();
  res.json({ success: true, design: d });
});

const deleteDesignPermanently = asyncHandler(async (req, res) => {
  const d = await owned(req, { isTrashed: true });
  await d.deleteOne();
  res.json({ success: true, message: "Design permanently deleted" });
});

module.exports = {
  listDesigns, listTrashed, createDesign, getDesign, updateDesign,
  setFavorite, trashDesign, restoreDesign, deleteDesignPermanently,
};
