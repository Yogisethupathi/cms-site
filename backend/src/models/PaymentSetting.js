const mongoose = require("mongoose");
const { Schema } = mongoose;
const { encryptSecret, decryptSecret, maskApiKey } = require("../utils/cryptoSecrets");

/**
 * Server-side encrypted payment gateway credentials
 * (replaces insecure plaintext cms_payment_gateway_credentials in localStorage).
 * Secret keys and webhook secrets are encrypted via AES-256-GCM and NEVER returned in API responses.
 */
const paymentSettingSchema = new Schema(
  {
    scope: { type: String, required: true, unique: true, default: "global" },
    provider: {
      type: String,
      enum: ["stripe", "razorpay", "cashfree", "custom"],
      default: "stripe",
    },
    environment: {
      type: String,
      enum: ["test", "live"],
      default: "live",
    },
    publishableKey: { type: String, default: "", trim: true },
    secretKeyEncrypted: { type: String, default: "", select: false },
    webhookSecretEncrypted: { type: String, default: "", select: false },
    secretKeyPreview: { type: String, default: "" },
    webhookSecretPreview: { type: String, default: "" },
    hasSecretKey: { type: Boolean, default: false },
    hasWebhookSecret: { type: Boolean, default: false },
    enabled: { type: Boolean, default: true },
    captureMode: {
      type: String,
      enum: ["automatic", "manual"],
      default: "automatic",
    },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

paymentSettingSchema.pre("save", function encryptPaymentFields(next) {
  if (this.isModified("secretKeyEncrypted")) {
    const raw = String(this.secretKeyEncrypted || "").trim();
    if (raw && !raw.startsWith("enc_v1:")) {
      this.secretKeyPreview = maskApiKey(raw);
      this.hasSecretKey = true;
      this.secretKeyEncrypted = encryptSecret(raw);
    } else if (!raw) {
      this.secretKeyPreview = "";
      this.hasSecretKey = false;
    }
  }
  if (this.isModified("webhookSecretEncrypted")) {
    const rawSec = String(this.webhookSecretEncrypted || "").trim();
    if (rawSec && !rawSec.startsWith("enc_v1:")) {
      this.webhookSecretPreview = maskApiKey(rawSec);
      this.hasWebhookSecret = true;
      this.webhookSecretEncrypted = encryptSecret(rawSec);
    } else if (!rawSec) {
      this.webhookSecretPreview = "";
      this.hasWebhookSecret = false;
    }
  }
  next();
});

paymentSettingSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    scope: this.scope,
    provider: this.provider,
    environment: this.environment,
    publishableKey: this.publishableKey,
    secretKeyPreview: this.secretKeyPreview || "",
    webhookSecretPreview: this.webhookSecretPreview || "",
    hasSecretKey: Boolean(this.hasSecretKey),
    hasWebhookSecret: Boolean(this.hasWebhookSecret),
    enabled: Boolean(this.enabled),
    captureMode: this.captureMode,
    updatedAt: this.updatedAt,
  };
};

// Server-only helper to decrypt secrets for payment SDK calls
paymentSettingSchema.statics.getDecryptedGatewayConfig = async function getDecryptedGatewayConfig(scope = "global") {
  const doc = await this.findOne({ scope }).select("+secretKeyEncrypted +webhookSecretEncrypted");
  if (!doc) return null;
  return {
    provider: doc.provider,
    environment: doc.environment,
    publishableKey: doc.publishableKey,
    secretKey: doc.secretKeyEncrypted ? decryptSecret(doc.secretKeyEncrypted) : "",
    webhookSecret: doc.webhookSecretEncrypted ? decryptSecret(doc.webhookSecretEncrypted) : "",
    enabled: doc.enabled,
    captureMode: doc.captureMode,
  };
};

module.exports = mongoose.model("PaymentSetting", paymentSettingSchema);
