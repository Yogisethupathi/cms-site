const mongoose = require("mongoose");
const { Schema } = mongoose;

/** A submission to a "form" block on a site. */
const formResponseSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    // The exact localStorage key the frontend used, e.g.
    // sites_clone_form_responses_1699_1700 — lets us hand it back unchanged.
    storageKey: { type: String, required: true },
    siteClientId: { type: String, default: "default" },
    blockId: { type: String, default: "" },
    submissionId: { type: String, required: true },
    submittedAt: { type: Date, default: Date.now },
    answers: { type: Schema.Types.Mixed, default: [] },
    data: { type: Schema.Types.Mixed, default: {} }, // the full original object
  },
  { timestamps: true }
);

formResponseSchema.index({ owner: 1, storageKey: 1, submissionId: 1 }, { unique: true });
formResponseSchema.index({ owner: 1, siteClientId: 1, submittedAt: -1 });

module.exports = mongoose.model("FormResponse", formResponseSchema);