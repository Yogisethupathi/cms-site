/**
 * Generates docs/SCHEMA.md from the real Mongoose models, so the documentation can never drift
 * from the code:   npm run docs:schema
 */
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

const modelsDir = path.join(__dirname, "../src/models");
for (const f of fs.readdirSync(modelsDir).filter((x) => x.endsWith(".js"))) require(path.join(modelsDir, f));

// Which area each collection belongs to (display order = this order)
const AREAS = [
  ["Accounts & access", ["User", "UserPreference", "SiteCollaborator", "Notification"]],
  ["Sites & editor (Editor page)", ["Site", "SiteTheme", "Page", "SiteSetting", "SiteVersion", "UserData", "Upload"]],
  ["Home page", ["Template"]],
  ["Publishing & visitors", ["PublishedSite", "PageView", "FormResponse", "Submission"]],
  ["Shop", ["Product", "Coupon", "Order"]],
  ["Electronics store CRM & admin", ["ElectroCustomer", "ElectroOrder", "ElectroActivity", "AuditLog", "StaffMember"]],
];

const typeOf = (p) => {
  if (p.instance === "Array") {
    const c = p.caster || {};
    if (p.options && Array.isArray(p.options.type) && p.options.type[0] && p.options.type[0].ref) return `Array<ObjectId → ${p.options.type[0].ref}>`;
    return `Array<${c.instance || "Mixed"}>`;
  }
  if (p.instance === "ObjectId" && p.options.ref) return `ObjectId → ${p.options.ref}`;
  return p.instance;
};

function rules(p) {
  const o = p.options || {};
  const r = [];
  if (o.required) r.push("required");
  if (o.unique) r.push("unique");
  if (o.enum || (p.enumValues && p.enumValues.length)) r.push(`one of: ${(p.enumValues && p.enumValues.length ? p.enumValues : o.enum).join(" / ")}`);
  if (o.min !== undefined) r.push(`min ${o.min}`);
  if (o.max !== undefined) r.push(`max ${o.max}`);
  if (o.maxlength) r.push(`max ${o.maxlength} chars`);
  if (o.minlength) r.push(`min ${o.minlength} chars`);
  if (o.lowercase) r.push("lowercase");
  if (o.uppercase) r.push("uppercase");
  if (o.trim) r.push("trimmed");
  if (o.select === false) r.push("hidden by default");
  if (o.index && !o.unique) r.push("indexed");
  return r.join(", ");
}

function defaultOf(p) {
  const o = p.options || {};
  if (!("default" in o) || o.default === undefined) return "—";
  if (o.default === Date.now) return "now";
  if (typeof o.default === "function") return "(computed)";
  return "`" + JSON.stringify(o.default) + "`";
}

const all = mongoose.models;
const out = [];
const refs = [];

out.push("# Database schema reference\n");
out.push("_Generated from `src/models/*.js` by `npm run docs:schema` — do not edit by hand._\n");
out.push(`There are **${Object.keys(all).length} collections**. Field type \`ObjectId → X\` is a link to a document of collection X.\n`);

out.push("## Contents\n");
for (const [area, names] of AREAS) out.push(`- **${area}**: ${names.filter((n) => all[n]).map((n) => `[${all[n].collection.name}](#${all[n].collection.name})`).join(", ")}`);
const listed = new Set(AREAS.flatMap((a) => a[1]));
const unlisted = Object.keys(all).filter((n) => !listed.has(n));
if (unlisted.length) out.push(`- **Other**: ${unlisted.map((n) => `[${all[n].collection.name}](#${all[n].collection.name})`).join(", ")}`);
out.push("");

const sections = [...AREAS, ...(unlisted.length ? [["Other", unlisted]] : [])];
for (const [area, names] of sections) {
  out.push(`---\n\n## ${area}\n`);
  for (const name of names.filter((n) => all[n])) {
    const model = all[name];
    const schema = model.schema;
    out.push(`### ${model.collection.name}\n`);
    out.push(`Model: \`${name}\` · file: \`src/models/${name}.js\`\n`);
    out.push("| Field | Type | Rules | Default |");
    out.push("|---|---|---|---|");
    for (const [field, p] of Object.entries(schema.paths)) {
      if (field === "__v") continue;
      const t = typeOf(p);
      const m = t.match(/→ (\w+)/);
      if (m) refs.push([name, m[1], field]);
      out.push(`| \`${field}\` | ${t} | ${rules(p) || "—"} | ${defaultOf(p)} |`);
    }
    if (schema.options.timestamps) out.push("| `createdAt`, `updatedAt` | Date | automatic | now |");
    const idx = schema.indexes();
    if (idx.length) {
      out.push("\n**Indexes**\n");
      for (const [fields, opts] of idx) {
        const f = Object.entries(fields).map(([k, v]) => `${k}${v === -1 ? " (desc)" : ""}`).join(" + ");
        const flags = [opts.unique && "unique", opts.sparse && "sparse"].filter(Boolean).join(", ");
        out.push(`- ${f}${flags ? ` — ${flags}` : ""}`);
      }
    }
    out.push("");
  }
}

// relationship diagram (GitHub / VS Code render Mermaid)
const seen = new Set();
const lines = [];
for (const [from, to, field] of refs) {
  const key = `${from}>${to}>${field}`;
  if (seen.has(key) || !all[to]) continue;
  seen.add(key);
  lines.push(`    ${to} ||--o{ ${from} : "${field}"`);
}
out.push("---\n\n## How collections are linked\n");
out.push("```mermaid\nerDiagram\n" + lines.join("\n") + "\n```\n");
out.push("Sites are also linked by the editor's own numeric id (`siteClientId`) in `sitethemes`, `pages`, `sitesettings`, `formresponses`, `orders`, `submissions`, `coupons` and `pageviews`, together with the owner. Per-site data is always scoped to its `owner`.\n");

fs.mkdirSync(path.join(__dirname, "../docs"), { recursive: true });
const target = path.join(__dirname, "../docs/SCHEMA.md");
fs.writeFileSync(target, out.join("\n"));
console.log(`Wrote ${target} (${Object.keys(all).length} collections)`);
process.exit(0);