const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * Uploaded images are stored in MongoDB itself (max 5 MB each, well under the
 * 16 MB document limit). That keeps the API stateless and deployable on hosts
 * with ephemeral disks (Render, Railway, Vercel, Heroku...).
 */
const uploadSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    filename: { type: String, required: true },
    originalName: { type: String, default: "" },
    mimetype: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true, select: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Upload", uploadSchema);