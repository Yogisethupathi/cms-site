const mongoose = require("mongoose");
const { Schema } = mongoose;

/** One visitor response to a form block (replaces sites_clone_form_responses_*). */
const formSubmissionSchema = new Schema(
  {
    site: { type: Schema.Types.ObjectId, ref: "Site", required: true },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    blockId: { type: String, required: true },
    formTitle: { type: String, default: "" },
    answers: [
      {
        _id: false,
        fieldId: String,
        label: String,
        // a bare `type: String` here would be read by Mongoose as the array's
        // own type declaration, so the field must be wrapped:
        type: { type: String },
        value: Schema.Types.Mixed,
      },
    ],
    isRead: { type: Boolean, default: false },
    meta: {
      ip: String,
      userAgent: String,
    },
  },
  { timestamps: true }
);

formSubmissionSchema.index({ site: 1, blockId: 1, createdAt: -1 });

module.exports = mongoose.model("FormSubmission", formSubmissionSchema);
