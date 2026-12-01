const mongoose = require("mongoose");
const { Schema } = mongoose;
const { Mixed } = Schema.Types;

/**
 * The look & layout settings of ONE site, as typed fields (one document per site).
 * Replaces ~25 loose key/value rows. Nothing has a default on purpose: a missing value means
 * "the editor uses its own default", exactly like before.
 */
const schema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    siteClientId: { type: String, required: true },

    // Branding
    logo: { type: String },
    activeTemplateId: { type: String },

    // Typography
    font: { type: String },
    titleSize: { type: Number },
    fontWeight: { type: String },
    fontStyle: { type: String },
    bodySize: { type: String },
    textColor: { type: String },

    // Page background
    siteBgColor: { type: String },

    // Header / hero sections
    showHeader: { type: Boolean },
    header: { type: Mixed }, // theme, layout, CTA, tagline, colours...
    showHero: { type: Boolean },
    hero: { type: Mixed }, // theme, height, badge, buttons, spotlight card...
    heroPositions: {
      title: { type: Mixed },
      subtitle: { type: Mixed },
      badge: { type: Mixed },
      buttons: { type: Mixed },
      siteName: { type: Mixed },
      spotlight: { type: Mixed },
    },

    // single page / multiple pages website
    mode: { type: String, enum: ["single", "multi"] },

    // Cart drawer + toast colours
    cart: { bg: { type: String }, text: { type: String } },
    toast: { bg: { type: String }, text: { type: String } },
  },
  { timestamps: true, minimize: false }
);

schema.index({ owner: 1, siteClientId: 1 }, { unique: true });

module.exports = mongoose.model("SiteTheme", schema);
