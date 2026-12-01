const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
  {
    feedbackId: { type: String, required: true, unique: true, index: true },
    userName: { type: String, default: "Anonymous Contributor", trim: true },
    userEmail: { type: String, default: "anonymous@example.com", trim: true, lowercase: true },
    category: { type: String, default: "General" },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    title: { type: String, default: "User Feedback", trim: true },
    message: { type: String, default: "", trim: true },
    status: { type: String, enum: ["pending", "reviewed", "resolved", "archived"], default: "pending" },
    adminNotes: { type: String, default: "" },
    deviceInfo: { type: String, default: "Web Browser" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Feedback", feedbackSchema);

