/**
 * Tiny mail service.
 *  - SMTP_HOST set      -> real SMTP (SendGrid, Gmail, SES, Mailgun... any SMTP)
 *  - NODE_ENV=test      -> messages are collected in `mailer.outbox` (used by the tests)
 *  - otherwise          -> printed to the console so local development needs no setup
 * sendMail() never throws: a mail problem must never break an order or a sign-up.
 */
const nodemailer = require("nodemailer");

const outbox = [];
let transport = null;

function getTransport() {
  if (transport) return transport;
  if (process.env.SMTP_HOST) {
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || "false") === "true",
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
  } else if (process.env.NODE_ENV === "test") {
    transport = nodemailer.createTransport({ jsonTransport: true });
  } else {
    transport = nodemailer.createTransport({ streamTransport: true, newline: "unix", buffer: true });
  }
  return transport;
}

const escapeHtml = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function sendMail({ to, subject, text, html }) {
  if (!to) return false;
  const message = {
    from: process.env.MAIL_FROM || "Marqwon Sites <no-reply@localhost>",
    to,
    subject,
    text,
    html,
  };
  try {
    const info = await getTransport().sendMail(message);
    if (process.env.NODE_ENV === "test") outbox.push(message);
    else if (!process.env.SMTP_HOST) console.log(`\n[mail:dev] To: ${to}\n[mail:dev] Subject: ${subject}\n${text}\n`);
    return info;
  } catch (err) {
    console.error(`[mail] failed to send "${subject}" to ${to}: ${err.message}`);
    return false;
  }
}

function getGmailOtpTransport() {
  const user = String(process.env.EMAIL_USER || "").trim();
  const pass = String(process.env.EMAIL_PASS || "").trim();
  if (!user || !pass) {
    const err = new Error(
      "Email service is not configured. Set EMAIL_USER and EMAIL_PASS in backend .env to send OTP emails."
    );
    err.statusCode = 503;
    err.code = "EMAIL_NOT_CONFIGURED";
    throw err;
  }
  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
}

async function sendOtpEmail({ to, otp, name = "" }) {
  const gmailTransport = getGmailOtpTransport();
  const fromUser = String(process.env.EMAIL_USER || "").trim();
  const safeName = escapeHtml(name || "there");
  const safeOtp = escapeHtml(otp);

  const info = await gmailTransport.sendMail({
    from: process.env.MAIL_FROM || `Marqwon CMS <${fromUser}>`,
    to,
    subject: "Password Reset OTP",
    text: `Hello ${name || "there"},\n\nYour 4-digit password reset OTP is: ${otp}\n\nThis OTP expires in 5 minutes. If you did not request a password reset, please ignore this email.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:20px;border:1px solid #e2e8f0;border-radius:12px;">
      <h2 style="margin:0 0 12px;color:#0f172a;">Password Reset OTP</h2>
      <p style="color:#475569;font-size:14px;">Hello ${safeName},</p>
      <p style="color:#475569;font-size:14px;">Use the following 4-digit verification code to reset your password:</p>
      <div style="margin:18px 0;padding:14px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;text-align:center;font-size:28px;font-weight:700;letter-spacing:8px;color:#0f172a;">${safeOtp}</div>
      <p style="color:#64748b;font-size:12px;">This code expires in 5 minutes and can only be verified once.</p>
    </div>`,
  });
  return info;
}

module.exports = { sendMail, sendOtpEmail, escapeHtml, outbox };