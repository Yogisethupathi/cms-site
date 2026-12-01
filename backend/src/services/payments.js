/**
 * Razorpay helpers (no SDK needed).
 *   RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET     checkout + verification
 *   RAZORPAY_WEBHOOK_SECRET                   /api/webhooks/razorpay
 * When the keys are missing, "online" orders are rejected with a clear message and
 * Cash-on-Delivery keeps working.
 */
const crypto = require("crypto");

const configured = () => Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

const safeEqual = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

/** Creates the payment order on Razorpay. amount is in the main currency unit (rupees). */
async function createRazorpayOrder({ amount, currency = "INR", receipt }) {
  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` },
    body: JSON.stringify({ amount: Math.round(amount * 100), currency, receipt }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((json.error && json.error.description) || `Razorpay error (${res.status})`);
  return json; // { id, amount, currency, ... }
}

/** Checkout signature check: HMAC_SHA256(order_id + "|" + payment_id, key_secret) */
function verifyPaymentSignature({ orderId, paymentId, signature }) {
  if (!process.env.RAZORPAY_KEY_SECRET) return false;
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEqual(expected, signature || "");
}

/** Webhook signature check on the RAW request body. */
function verifyWebhookSignature(rawBody, signature) {
  if (!process.env.RAZORPAY_WEBHOOK_SECRET) return false;
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET).update(rawBody).digest("hex");
  return safeEqual(expected, signature || "");
}

module.exports = { configured, createRazorpayOrder, verifyPaymentSignature, verifyWebhookSignature };