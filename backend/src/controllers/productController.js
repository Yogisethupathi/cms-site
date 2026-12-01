const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const Site = require("../models/Site");
const Product = require("../models/Product");
const { findOwnedSite } = require("../services/publishService");
const { clamp } = require("../utils/validators");

const fail = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};
const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function readFields(b, partial = false) {
  const out = {};
  const set = (k, v) => {
    if (v !== undefined) out[k] = v;
  };
  if (!partial || b.name !== undefined) set("name", clamp(b.name, 200));
  if (!partial || b.price !== undefined) set("price", Number(b.price));
  set("description", b.description !== undefined ? clamp(b.description, 2000) : undefined);
  set("category", b.category !== undefined ? clamp(b.category, 100) : undefined);
  set("subcategory", b.subcategory !== undefined ? clamp(b.subcategory, 100) : undefined);
  set("brand", b.brand !== undefined ? clamp(b.brand, 100) : undefined);
  set("mrp", b.mrp === null ? null : b.mrp !== undefined ? Number(b.mrp) : undefined);
  set("discountPercent", b.discountPercent !== undefined ? Math.min(100, Math.max(0, Number(b.discountPercent))) : undefined);
  set("rating", b.rating !== undefined ? Math.min(5, Math.max(0, Number(b.rating))) : undefined);
  set("status", b.status && ["active", "draft"].includes(b.status) ? b.status : undefined);
  set("compareAtPrice", b.compareAtPrice === null ? null : b.compareAtPrice !== undefined ? Number(b.compareAtPrice) : undefined);
  set("image", b.image !== undefined ? clamp(b.image, 600) : undefined);
  set("images", Array.isArray(b.images) ? b.images.slice(0, 12).map((x) => clamp(x, 600)) : undefined);
  set("sku", b.sku !== undefined ? clamp(b.sku, 60) : undefined);
  set("tags", Array.isArray(b.tags) ? b.tags.slice(0, 20).map((x) => clamp(x, 40)) : undefined);
  set("trackStock", b.trackStock !== undefined ? Boolean(b.trackStock) : undefined);
  set("stock", b.stock !== undefined ? Math.max(0, parseInt(b.stock, 10) || 0) : undefined);
  set("available", b.available !== undefined ? Boolean(b.available) : undefined);
  set("position", b.position !== undefined ? parseInt(b.position, 10) || 0 : undefined);
  if (Array.isArray(b.variants)) {
    set(
      "variants",
      b.variants
        .slice(0, 30)
        .map((v) => ({ name: clamp(v && v.name, 100), price: Number(v && v.price) }))
        .filter((v) => v.name && v.price >= 0)
    );
  }

  // Promotional placements & deal configuration
  if (b.promotions !== undefined) {
    set("promotions", {
      dealOfTheDay: Boolean(b.promotions?.dealOfTheDay),
      whatsHot: Boolean(b.promotions?.whatsHot),
      latestLaunches: Boolean(b.promotions?.latestLaunches),
      regularProduct: b.promotions?.regularProduct !== undefined ? Boolean(b.promotions.regularProduct) : true,
    });
  } else if (!partial) {
    set("promotions", {
      dealOfTheDay: false,
      whatsHot: false,
      latestLaunches: false,
      regularProduct: true,
    });
  }

  if (b.dealDetails !== undefined) {
    set("dealDetails", {
      discountPercentage: Math.min(100, Math.max(0, Number(b.dealDetails?.discountPercentage) || 0)),
      dealPrice: Math.max(0, Number(b.dealDetails?.dealPrice) || 0),
      startDate: b.dealDetails?.startDate ? new Date(b.dealDetails.startDate) : null,
      expiryDate: b.dealDetails?.expiryDate ? new Date(b.dealDetails.expiryDate) : null,
      dealBadge: b.dealDetails?.dealBadge ? clamp(b.dealDetails.dealBadge, 100) : "",
    });
  }

  if (b.promotionalBadge !== undefined) {
    set("promotionalBadge", clamp(b.promotionalBadge, 100));
  }

  if (b.displayPriority !== undefined) {
    set("displayPriority", parseInt(b.displayPriority, 10) || 0);
  }

  return out;
}

async function ownedSite(req, res, idOrClient) {
  if (req.user?._id) {
    const s = await findOwnedSite(req.user._id, idOrClient);
    if (s) return s;
  }
  let site = null;
  if (idOrClient && mongoose.Types.ObjectId.isValid(idOrClient)) {
    site = await Site.findById(idOrClient);
  }
  if (!site && idOrClient) {
    site = await Site.findOne({ clientId: String(idOrClient) });
  }
  if (!site && idOrClient) {
    site = await Site.findOne({ slug: String(idOrClient) });
  }
  if (!site) {
    site = await Site.findOne();
  }
  if (!site) fail(res, 404, "Site not found");
  return site;
}

// GET /api/products?siteId=&q=&category=&subcategory=&available=&status=&promotion=
const list = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user && !["super_admin", "admin"].includes(req.user.role)) {
    filter.owner = req.user._id;
  }
  if (req.query.siteId && req.query.siteId !== "all") {
    const s = await ownedSite(req, res, String(req.query.siteId)).catch(() => null);
    if (s) {
      filter.$or = [{ site: s._id }, { siteClientId: s.clientId }, { siteClientId: String(req.query.siteId) }];
    } else {
      filter.siteClientId = String(req.query.siteId);
    }
  }
  if (typeof req.query.category === "string" && req.query.category) filter.category = req.query.category;
  if (typeof req.query.subcategory === "string" && req.query.subcategory) filter.subcategory = req.query.subcategory;
  if (typeof req.query.status === "string" && req.query.status) filter.status = req.query.status;
  if (req.query.available === "true") filter.available = true;
  if (req.query.available === "false") filter.available = false;
  if (typeof req.query.q === "string" && req.query.q.trim()) filter.name = new RegExp(escapeRe(req.query.q.trim()), "i");

  if (req.query.promotion === "dealOfTheDay") filter["promotions.dealOfTheDay"] = true;
  else if (req.query.promotion === "whatsHot") filter["promotions.whatsHot"] = true;
  else if (req.query.promotion === "latestLaunches") filter["promotions.latestLaunches"] = true;

  const products = await Product.find(filter).sort({ displayPriority: -1, position: 1, createdAt: -1 }).limit(2000).lean();
  res.json({ success: true, count: products.length, products });
});

async function syncProductToInventory(p, site, userId) {
  try {
    const Inventory = require("../models/Inventory");
    const stockQty = Math.max(0, parseInt(p.stock, 10) || 15);
    await Inventory.findOneAndUpdate(
      { $or: [{ externalId: String(p._id) }, { sku: p.sku }] },
      {
        $set: {
          externalId: String(p._id),
          sku: p.sku,
          name: p.name,
          category: p.category || "General",
          subcategory: p.subcategory || "",
          brand: p.brand || "",
          websiteId: site.clientId || String(site._id),
          websiteName: site.title || "Online Store",
          owner: userId,
          price: p.price,
          currency: "INR",
          stock: stockQty,
          minStock: 5,
          status: stockQty <= 0 ? "out_of_stock" : stockQty <= 5 ? "low_stock" : "in_stock",
          image: p.image || "",
          description: p.description || "",
          lastRestocked: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
        },
      },
      { upsert: true, new: true }
    );
  } catch (invErr) {
    console.error("Auto inventory sync note:", invErr.message);
  }
}

// POST /api/products   { siteId, name, price, ... }
const create = asyncHandler(async (req, res) => {
  const site = await ownedSite(req, res, String(req.body.siteId || ""));
  const f = readFields(req.body);
  if (!f.name) fail(res, 400, "Product name is required");
  if (!(f.price >= 0 && f.price <= 10000000)) fail(res, 400, "A valid price is required");

  // Enforce product limit for active products
  const limit = site.productLimit || 49;
  const activeCount = await Product.countDocuments({ site: site._id, status: { $ne: "draft" } });
  if (f.status !== "draft" && activeCount >= limit) {
    return res.status(402).json({
      success: false,
      limitExceeded: true,
      message: `Product limit reached (${limit} products). Please upgrade your package to add more products.`,
      usage: {
        activeProducts: activeCount,
        purchasedLimit: limit,
        remainingSlots: 0,
        currentTier: site.productTier || "free",
        totalPaid: site.productPackagePaid || 0,
      },
    });
  }

  const count = await Product.countDocuments({ site: site._id });
  const p = await Product.create({
    ...f,
    owner: req.user._id,
    site: site._id,
    siteClientId: site.clientId || String(site._id),
    position: f.position ?? count,
  });

  // Automatically sync to MongoDB Inventory collection so Admin Panel displays it immediately
  await syncProductToInventory(p, site, req.user._id);

  const updatedActiveCount = await Product.countDocuments({ site: site._id, status: { $ne: "draft" } });
  res.status(201).json({
    success: true,
    product: p,
    usage: {
      activeProducts: updatedActiveCount,
      purchasedLimit: limit,
      remainingSlots: Math.max(0, limit - updatedActiveCount),
    },
  });
});

// POST /api/products/bulk   { siteId, products:[...] }  — import many at once
const bulkCreate = asyncHandler(async (req, res) => {
  const site = await ownedSite(req, res, String(req.body.siteId || ""));
  if (!Array.isArray(req.body.products) || !req.body.products.length || req.body.products.length > 500) {
    fail(res, 400, "`products` must be an array of 1-500 items");
  }

  const limit = site.productLimit || 49;
  const activeCount = await Product.countDocuments({ site: site._id, status: { $ne: "draft" } });
  const availableSlots = Math.max(0, limit - activeCount);

  const start = await Product.countDocuments({ site: site._id });
  const docs = [];
  const errors = [];
  let activeQueued = 0;
  let hitQuota = false;

  req.body.products.forEach((raw, i) => {
    const f = readFields(raw || {});
    if (!f.name || !(f.price >= 0 && f.price <= 10000000)) {
      return errors.push({ index: i, message: "name and price are required" });
    }
    if (f.status !== "draft") {
      if (activeQueued >= availableSlots) {
        hitQuota = true;
        return errors.push({ index: i, message: `Product limit of ${limit} reached. Upgrade package to add more.` });
      }
      activeQueued += 1;
    }
    if (!f.sku) {
      f.sku = `SKU-${Date.now().toString().slice(-6)}-${i + 1}`;
    }
    docs.push({
      ...f,
      owner: req.user._id,
      site: site._id,
      siteClientId: site.clientId || String(site._id),
      position: start + docs.length,
    });
  });

  if (docs.length === 0 && hitQuota) {
    return res.status(402).json({
      success: false,
      limitExceeded: true,
      message: `Product limit reached (${limit} products). Please upgrade your package to add more products.`,
      usage: {
        activeProducts: activeCount,
        purchasedLimit: limit,
        remainingSlots: 0,
        currentTier: site.productTier || "free",
        totalPaid: site.productPackagePaid || 0,
      },
      errors,
    });
  }

  const created = docs.length ? await Product.insertMany(docs) : [];
  if (created.length > 0) {
    await Promise.all(created.map((p) => syncProductToInventory(p, site, req.user._id)));
  }

  const updatedActiveCount = await Product.countDocuments({ site: site._id, status: { $ne: "draft" } });
  res.status(201).json({
    success: true,
    created: created.length,
    products: created,
    errors,
    usage: {
      activeProducts: updatedActiveCount,
      purchasedLimit: limit,
      remainingSlots: Math.max(0, limit - updatedActiveCount),
    },
  });
});

async function ownedProduct(req, res) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) fail(res, 404, "Product not found");
  const p = await Product.findOne({ _id: req.params.id, owner: req.user._id });
  if (!p) fail(res, 404, "Product not found");
  return p;
}

// PATCH /api/products/:id
const update = asyncHandler(async (req, res) => {
  const p = await ownedProduct(req, res);
  const f = readFields(req.body, true);
  if (f.price !== undefined && !(f.price >= 0 && f.price <= 10000000)) fail(res, 400, "A valid price is required");
  if (f.name !== undefined && !f.name) fail(res, 400, "Product name can't be empty");

  // If changing status from draft to active, verify quota
  if (f.status === "active" && p.status === "draft") {
    const site = await Site.findById(p.site);
    const limit = site?.productLimit || 49;
    const activeCount = await Product.countDocuments({ site: p.site, status: { $ne: "draft" } });
    if (activeCount >= limit) {
      return res.status(402).json({
        success: false,
        limitExceeded: true,
        message: `Product limit reached (${limit} products). Please upgrade your package to activate this product.`,
      });
    }
  }

  p.set(f);
  await p.save();
  res.json({ success: true, product: p });
});

// POST /api/products/:id/stock   { delta } or { stock }
const adjustStock = asyncHandler(async (req, res) => {
  const p = await ownedProduct(req, res);
  if (req.body.stock !== undefined) p.stock = Math.max(0, parseInt(req.body.stock, 10) || 0);
  else p.stock = Math.max(0, p.stock + (parseInt(req.body.delta, 10) || 0));
  p.trackStock = true;
  await p.save();
  res.json({ success: true, product: p });
});

// DELETE /api/products/:id
const remove = asyncHandler(async (req, res) => {
  const p = await ownedProduct(req, res);
  await p.deleteOne();
  res.json({ success: true, message: "Product deleted" });
});

// PUT /api/products/settings/:siteId   { strictPricing }
const setSettings = asyncHandler(async (req, res) => {
  const site = await ownedSite(req, res, req.params.siteId);
  if (req.body.strictPricing !== undefined) site.strictPricing = Boolean(req.body.strictPricing);
  await site.save();
  res.json({ success: true, strictPricing: site.strictPricing });
});

// GET /api/public/products/:siteId  — storefront catalogue
const publicList = asyncHandler(async (req, res) => {
  const siteId = String(req.params.siteId || "").trim();
  let site = null;
  if (mongoose.Types.ObjectId.isValid(siteId) && siteId.length === 24) {
    site = await Site.findOne({ _id: siteId, isTrashed: false });
  }
  if (!site) {
    site = await Site.findOne({ clientId: siteId, isTrashed: false });
  }
  if (!site) {
    site = await Site.findOne({ subdomain: siteId.toLowerCase(), isTrashed: false });
  }
  if (!site) {
    const PublishedSite = require("../models/PublishedSite");
    const pub = await PublishedSite.findOne({ subdomain: siteId.toLowerCase() });
    if (pub) site = await Site.findById(pub.site);
  }

  const query = { available: true, status: { $ne: "draft" } };
  if (site) {
    query.$or = [{ site: site._id }, { siteClientId: site.clientId }, { siteClientId: siteId }];
  } else {
    query.$or = [{ siteClientId: siteId }, { websiteId: siteId }];
  }

  if (req.query.category) query.category = req.query.category;
  if (req.query.subcategory) query.subcategory = req.query.subcategory;
  if (req.query.brand) query.brand = req.query.brand;

  if (req.query.promotion === "dealOfTheDay") {
    query["promotions.dealOfTheDay"] = true;
    const now = new Date();
    query.$and = query.$and || [];
    query.$and.push({
      $or: [
        { "dealDetails.expiryDate": null },
        { "dealDetails.expiryDate": { $gt: now } },
      ],
    });
  } else if (req.query.promotion === "whatsHot") {
    query["promotions.whatsHot"] = true;
  } else if (req.query.promotion === "latestLaunches") {
    query["promotions.latestLaunches"] = true;
  }

  let rows = await Product.find(query).sort({ displayPriority: -1, position: 1, createdAt: 1 }).lean();

  // If Product collection has no matching documents for this site, query Inventory collection
  if (rows.length === 0) {
    const Inventory = require("../models/Inventory");
    const invQuery = {
      $or: [
        { websiteId: siteId },
        ...(site ? [{ websiteId: site.clientId }, { websiteId: `site_${site.templateId || "voltix_electronics"}` }] : []),
      ],
      status: { $ne: "out_of_stock" }
    };
    if (req.query.category) invQuery.category = req.query.category;
    const invItems = await Inventory.find(invQuery).sort({ createdAt: -1 }).lean();
    if (invItems.length > 0) {
      rows = invItems.map((inv) => ({
        _id: inv._id,
        name: inv.name,
        description: inv.description,
        brand: inv.category,
        category: inv.category,
        price: inv.price,
        mrp: Math.round(inv.price * 1.2),
        compareAtPrice: Math.round(inv.price * 1.2),
        discountPercent: 15,
        image: inv.image,
        images: inv.image ? [inv.image] : [],
        rating: 4.8,
        sku: inv.sku,
        stock: inv.stock,
        trackStock: true,
        status: inv.status,
      }));
    }
  }

  res.set("Cache-Control", "public, max-age=15");
  res.json({
    success: true,
    products: rows.map((p) => ({
      id: p._id,
      name: p.name,
      description: p.description,
      brand: p.brand || "",
      category: p.category || "",
      subcategory: p.subcategory || "",
      price: p.price,
      mrp: p.mrp || p.compareAtPrice || null,
      compareAtPrice: p.compareAtPrice || p.mrp || null,
      discountPercent: p.discountPercent || (p.mrp && p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0),
      image: p.image,
      images: p.images && p.images.length ? p.images : (p.image ? [p.image] : []),
      rating: p.rating || 4.5,
      sku: p.sku || "",
      tags: p.tags || [],
      variants: p.variants || [],
      stock: p.stock !== undefined ? p.stock : 10,
      trackStock: p.trackStock,
      inStock: !p.trackStock || p.stock > 0,
      status: p.status || "active",
      promotions: p.promotions || {
        dealOfTheDay: false,
        whatsHot: false,
        latestLaunches: false,
        regularProduct: true,
      },
      dealDetails: p.dealDetails || {
        discountPercentage: 0,
        dealPrice: 0,
        startDate: null,
        expiryDate: null,
        dealBadge: "",
      },
      promotionalBadge: p.promotionalBadge || "",
      displayPriority: p.displayPriority || 0,
    })),
  });
});

module.exports = { list, create, bulkCreate, update, adjustStock, remove, setSettings, publicList };
