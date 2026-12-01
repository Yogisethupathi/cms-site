const crypto = require("crypto");

const ENC_PREFIX = "enc_v1:";

function getEncryptionKey() {
  const secret = process.env.API_KEY_ENCRYPTION_SECRET || process.env.JWT_SECRET || "";
  if (!secret) {
    throw new Error("Missing API_KEY_ENCRYPTION_SECRET or JWT_SECRET for server-side key protection");
  }
  return crypto.createHash("sha256").update(String(secret)).digest();
}

/**
 * Encrypts sensitive API keys / webhook secrets before storing in MongoDB (AES-256-GCM).
 */
function encryptSecret(plaintext) {
  if (!plaintext || typeof plaintext !== "string") return "";
  const trimmed = plaintext.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith(ENC_PREFIX)) return trimmed;

  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(trimmed, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${ENC_PREFIX}${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
}

/**
 * Server-only decryption for internal outbound webhook/API calls.
 */
function decryptSecret(payload) {
  if (!payload || typeof payload !== "string") return "";
  if (!payload.startsWith(ENC_PREFIX)) return payload;
  const parts = payload.slice(ENC_PREFIX.length).split(":");
  if (parts.length !== 3) return "";
  try {
    const key = getEncryptionKey();
    const iv = Buffer.from(parts[0], "hex");
    const authTag = Buffer.from(parts[1], "hex");
    const ciphertext = Buffer.from(parts[2], "hex");
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return decrypted.toString("utf8");
  } catch {
    return "";
  }
}

/**
 * One-way cryptographic digest for verifying API keys without exposing raw secrets.
 */
function hashSecret(plaintext) {
  if (!plaintext || typeof plaintext !== "string") return "";
  return crypto.createHash("sha256").update(plaintext.trim()).digest("hex");
}

/**
 * Constant-time string comparison resistant to timing side-channel attacks.
 */
function timingSafeEqualStr(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !a || !b) return false;
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

/**
 * Produces a non-sensitive display preview (e.g. "prn_••••2901") for UI display.
 */
function maskApiKey(rawKey) {
  if (!rawKey || typeof rawKey !== "string") return "";
  const trimmed = rawKey.trim();
  if (!trimmed || trimmed.startsWith(ENC_PREFIX)) return "••••••••";
  if (trimmed.length <= 8) return "••••••••";
  const prefix = trimmed.slice(0, 4);
  const suffix = trimmed.slice(-4);
  return `${prefix}••••${suffix}`;
}

module.exports = {
  encryptSecret,
  decryptSecret,
  hashSecret,
  timingSafeEqualStr,
  maskApiKey,
};

