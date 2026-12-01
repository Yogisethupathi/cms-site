const mongoose = require("mongoose");
const { Schema } = mongoose;

/** Super-admin audit trail (Settings → Security). */
const schema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    logId: { type: String, required: true },
    actor: { type: String, default: "" },
    action: { type: String, default: "" },
    severity: { type: String, default: "info" },
    ip: { type: String, default: "" },
    seq: { type: Number, default: 0 },
    data: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

schema.index({ owner: 1, logId: 1 }, { unique: true });
schema.index({ owner: 1, seq: -1 });

module.exports = mongoose.model("AuditLog", schema);