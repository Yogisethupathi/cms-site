const mongoose = require("mongoose");
const { Schema } = mongoose;
const { Mixed } = Schema.Types;

/** One page of a site (Home, About, Menu...). The blocks of the page are stored inside it. */
const schema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    siteClientId: { type: String, required: true },
    pageId: { type: String, required: true }, // the editor's own id (Date.now())
    name: { type: String, default: "" },
    slug: { type: String, default: "" },
    pageTitle: { type: String }, // the hero headline of this page
    position: { type: Number, default: 0 },
    blocks: { type: [Mixed], default: [] },
    seo: {
      title: { type: String },
      description: { type: String },
      image: { type: String },
    },
    extra: { type: Mixed, default: {} }, // any other field the editor puts on a page
  },
  { timestamps: true, minimize: false }
);

schema.index({ owner: 1, siteClientId: 1, pageId: 1 }, { unique: true });
schema.index({ owner: 1, siteClientId: 1, position: 1 });

module.exports = mongoose.model("Page", schema);
