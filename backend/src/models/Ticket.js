const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema(
  {
    ticketId: { type: String, required: true, unique: true, index: true },
    fromName: { type: String, required: true, trim: true },
    issue: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    severity: { type: String, enum: ["low", "medium", "high", "critical"], default: "medium" },
    status: { type: String, enum: ["open", "in_progress", "resolved", "closed"], default: "open" },
    category: { type: String, default: "Operations" },
    attachments: {
      type: [
        {
          url: { type: String, required: true, trim: true },
          name: { type: String, default: "", trim: true },
          mimetype: { type: String, default: "", trim: true },
          size: { type: Number, default: 0 },
        },
      ],
      default: [],
    },
    resolutionNotes: { type: String, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
    history: {
      type: [
        {
          timestamp: { type: String, default: () => new Date().toISOString() },
          event: { type: String, default: "" },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Ticket", ticketSchema);

