const mongoose = require("mongoose");
const { Schema } = mongoose;

/** A person invited to a site from the Share dialog. */
const schema = new Schema(
  {
    site: { type: Schema.Types.ObjectId, ref: "Site", required: true, index: true },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    user: { type: Schema.Types.ObjectId, ref: "User", default: null, index: true }, // set once they have an account
    role: { type: String, enum: ["Editor", "Viewer"], default: "Viewer" },
    status: { type: String, enum: ["pending", "active"], default: "pending" },
  },
  { timestamps: true }
);

schema.index({ site: 1, email: 1 }, { unique: true });

module.exports = mongoose.model("SiteCollaborator", schema);