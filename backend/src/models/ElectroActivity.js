const mongoose = require("mongoose");
const { Schema } = mongoose;

/** Activity-stream entry of the Electronics-store CRM. */
const schema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    activityId: { type: String, required: true },
    customerId: { type: String, default: "" },
    action: { type: String, default: "" },
    seq: { type: Number, default: 0 },
    data: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

schema.index({ owner: 1, activityId: 1 }, { unique: true });
schema.index({ owner: 1, seq: -1 });

module.exports = mongoose.model("ElectroActivity", schema);