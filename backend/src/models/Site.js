const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * A single flexible model that mirrors everything the frontend used to keep
 * in localStorage per-site (sites_clone_recent_sites, sites_clone_header_data_*,
 * sites_clone_hero_data_*, sites_clone_theme_font_*, sites_clone_custom_domain_*, etc).
 *
 * `blocks`, `headerData`, `heroData` and the *Pos fields are intentionally
 * Mixed/flexible because the page builder produces arbitrary nested JSON
 * (drag positions, custom block configs, Canva-style layers, etc).
 */
const siteSchema = new Schema(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Basic identity
    title: { type: String, required: true, trim: true, default: "Untitled site" },
    pageTitle: { type: String, default: "Your page title" },
    thumb: { type: String, default: "blank" },

    // Layout / content
    blocks: { type: Schema.Types.Mixed, default: [] },

    // Background & theme
    heroColor: { type: String, default: "#2f3b40" },
    heroImage: { type: String, default: null },
    siteBgColor: { type: String, default: "#ffffff" },
    themeFont: { type: String, default: "google-sans" },
    titleSize: { type: Number, default: 48 },
    fontWeight: { type: String, default: "300" },
    fontStyle: { type: String, default: "normal" },
    bodySize: { type: String, default: "text-base" },
    textColor: { type: String, default: "#000000" },

    // Header block
    showHeader: { type: Boolean, default: true },
    headerData: { type: Schema.Types.Mixed, default: {} },

    // Hero block
    showHero: { type: Boolean, default: true },
    heroData: { type: Schema.Types.Mixed, default: {} },

    // Free-drag positions within the hero (null = default position)
    heroTitlePos: { type: Schema.Types.Mixed, default: null },
    heroSubtitlePos: { type: Schema.Types.Mixed, default: null },
    heroBadgePos: { type: Schema.Types.Mixed, default: null },
    heroButtonsPos: { type: Schema.Types.Mixed, default: null },
    heroSitenamePos: { type: Schema.Types.Mixed, default: null },
    heroSpotlightPos: { type: Schema.Types.Mixed, default: null },

    // Domain
    customDomain: { type: String, default: "", trim: true, lowercase: true },

    // Housekeeping
    isTrashed: { type: Boolean, default: false, index: true },
    trashedAt: { type: Date, default: null },
    lastOpenedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

siteSchema.index({ owner: 1, isTrashed: 1, updatedAt: -1 });
siteSchema.index({ customDomain: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model("Site", siteSchema);
