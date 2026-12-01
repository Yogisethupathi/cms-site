const mongoose = require("mongoose");
const { Schema } = mongoose;

const cmsAuditLogSchema = new Schema(
  {
    action: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ["website", "order", "enquiry", "sync", "user", "security"],
      default: "website",
    },
    actorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    actorName: {
      type: String,
      default: "System",
    },
    targetName: {
      type: String,
      default: "",
    },
    details: {
      type: Schema.Types.Mixed,
      default: {},
    },
    status: {
      type: String,
      enum: ["success", "warning", "error", "info"],
      default: "success",
    },
    ipAddress: {
      type: String,
      default: "127.0.0.1",
    },
  },
  { timestamps: true }
);

cmsAuditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model("CMSAuditLog", cmsAuditLogSchema);
