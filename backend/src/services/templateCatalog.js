const Template = require("../models/Template");
const catalog = require("../data/templateCatalog.json");

const str = (v) => (typeof v === "string" ? v : "");

function homeDoc(t, i) {
  const websiteIds = (catalog.homeTypeMap || {})[t.id] || [];
  return {
    kind: "home",
    templateId: String(t.id),
    title: str(t.title) || String(t.id),
    category: str(t.category) || "all",
    tag: str(t.tag),
    description: str(t.desc),
    price: str(t.price),
    siteName: str(t.siteName),
    pageTitle: str(t.pageTitle),
    heroColor: str(t.heroColor),
    heroImage: str(t.heroImage),
    thumbnail: str(t.heroImage),
    data: { ...t, websiteTemplateIds: websiteIds },
    sortOrder: i,
  };
}

function websiteDoc(t, i) {
  return {
    kind: "website",
    templateId: String(t.id),
    title: str(t.name) || String(t.id),
    category: str(t.category) || "all",
    description: str(t.desc),
    thumbnail: str(t.image),
    data: t,
    sortOrder: i,
  };
}

/** The built-in catalog as documents. */
function builtInDocs() {
  return [...catalog.homeTemplates.map(homeDoc), ...catalog.websiteTemplates.map(websiteDoc)];
}

/**
 * Loads the built-in templates. By default existing templates are left untouched (so edits made by
 * an admin survive); with force=true they are reset to the built-in definition.
 */
async function seedCatalog({ force = false } = {}) {
  const docs = builtInDocs();
  const ops = docs.map((d) => ({
    updateOne: {
      filter: { kind: d.kind, templateId: d.templateId },
      update: force ? { $set: d } : { $setOnInsert: d },
      upsert: true,
    },
  }));
  const before = await Template.countDocuments();
  if (ops.length) await Template.bulkWrite(ops, { ordered: false });
  const after = await Template.countDocuments();
  return { total: docs.length, added: after - before, mode: force ? "reset" : "add-missing" };
}

async function ensureSeeded() {
  if ((await Template.countDocuments()) === 0) return seedCatalog();
  return null;
}

module.exports = { seedCatalog, ensureSeeded, builtInDocs };
