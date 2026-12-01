const mongoose = require("mongoose");
const { encryptSecret, hashSecret, maskApiKey } = require("../utils/cryptoSecrets");

const { Schema } = mongoose;

const cmsWebsiteSchema = new Schema(
  {
    externalId: {
      type: String,
      trim: true,
      sparse: true,
      index: true,
    },
    avatarLetter: {
      type: String,
      default: "",
    },
    avatarBg: {
      type: String,
      default: "",
    },
    name: {
      type: String,
      required: [true, "Website name is required"],
      trim: true,
    },
    domain: {
      type: String,
      required: [true, "Domain is required"],
      trim: true,
      lowercase: true,
    },
    websiteType: {
      type: String,
      enum: ["ecommerce", "restaurant_cafe", "other"],
      required: true,
      default: "ecommerce",
    },
    cmsPlatform: {
      type: String,
      required: true,
      default: "custom",
    },
    assignedCustomer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
      index: true,
    },
    assignedCustomerEmail: {
      type: String,
      default: "",
    },
    assignedCustomerName: {
      type: String,
      default: "",
    },
    connectionStatus: {
      type: String,
      enum: ["connected", "syncing", "disconnected", "auth_required", "sync_failed"],
      default: "connected",
      index: true,
    },
    lastSyncAt: {
      type: Date,
      default: Date.now,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    nextSyncInMinutes: {
      type: Number,
      default: 13,
    },
    ordersCount: {
      type: Number,
      default: 0,
    },
    enquiriesCount: {
      type: Number,
      default: 0,
    },
    syncSuccessRate: {
      type: Number,
      default: 99.2,
    },
    apiConfig: {
      // Encrypted at rest via AES-256-GCM; hidden from default queries and JSON serialization
      apiKey: { type: String, default: "", select: false },
      apiKeyHash: { type: String, default: "", select: false },
      apiKeyPreview: { type: String, default: "" },
      endpoint: { type: String, default: "" },
      webhookSecret: { type: String, default: "", select: false },
      hasWebhookSecret: { type: Boolean, default: false },
      authMethod: { type: String, default: "api_key" },
    },
    description: {
      type: String,
      default: "",
    },
    isOperational: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

cmsWebsiteSchema.pre("save", function protectApiSecrets(next) {
  if (this.apiConfig && this.isModified("apiConfig.apiKey")) {
    const raw = String(this.apiConfig.apiKey || "").trim();
    if (raw && !raw.startsWith("enc_v1:")) {
      this.apiConfig.apiKeyPreview = maskApiKey(raw);
      this.apiConfig.apiKeyHash = hashSecret(raw);
      this.apiConfig.apiKey = encryptSecret(raw);
    } else if (!raw) {
      this.apiConfig.apiKeyPreview = "";
      this.apiConfig.apiKeyHash = "";
    }
  }
  if (this.apiConfig && this.isModified("apiConfig.webhookSecret")) {
    const rawSec = String(this.apiConfig.webhookSecret || "").trim();
    if (rawSec && !rawSec.startsWith("enc_v1:")) {
      this.apiConfig.hasWebhookSecret = true;
      this.apiConfig.webhookSecret = encryptSecret(rawSec);
    } else if (!rawSec) {
      this.apiConfig.hasWebhookSecret = false;
    }
  }
  next();
});

cmsWebsiteSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  if (obj.apiConfig) {
    const preview = obj.apiConfig.apiKeyPreview || "";
    const hasKey = Boolean(preview || obj.apiConfig.apiKey);
    obj.apiConfig = {
      endpoint: obj.apiConfig.endpoint || "",
      authMethod: obj.apiConfig.authMethod || "api_key",
      apiKeyPreview: preview,
      hasApiKey: hasKey,
      hasWebhookSecret: Boolean(obj.apiConfig.hasWebhookSecret),
    };
  }
  delete obj.__v;
  return obj;
};

cmsWebsiteSchema.index({ assignedCustomer: 1, connectionStatus: 1 });
cmsWebsiteSchema.index({ domain: 1 });

module.exports = mongoose.model("CMSWebsite", cmsWebsiteSchema);
