const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * Generic per-user key/value store for UI state that has no dedicated
 * collection: favourite templates/sites, uploaded logos, template block edits
 * (Princess/Taj/Saffron), super-admin settings, carts, etc.
 * `value` is the raw string the frontend stores.
 */
const userDataSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    key: { type: String, required: true },
    value: { type: String, default: "" },
  },
  { timestamps: true }
);

userDataSchema.index({ owner: 1, key: 1 }, { unique: true });

module.exports = mongoose.model("UserData", userDataSchema);