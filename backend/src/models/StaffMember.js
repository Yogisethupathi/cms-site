const mongoose = require("mongoose");
const { Schema } = mongoose;

/** Staff roster shown in Settings → Users (invited admins / editors). */
const schema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    staffId: { type: String, required: true },
    name: { type: String, default: "" },
    email: { type: String, default: "", lowercase: true, trim: true },
    role: { type: String, default: "" },
    seq: { type: Number, default: 0 }, // keeps the roster order
    data: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

schema.index({ owner: 1, staffId: 1 }, { unique: true });

module.exports = mongoose.model("StaffMember", schema);