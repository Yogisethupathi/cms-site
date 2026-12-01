const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * One document per website a user has built.
 *
 * The frontend identifies sites by a numeric id (Date.now()) that it generates
 * itself, so we keep that as `clientId` / `legacyId` and use it for sync; `_id` is the real
 * Mongo id used by the REST API and for public lookups.
 *
 * Per-site editor preferences (fonts, hero positions, cart colours, pages...)
 * live in the SiteSetting / SiteTheme collection, keyed by the same clientId.
 */
const siteSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    clientId: { type: String, default: null },

    // id the frontend used before the API existed (Date.now()) — lets us import
    // localStorage sites idempotently.
    legacyId: { type: String, default: null },

    // Basic identity
    title: { type: String, required: true, trim: true, default: "Untitled site" },
    pageTitle: { type: String, default: "Your page title" },
    thumb: { type: String, default: "blank" },
    templateId: { type: String, default: null },
    activeTemplate: { type: String, default: null },
    logo: { type: String, default: null },

    // Layout / content (arbitrary page-builder JSON)
    blocks: { type: Schema.Types.Mixed, default: [] },
    pages: { type: Schema.Types.Mixed, default: [] }, // multi-page editor state
    siteMode: { type: String, enum: ["single", "multi"], default: "multi" },

    // Background & theme
    heroColor: { type: String, default: "#2f3b40" },
    heroImage: { type: String, default: null },
    heroVideo: { type: String, default: null },
    siteBgColor: { type: String, default: "#ffffff" },
    themeFont: { type: String, default: "google-sans" },
    titleSize: { type: Number, default: 48 },
    fontWeight: { type: String, default: "300" },
    fontStyle: { type: String, default: "normal" },
    bodySize: { type: String, default: "text-base" },
    textColor: { type: String, default: "#000000" },

    // Cart / toast styling
    cartBg: { type: String, default: null },
    cartText: { type: String, default: null },
    toastBg: { type: String, default: null },
    toastText: { type: String, default: null },

    // Header / hero blocks
    showHeader: { type: Boolean, default: true },
    headerData: { type: Schema.Types.Mixed, default: {} },
    showHero: { type: Boolean, default: true },
    heroData: { type: Schema.Types.Mixed, default: {} },
    heroTitlePos: { type: Schema.Types.Mixed, default: null },
    heroSubtitlePos: { type: Schema.Types.Mixed, default: null },
    heroBadgePos: { type: Schema.Types.Mixed, default: null },
    heroButtonsPos: { type: Schema.Types.Mixed, default: null },
    heroSitenamePos: { type: Schema.Types.Mixed, default: null },
    heroSpotlightPos: { type: Schema.Types.Mixed, default: null },

    // Any other frontend fields we don't model explicitly (e.g. "opened" label)
    extra: { type: Schema.Types.Mixed, default: {} },

    // Domain. Stored as null when not connected
    customDomain: { type: String, trim: true, lowercase: true, default: null },

    // Publishing. `subdomain` is unique across the whole platform.
    isPublished: { type: Boolean, default: false, index: true },
    publicationStatus: {
      type: String,
      enum: ["draft", "published", "unpublished"],
      default: "draft",
      index: true,
    },
    publishedVersion: { type: Number, default: 0 },
    publishedAt: { type: Date, default: null },
    lastPublishedAt: { type: Date, default: null },
    subdomain: { type: String, trim: true, lowercase: true, default: null },
    domainVerified: { type: Boolean, default: false },
    domainVerifiedAt: { type: Date, default: null },

    // Full object exactly as the frontend keeps it in sites_clone_recent_sites /
    // sites_clone_trash_sites (written by the sync layer, returned verbatim on bootstrap),
    // and its position in that list.
    clientData: { type: Schema.Types.Mixed, default: null },
    sortIndex: { type: Number, default: 0 },

    // When true, every item of an order must be one of this site's Products (server prices only).
    strictPricing: { type: Boolean, default: false },

    // E-commerce product allowance & package tier
    productLimit: { type: Number, default: 49, min: 0 },
    productTier: { type: String, default: "free" }, // "free", "tier_50", "tier_100", etc.
    productPackagePaid: { type: Number, default: 0, min: 0 }, // total INR paid toward product tier packages

    // "General access" from the Share dialog
    generalAccess: {
      visibility: { type: String, enum: ["restricted", "anyone_with_link", "public"], default: "restricted" },
      linkRole: { type: String, enum: ["Viewer", "Editor"], default: "Viewer" },
    },

    // Housekeeping
    isFavorite: { type: Boolean, default: false },
    isTrashed: { type: Boolean, default: false, index: true },
    trashedAt: { type: Date, default: null },
    lastOpenedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

siteSchema.pre("validate", function (next) {
  if (this.customDomain === "") this.customDomain = null;
  if (this.subdomain === "") this.subdomain = null;
  if (typeof next === "function") next();
});

siteSchema.pre("save", function (next) {
  if (this.customDomain === "") this.customDomain = null;
  if (this.subdomain === "") this.subdomain = null;
  if (typeof next === "function") next();
});

siteSchema.index(
  { owner: 1, clientId: 1 },
  { unique: true, partialFilterExpression: { clientId: { $type: "string", $gt: "" } } }
);
siteSchema.index({ owner: 1, isTrashed: 1, lastOpenedAt: -1 });

const nonEmptyString = { $type: "string", $gt: "" };
siteSchema.index(
  { customDomain: 1 },
  { unique: true, partialFilterExpression: { customDomain: nonEmptyString } }
);
siteSchema.index(
  { subdomain: 1 },
  { unique: true, partialFilterExpression: { subdomain: nonEmptyString } }
);
siteSchema.index(
  { owner: 1, legacyId: 1 },
  { unique: true, partialFilterExpression: { legacyId: nonEmptyString } }
);

/** Shape returned to anonymous visitors of a published site (no owner info). */
siteSchema.methods.toPublicJSON = function toPublicJSON() {
  const o = this.toObject();
  delete o.owner;
  delete o.legacyId;
  delete o.isFavorite;
  delete o.isTrashed;
  delete o.trashedAt;
  delete o.lastOpenedAt;
  delete o.__v;
  return o;
};

module.exports = mongoose.model("Site", siteSchema);
