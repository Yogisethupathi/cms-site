const asyncHandler = require("express-async-handler");
const Inventory = require("../models/Inventory");

function escapeRe(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function serializeItem(doc) {
  const obj = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: obj.externalId || String(obj._id),
    _id: obj._id,
    sku: obj.sku,
    name: obj.name,
    category: obj.category,
    websiteId: obj.websiteId,
    websiteName: obj.websiteName,
    price: obj.price,
    currency: obj.currency || "INR",
    stock: obj.stock,
    minStock: obj.minStock,
    status: obj.status,
    image: obj.image || "",
    description: obj.description || "",
    lastRestocked: obj.lastRestocked || "",
    updatedAt: obj.updatedAt,
  };
}

// GET /api/inventory?websiteId=&status=&q=
const listInventory = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.websiteId && req.query.websiteId !== "all") {
    filter.websiteId = String(req.query.websiteId).trim();
  }
  if (req.query.status && ["in_stock", "low_stock", "out_of_stock"].includes(req.query.status)) {
    filter.status = req.query.status;
  }
  if (typeof req.query.q === "string" && req.query.q.trim()) {
    const re = new RegExp(escapeRe(req.query.q.trim()), "i");
    filter.$or = [{ name: re }, { sku: re }, { category: re }];
  }
  const docs = await Inventory.find(filter).sort({ updatedAt: -1 }).limit(2000).lean();
  res.json({ success: true, count: docs.length, products: docs.map(serializeItem) });
});

// POST /api/inventory   { id?, sku, name, websiteId, websiteName, price, stock, minStock, ... }
const upsertInventoryItem = asyncHandler(async (req, res) => {
  const b = req.body || {};
  if (!b.name || !b.websiteId) {
    res.status(400);
    throw new Error("name and websiteId are required");
  }
  const stock = Math.max(0, Number(b.stock) || 0);
  const minStock = Math.max(0, Number(b.minStock ?? 5));
  const status = stock <= 0 ? "out_of_stock" : stock <= minStock ? "low_stock" : "in_stock";
  const externalId = String(b.id || b.externalId || `prod_${Date.now()}`).trim();
  const sku = String(b.sku || `SKU-${Math.floor(1000 + Math.random() * 9000)}`).trim();

  const existing = await Inventory.findOne({ $or: [{ externalId }, { websiteId: b.websiteId, sku }] });
  let doc;
  if (existing) {
    Object.assign(existing, {
      sku,
      name: String(b.name).trim(),
      category: String(b.category || existing.category || "General").trim(),
      websiteId: String(b.websiteId).trim(),
      websiteName: String(b.websiteName || existing.websiteName || "").trim(),
      price: Math.max(0, Number(b.price ?? existing.price)),
      currency: String(b.currency || existing.currency || "INR"),
      stock,
      minStock,
      status,
      image: b.image !== undefined ? String(b.image) : existing.image,
      description: b.description !== undefined ? String(b.description) : existing.description,
      lastRestocked:
        b.lastRestocked ||
        new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      restockedAt: new Date(),
    });
    doc = await existing.save();
  } else {
    doc = await Inventory.create({
      externalId,
      sku,
      name: String(b.name).trim(),
      category: String(b.category || "General").trim(),
      websiteId: String(b.websiteId).trim(),
      websiteName: String(b.websiteName || "").trim(),
      owner: req.user._id,
      price: Math.max(0, Number(b.price) || 0),
      currency: String(b.currency || "INR"),
      stock,
      minStock,
      status,
      image: String(b.image || ""),
      description: String(b.description || ""),
      lastRestocked:
        b.lastRestocked ||
        new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
    });
  }

  res.status(existing ? 200 : 201).json({ success: true, product: serializeItem(doc) });
});

// PATCH /api/inventory/:id/stock   { stock?, delta? }
const updateInventoryStock = asyncHandler(async (req, res) => {
  const id = String(req.params.id).trim();
  const item = await Inventory.findOne({ externalId: id });
  if (!item) {
    res.status(404);
    throw new Error("Inventory item not found");
  }
  const hasStock = req.body?.stock !== undefined && req.body?.stock !== null;
  const hasDelta = req.body?.delta !== undefined && req.body?.delta !== null;
  const nextStock = hasStock
    ? Math.max(0, Number(req.body.stock) || 0)
    : hasDelta
      ? Math.max(0, Number(item.stock) + (Number(req.body.delta) || 0))
      : item.stock;

  item.stock = nextStock;
  if (req.body?.price !== undefined) item.price = Math.max(0, Number(req.body.price) || 0);
  if (req.body?.minStock !== undefined) item.minStock = Math.max(0, Number(req.body.minStock) || 0);
  item.lastRestocked = new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
  item.restockedAt = new Date();
  await item.save();
  res.json({ success: true, product: serializeItem(item) });
});

// DELETE /api/inventory/:id
const deleteInventoryItem = asyncHandler(async (req, res) => {
  const deleted = await Inventory.findOneAndDelete({ externalId: req.params.id });
  if (!deleted) {
    res.status(404);
    throw new Error("Inventory item not found");
  }
  res.json({ success: true });
});

// POST /api/inventory/seed   { products: [...] }
const seedInventory = asyncHandler(async (req, res) => {
  const incoming = Array.isArray(req.body?.products) ? req.body.products : [];
  let createdCount = 0;
  for (const p of incoming.slice(0, 500)) {
    if (!p || !p.id || !p.websiteId) continue;
    const exists = await Inventory.exists({ externalId: String(p.id) });
    if (exists) continue;
    await Inventory.create({
      externalId: String(p.id),
      sku: String(p.sku || p.id),
      name: String(p.name || "Item"),
      category: String(p.category || "General"),
      websiteId: String(p.websiteId),
      websiteName: String(p.websiteName || ""),
      owner: req.user ? req.user._id : null,
      price: Math.max(0, Number(p.price) || 0),
      currency: String(p.currency || "INR"),
      stock: Math.max(0, Number(p.stock) || 0),
      minStock: Math.max(0, Number(p.minStock) || 5),
      image: String(p.image || ""),
      description: String(p.description || ""),
      lastRestocked: String(p.lastRestocked || ""),
    });
    createdCount += 1;
  }
  const all = await Inventory.find().sort({ updatedAt: -1 }).limit(2000).lean();
  res.json({ success: true, createdCount, products: all.map(serializeItem) });
});

module.exports = {
  listInventory,
  upsertInventoryItem,
  updateInventoryStock,
  deleteInventoryItem,
  seedInventory,
};

