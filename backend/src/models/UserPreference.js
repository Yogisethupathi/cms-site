const mongoose = require("mongoose");
const { Schema } = mongoose;
const { Mixed } = Schema.Types;

/** Per-user Home-page and editor preferences (favourites, view mode, recent searches...). */
const schema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    favoriteSiteIds: { type: [String], default: [] }, // site clientIds
    favoriteTemplateIds: { type: [String], default: [] },
    home: {
      view: { type: String, enum: ["grid", "list"], default: "grid" },
      sortBy: { type: String, enum: ["recent", "name", "created", "modified"], default: "recent" },
      category: { type: String, default: "all" },
    },
    recentSearches: { type: [String], default: [] },
    ui: { type: Mixed, default: {} }, // small editor UI choices (last device mode, panel tab...)
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model("UserPreference", schema);
