const mongoose = require("mongoose");

const passwordResetOtpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    otpHash: {
      type: String,
      default: "",
    },
    otpExpiresAt: {
      type: Date,
      required: true,
    },
    verificationAttempts: {
      type: Number,
      default: 0,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    resetTokenHash: {
      type: String,
      default: null,
      index: true,
    },
    resetTokenExpiresAt: {
      type: Date,
      default: null,
    },
    tokenUsed: {
      type: Boolean,
      default: false,
    },
    requestCount: {
      type: Number,
      default: 1,
    },
    lastRequestedAt: {
      type: Date,
      default: Date.now,
    },
    // MongoDB TTL index automatically cleans up expired OTP/reset records
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 },
    },
  },
  { timestamps: true }
);

passwordResetOtpSchema.index({ email: 1, createdAt: -1 });

module.exports = mongoose.model("PasswordResetOtp", passwordResetOtpSchema);
