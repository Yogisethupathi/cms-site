/**
 * One-off developer tool: reads the template catalogs that are defined as constants in the
 * frontend (Home.jsx, Editor.jsx, restaurantTemplatesData.jsx) and writes
 * backend/src/data/templateCatalog.json — the seed data of the `templates` collection.
 *
 *   node scripts/extract-templates.js [path/to/frontend/src]
 *
 * The constants contain only literals, so they are evaluated in a sandbox where unknown
 * identifiers (icons, image helpers) turn into harmless placeholders.
 */
const fs = require("fs");
const path = require("path");

const SRC = path.resolve(process.argv[2] || path.join(__dirname, "../../frontend/src"));
const read = (f) => fs.readFileSync(path.join(SRC, f), "utf8").replace(/\r\n/g, "\n");

/** Returns the source text of `const|export const NAME = <literal>` up to its closing bracket. */
function grabLiteral(source, name) {
  const re = new RegExp(`(?:export\\s+)?const\\s+${name}\\s*=\\s*`);
  const m = re.exec(source);
  if (!m) throw new Error(`Could not find ${name}`);
  let i = m.index + m[0].length;
  const open = source[i];
  const close = open === "[" ? "]" : "}";
  let depth = 0, inStr = null, esc = false;
  for (let j = i; j < source.length; j++) {
    const c = source[j];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === inStr) inStr = null;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") inStr = c;
    else if (c === "/" && source[j + 1] === "/") j = source.indexOf("\n", j) - 1;
    else if (c === "/" && source[j + 1] === "*") j = source.indexOf("*/", j) + 1;
    else if (c === open) depth++;
    else if (c === close && --depth === 0) return source.slice(i, j + 1);
  }
  throw new Error(`Unterminated literal for ${name}`);
}

// Unknown identifiers (icons, TEMPLATE_PHOTOS...) become a placeholder that serialises to null.
const PLACEHOLDER = Symbol("placeholder");
function sandboxEval(text, known = {}) {
  const handler = {
    has: () => true,
    get(target, key) {
      if (key === Symbol.unscopables) return undefined;
      if (key in known) return known[key];
      const p = new Proxy(function () {}, {
        get: (t, k) => (k === PLACEHOLDER ? true : k === Symbol.toPrimitive ? () => "" : p),
        apply: () => p,
      });
      return p;
    },
  };
  return new Function("sandbox", `with (sandbox) { return (${text}); }`)(new Proxy({}, handler));
}
const clean = (v) =>
  JSON.parse(JSON.stringify(v, (k, val) => (typeof val === "function" || (val && val[PLACEHOLDER]) ? null : val)));

const editor = read("Editor.jsx");
const home = read("Home.jsx");
const restaurantData = read("restaurantTemplatesData.jsx");

const websiteTemplates = clean(sandboxEval(grabLiteral(editor, "WEBSITE_TEMPLATES")));
const colorOptions = clean(sandboxEval(grabLiteral(editor, "TEMPLATE_COLOR_OPTIONS")));
const typeTabs = clean(sandboxEval(grabLiteral(editor, "TEMPLATE_TYPE_TABS")));
const content = clean(sandboxEval(grabLiteral(editor, "WEBSITE_TEMPLATE_CONTENT")));
const homeTypeMap = clean(sandboxEval(grabLiteral(editor, "HOME_TEMPLATE_TO_WEBSITE_TEMPLATE_IDS")));

let restaurantTemplates = [];
try {
  restaurantTemplates = clean(sandboxEval(grabLiteral(restaurantData, "RESTAURANT_TEMPLATES")));
} catch (e) {
  console.warn("RESTAURANT_TEMPLATES not extracted:", e.message);
}
let homeTemplates = clean(sandboxEval(grabLiteral(home, "TEMPLATES"), { RESTAURANT_TEMPLATES: restaurantTemplates }));
homeTemplates = homeTemplates.filter((t) => t && typeof t === "object" && t.id);

const catalog = {
  generatedFrom: "frontend constants",
  homeTemplates,
  websiteTemplates: websiteTemplates.map((t) => ({
    ...t,
    variants: colorOptions[t.id] || [],
    typeTabs: typeTabs[t.id] || [],
    content: content[t.id] || null,
  })),
  homeTypeMap,
};

const out = path.join(__dirname, "../src/data/templateCatalog.json");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(catalog, null, 1));
console.log(`Wrote ${out}\n  home templates:    ${catalog.homeTemplates.length}\n  website templates: ${catalog.websiteTemplates.length}\n  with variants:     ${catalog.websiteTemplates.filter((t) => t.variants.length).length}`);
