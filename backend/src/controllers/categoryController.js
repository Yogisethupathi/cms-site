const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const Category = require("../models/Category");
const Site = require("../models/Site");
const { findOwnedSite } = require("../services/publishService");
const { clamp } = require("../utils/validators");

const fail = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};

const slugify = (text) =>
  String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const DEFAULT_CATEGORIES = [
  {
    name: "Televisions",
    slug: "televisions",
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=700&q=80",
    displayOrder: 1,
    isEnabled: true,
    showOnHome: true,
    subcategories: [
      { name: "Smart TVs", slug: "smart-tvs" },
      { name: "OLED & QLED TVs", slug: "oled-qled-tvs" },
      { name: "Soundbars", slug: "soundbars" },
      { name: "Streaming Devices", slug: "streaming-devices" },
      { name: "Projectors", slug: "projectors" },
    ],
  },
  {
    name: "Home Appliances",
    slug: "home-appliances",
    image: "https://images.unsplash.com/photo-1584992236310-6edddc08acff?auto=format&fit=crop&w=700&q=80",
    displayOrder: 2,
    isEnabled: true,
    showOnHome: true,
    subcategories: [
      { name: "Washing Machines", slug: "washing-machines" },
      { name: "Refrigerators", slug: "refrigerators" },
      { name: "Air Conditioners", slug: "air-conditioners" },
      { name: "Microwave Ovens", slug: "microwave-ovens" },
      { name: "Air Purifiers", slug: "air-purifiers" },
      { name: "Water Purifiers", slug: "water-purifiers" },
    ],
  },
  {
    name: "Phones & Wearables",
    slug: "phones-wearables",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=80",
    displayOrder: 3,
    isEnabled: true,
    showOnHome: true,
    subcategories: [
      { name: "Smartphones", slug: "smartphones" },
      { name: "Smartwatches", slug: "smartwatches" },
      { name: "Fitness Bands", slug: "fitness-bands" },
      { name: "Phone Cases", slug: "phone-cases" },
      { name: "Chargers & Cables", slug: "chargers-cables" },
    ],
  },
  {
    name: "Computers & Tablets",
    slug: "computers-tablets",
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=700&q=80",
    displayOrder: 4,
    isEnabled: true,
    showOnHome: true,
    subcategories: [
      { name: "Laptops", slug: "laptops" },
      { name: "Desktops", slug: "desktops" },
      { name: "Tablets", slug: "tablets" },
      { name: "Monitors", slug: "monitors" },
      { name: "Printers", slug: "printers" },
    ],
  },
  {
    name: "Kitchen Appliances",
    slug: "kitchen-appliances",
    image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=700&q=80",
    displayOrder: 5,
    isEnabled: true,
    showOnHome: true,
    subcategories: [
      { name: "Mixer Grinders", slug: "mixer-grinders" },
      { name: "Air Fryers", slug: "air-fryers" },
      { name: "Induction Cooktops", slug: "induction-cooktops" },
      { name: "Coffee Makers", slug: "coffee-makers" },
    ],
  },
  {
    name: "Audio",
    slug: "audio",
    image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=700&q=80",
    displayOrder: 6,
    isEnabled: true,
    showOnHome: true,
    subcategories: [
      { name: "Headphones", slug: "headphones" },
      { name: "Earbuds", slug: "earbuds" },
      { name: "Bluetooth Speakers", slug: "bluetooth-speakers" },
      { name: "Party Speakers", slug: "party-speakers" },
    ],
  },
  {
    name: "Cameras & Gaming",
    slug: "cameras-gaming",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=700&q=80",
    displayOrder: 7,
    isEnabled: true,
    showOnHome: true,
    subcategories: [
      { name: "Cameras", slug: "cameras" },
      { name: "Action Cameras", slug: "action-cameras" },
      { name: "Gaming Consoles", slug: "gaming-consoles" },
      { name: "Gaming Accessories", slug: "gaming-accessories" },
    ],
  },
  {
    name: "Deals & Offers",
    slug: "deals-offers",
    image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=700&q=80",
    displayOrder: 8,
    isEnabled: true,
    showOnHome: true,
    subcategories: [
      { name: "Deals of the Day", slug: "deals-of-the-day" },
      { name: "No Cost EMI Store", slug: "no-cost-emi-store" },
      { name: "Exchange Offers", slug: "exchange-offers" },
      { name: "Clearance", slug: "clearance" },
    ],
  },
];

async function resolveSite(siteIdOrClient, userId) {
  if (!siteIdOrClient) return null;
  if (userId) {
    const s = await findOwnedSite(userId, siteIdOrClient);
    if (s) return s;
  }
  let site = null;
  if (mongoose.Types.ObjectId.isValid(siteIdOrClient) && String(siteIdOrClient).length === 24) {
    site = await Site.findById(siteIdOrClient);
  }
  if (!site) {
    site = await Site.findOne({
      $or: [
        { clientId: String(siteIdOrClient) },
        { subdomain: String(siteIdOrClient).toLowerCase() },
        { templateId: String(siteIdOrClient) },
      ],
    });
  }
  if (!site) {
    const cleanSub = String(siteIdOrClient).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
    site = await Site.create({
      clientId: String(siteIdOrClient),
      title: siteIdOrClient === "electro-store" ? "ElectroStore" : String(siteIdOrClient),
      subdomain: cleanSub || "electro-store",
      templateId: "electro-store",
      isPublished: true,
    }).catch(() => null);
  }
  return site;
}

const inflightSeedBySite = new Map();

/** Auto-seeds default categories for a site atomically and once-only if none exist */
async function ensureSeedCategories(site) {
  const siteKey = String(site._id);
  if (inflightSeedBySite.has(siteKey)) {
    return inflightSeedBySite.get(siteKey);
  }

  const task = (async () => {
    const count = await Category.countDocuments({ site: site._id });
    if (count > 0) return;

    const ops = DEFAULT_CATEGORIES.map((c) => ({
      updateOne: {
        filter: { site: site._id, slug: c.slug },
        update: {
          $setOnInsert: {
            ...c,
            site: site._id,
            siteClientId: site.clientId || siteKey,
          },
        },
        upsert: true,
      },
    }));

    try {
      await Category.bulkWrite(ops, { ordered: false });
    } catch (err) {
      // Ignore duplicate-key errors from racing processes once unique index is active
      if (err?.code !== 11000) throw err;
    }
  })().finally(() => {
    inflightSeedBySite.delete(siteKey);
  });

  inflightSeedBySite.set(siteKey, task);
  return task;
}

// GET /api/categories?siteId=&includeDisabled=
const listCategories = asyncHandler(async (req, res) => {
  const siteParam = req.query.siteId || req.query.siteClientId;
  if (!siteParam) fail(res, 400, "siteId is required");

  const site = await resolveSite(siteParam, req.user?._id);
  if (!site) fail(res, 404, "Site not found");

  await ensureSeedCategories(site);

  const filter = { site: site._id };
  if (req.query.includeDisabled !== "true") {
    filter.isEnabled = true;
  }

  const categories = await Category.find(filter)
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();

  res.json({
    success: true,
    siteId: site._id,
    siteClientId: site.clientId,
    categories,
  });
});

// POST /api/categories   { siteId, name, image, subcategories, isEnabled, showOnHome, displayOrder }
const createCategory = asyncHandler(async (req, res) => {
  const siteParam = req.body.siteId || req.body.siteClientId;
  if (!siteParam) fail(res, 400, "siteId is required");

  const site = await resolveSite(siteParam, req.user?._id);
  if (!site) fail(res, 404, "Site not found");

  const name = clamp(req.body.name, 100);
  if (!name) fail(res, 400, "Category name is required");

  const existing = await Category.findOne({
    site: site._id,
    $or: [{ slug: slugify(name) }, { name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") }],
  });
  if (existing) fail(res, 409, `Category "${name}" already exists`);

  const count = await Category.countDocuments({ site: site._id });
  const subs = Array.isArray(req.body.subcategories)
    ? req.body.subcategories
        .filter((s) => s && (typeof s === "string" ? s.trim() : s.name))
        .map((s) => ({
          name: typeof s === "string" ? s.trim() : clamp(s.name, 100),
          slug: slugify(typeof s === "string" ? s.trim() : s.name),
        }))
    : [];

  const cat = await Category.create({
    site: site._id,
    siteClientId: site.clientId || String(site._id),
    name,
    slug: slugify(name),
    image: clamp(req.body.image, 600) || "",
    displayOrder: req.body.displayOrder !== undefined ? Number(req.body.displayOrder) : count + 1,
    isEnabled: req.body.isEnabled !== undefined ? Boolean(req.body.isEnabled) : true,
    showOnHome: req.body.showOnHome !== undefined ? Boolean(req.body.showOnHome) : true,
    subcategories: subs,
  });

  res.status(201).json({ success: true, category: cat });
});

// PATCH /api/categories/:id
const updateCategory = asyncHandler(async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (!cat) fail(res, 404, "Category not found");

  if (req.body.name !== undefined) {
    const trimmed = clamp(req.body.name, 100);
    if (!trimmed) fail(res, 400, "Category name cannot be empty");
    const nextSlug = slugify(trimmed);
    const conflict = await Category.findOne({
      _id: { $ne: cat._id },
      site: cat.site,
      $or: [{ slug: nextSlug }, { name: new RegExp(`^${trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") }],
    });
    if (conflict) fail(res, 409, `Category "${trimmed}" already exists`);
    cat.name = trimmed;
    cat.slug = nextSlug;
  }

  if (req.body.image !== undefined) cat.image = clamp(req.body.image, 600);
  if (req.body.displayOrder !== undefined) cat.displayOrder = Number(req.body.displayOrder);
  if (req.body.isEnabled !== undefined) cat.isEnabled = Boolean(req.body.isEnabled);
  if (req.body.showOnHome !== undefined) cat.showOnHome = Boolean(req.body.showOnHome);

  if (Array.isArray(req.body.subcategories)) {
    cat.subcategories = req.body.subcategories
      .filter((s) => s && (typeof s === "string" ? s.trim() : s.name))
      .map((s) => ({
        name: typeof s === "string" ? s.trim() : clamp(s.name, 100),
        slug: slugify(typeof s === "string" ? s.trim() : s.name),
      }));
  }

  await cat.save();
  res.json({ success: true, category: cat });
});

// DELETE /api/categories/:id
const deleteCategory = asyncHandler(async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (!cat) fail(res, 404, "Category not found");

  await cat.deleteOne();
  res.json({ success: true, message: "Category deleted successfully" });
});

// GET /api/public/categories/:siteId  — for storefront & visitors
const publicCategories = asyncHandler(async (req, res) => {
  const site = await resolveSite(req.params.siteId);
  if (!site) fail(res, 404, "Site not found");

  await ensureSeedCategories(site);

  const categories = await Category.find({ site: site._id, isEnabled: true })
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();

  res.set("Cache-Control", "public, max-age=30");
  res.json({
    success: true,
    categories: categories.map((c) => ({
      id: c._id,
      name: c.name,
      slug: c.slug,
      image: c.image,
      showOnHome: c.showOnHome,
      subcategories: c.subcategories.map((s) => ({
        id: s._id,
        name: s.name,
        slug: s.slug,
      })),
    })),
  });
});

module.exports = {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  publicCategories,
};

