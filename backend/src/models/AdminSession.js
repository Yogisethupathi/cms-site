const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * Server-side session & hashed refresh token tracking across all CMS apps.
 * Raw refresh tokens are NEVER stored in plain text.
 */
const adminSessionSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    sessionId: { type: String, required: true, unique: true, index: true },
    refreshTokenHash: { type: String, required: true, index: true },
    app: {
      type: String,
      enum: ["frontend", "admin", "superadmin", "developer", "api"],
      default: "frontend",
      index: true,
    },
    role: { type: String, default: "editor" },
    ip: { type: String, default: "" },
    userAgent: { type: String, default: "", maxlength: 400 },
    lastActivityAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date, default: null, index: true },
    revokeReason: { type: String, default: "" },
  },
  { timestamps: true }
);

// Automatically expire sessions from MongoDB once past `expiresAt`
adminSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
adminSessionSchema.index({ user: 1, revokedAt: 1 });

adminSessionSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  delete obj.refreshTokenHash;
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model("AdminSession", adminSessionSchema);
