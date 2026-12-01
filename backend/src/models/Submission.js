const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * Anything a visitor sends from a published site that isn't a shop order:
 * table reservations, bookings, contact enquiries, franchise enquiries, newsletter sign-ups...
 */
const submissionSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    site: { type: Schema.Types.ObjectId, ref: "Site", required: true },
    siteClientId: { type: String, required: true },
    type: {
      type: String,
      enum: ["reservation", "booking", "enquiry", "contact", "franchise", "newsletter", "feedback", "other"],
      default: "enquiry",
    },
    status: { type: String, enum: ["new", "confirmed", "done", "spam"], default: "new" },
    name: { type: String, default: "" },
    email: { type: String, default: "", lowercase: true },
    phone: { type: String, default: "" },
    message: { type: String, default: "" },
    data: { type: Schema.Types.Mixed, default: {} }, // template specific fields (guests, date, outlet...)
    note: { type: String, default: "" }, // owner's private note
    sourceBlock: { type: String, default: "" },
    ip: { type: String, default: "" },
  },
  { timestamps: true }
);

submissionSchema.index({ owner: 1, siteClientId: 1, createdAt: -1 });
submissionSchema.index({ owner: 1, status: 1, type: 1 });
submissionSchema.index({ site: 1, type: 1, email: 1 });

module.exports = mongoose.model("Submission", submissionSchema);