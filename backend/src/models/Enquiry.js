const mongoose = require("mongoose");

const enquirySchema = new mongoose.Schema(
  {
    enquiryId: { type: String, required: true, unique: true, index: true },
    referenceId: { type: String, default: "" },
    firstName: { type: String, default: "", trim: true },
    lastName: { type: String, default: "", trim: true },
    customerName: { type: String, default: "Website Visitor", trim: true },
    customerEmail: { type: String, default: "inquiry@client.com", trim: true, lowercase: true },
    customerPhone: { type: String, default: "N/A", trim: true },
    businessName: { type: String, default: "Individual / Startup", trim: true },
    subject: { type: String, default: "Website & Solutions Inquiry", trim: true },
    message: { type: String, default: "", trim: true },
    type: { type: String, default: "general_contact" },
    receivedAt: { type: String, default: () => new Date().toISOString() },
    status: { type: String, default: "New" },
    adminNotes: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Enquiry", enquirySchema);

