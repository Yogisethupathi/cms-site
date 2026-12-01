const mongoose = require("mongoose");
const { Schema } = mongoose;

/** In-app notification bell entry. */
const schema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["order", "payment", "submission", "invite", "system"], default: "system" },
    title: { type: String, required: true, maxlength: 200 },
    body: { type: String, default: "", maxlength: 1000 },
    link: { type: String, default: "", maxlength: 300 }, // frontend route, e.g. "#orders"
    data: { type: Schema.Types.Mixed, default: {} },
    read: { type: Boolean, default: false },
    readAt: { type: Date, default: null },
  },
  { timestamps: true }
);

schema.index({ user: 1, read: 1, createdAt: -1 });

module.exports = mongoose.model("Notification", schema);