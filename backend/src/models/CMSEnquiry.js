const mongoose = require("mongoose");
const { Schema } = mongoose;

const cmsEnquirySchema = new Schema(
  {
    referenceId: {
      type: String,
      required: true,
      index: true,
    },
    websiteId: {
      type: Schema.Types.ObjectId,
      ref: "CMSWebsite",
      required: false,
      index: true,
    },
    websiteExternalId: {
      type: String,
      default: "",
      index: true,
    },
    websiteName: {
      type: String,
      default: "",
    },
    customerName: {
      type: String,
      required: true,
    },
    customerEmail: {
      type: String,
      default: "",
    },
    customerPhone: {
      type: String,
      default: "",
    },
    type: {
      type: String,
      enum: ["table_booking", "reservation", "private_dining", "catering", "general_enquiry", "complaint"],
      default: "table_booking",
    },
    partySize: {
      type: Number,
      default: 2,
    },
    requestedDateTime: {
      type: Date,
      default: Date.now,
    },
    specialRequests: {
      type: String,
      default: "",
    },
    message: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["new", "in_progress", "responded", "confirmed", "resolved", "cancelled"],
      default: "new",
      index: true,
    },
    assignedStaff: {
      type: String,
      default: "Front Desk Host",
    },
  },
  { timestamps: true }
);

cmsEnquirySchema.index({ websiteId: 1, requestedDateTime: -1 });

module.exports = mongoose.model("CMSEnquiry", cmsEnquirySchema);
