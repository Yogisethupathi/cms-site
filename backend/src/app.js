const crypto = require("crypto");
const path = require("path");
if (process.env.NODE_ENV !== "test") {
  require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
  require("dotenv").config();
}

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  if (process.env.NODE_ENV !== "production") {
    process.env.JWT_SECRET = crypto.randomBytes(32).toString("hex");
  } else if (process.env.VERCEL) {
    console.warn("WARNING: JWT_SECRET environment variable is missing or shorter than 16 characters.");
  }
}

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");
const ensureDefaultAccounts = require("./utils/ensureDefaultAccounts");

const authRoutes = require("./routes/authRoutes");
const siteRoutes = require("./routes/siteRoutes");
const designRoutes = require("./routes/designRoutes");
const editorRoutes = require("./routes/editorRoutes");
const templateRoutes = require("./routes/templateRoutes");
const homeRoutes = require("./routes/homeRoutes");
const preferencesRoutes = require("./routes/preferencesRoutes");
const cmsRoutes = require("./routes/cmsRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const publicRoutes = require("./routes/publicRoutes");
const syncRoutes = require("./routes/syncRoutes");
const formRoutes = require("./routes/formRoutes");
const electroRoutes = require("./routes/electroRoutes");
const adminRoutes = require("./routes/adminRoutes");
const publishRoutes = require("./routes/publishRoutes");
const submissionRoutes = require("./routes/submissionRoutes");
const shareRoutes = require("./routes/shareRoutes");
const orderRoutes = require("./routes/orderRoutes");
const versionRoutes = require("./routes/versionRoutes");
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const packageRoutes = require("./routes/packageRoutes");
const couponRoutes = require("./routes/couponRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const ticketRoutes = require("./routes/ticketRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");
const enquiryRoutes = require("./routes/enquiryRoutes");
const referralRoutes = require("./routes/referralRoutes");
const customerRoutes = require("./routes/customerRoutes");
const cartRoutes = require("./routes/cartRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const brandingRoutes = require("./routes/brandingRoutes");
const superadminRoutes = require("./routes/superadminRoutes");
const developerRoutes = require("./routes/developerRoutes");
const migrateRoutes = require("./routes/migrateRoutes");
const { razorpayWebhook } = require("./controllers/orderController");
const { serveUpload } = require("./controllers/uploadController");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const logger = require("./middleware/logger");
const sanitize = require("./middleware/sanitize");
const {
  lowLevelSecurityHeaders,
  preventParamPollution,
  rejectPrototypePollution,
} = require("./middleware/security");

const app = express();
app.disable("x-powered-by");

// Behind a reverse proxy (Render, Railway, Vercel, nginx...) so req.ip / protocol are right.
app.set("trust proxy", process.env.TRUST_PROXY ? Number(process.env.TRUST_PROXY) || 1 : (process.env.VERCEL ? 1 : 0));

// Global HTTP request logger middleware
app.use(logger);

// --- Security & parsing middleware -----------------------------------------
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(lowLevelSecurityHeaders);

// CLIENT_ORIGIN may be a comma separated list, e.g. "http://localhost:5173,https://app.example.com"
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const platformDomain = (process.env.PLATFORM_DOMAIN || "localhost:5173").trim().toLowerCase();
const vercelHosts = [
  process.env.VERCEL_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
]
  .filter(Boolean)
  .map((h) => h.trim().toLowerCase());

app.use(
  cors((req, callback) => {
    const origin = req.headers.origin;
    const reqHost = String(req.get("host") || "").trim().toLowerCase();
    let allow = false;

    // 1. Allow same-origin, curl, server-to-server (no Origin header), iframe "null", or wildcard
    if (!origin || origin === "null" || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
      allow = true;
    } else if (process.env.NODE_ENV !== "production") {
      // 2. Development & local environment
      allow = true;
    } else {
      // 3. Production: allow same-host, Vercel deployment hosts, or configured platform domain
      try {
        const parsed = new URL(origin);
        const originHost = parsed.host.toLowerCase();
        if (
          (reqHost && originHost === reqHost) ||
          vercelHosts.includes(originHost) ||
          originHost === platformDomain ||
          originHost.endsWith("." + platformDomain)
        ) {
          allow = true;
        }
      } catch (_) {}
    }

    callback(null, {
      origin: allow,
      credentials: true,
      methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE", "OPTIONS"],
      allowedHeaders: [
        "Content-Type",
        "Authorization",
        "X-Requested-With",
        "Accept",
        "Origin",
        "X-Api-Key",
        "X-Site-Id",
        "X-Client-Id",
      ],
    });
  })
);

// Payment webhooks need the RAW body to verify the signature, so this goes BEFORE express.json().
app.post("/api/webhooks/razorpay", express.raw({ type: "application/json", limit: "1mb" }), razorpayWebhook);

// sync batches carry whole pages/site settings, so allow a bigger body on that route
app.use("/api/sync", express.json({ limit: "30mb" }));
// Site documents (blocks, canvas JSON) can be large.
app.use(express.json({ limit: process.env.JSON_BODY_LIMIT || "25mb" }));
app.use(express.urlencoded({ extended: true }));

// Global NoSQL operator injection guard, prototype-pollution guard & HTTP parameter pollution guard
app.use(rejectPrototypePollution);
app.use(sanitize);
app.use(preventParamPollution);

if (process.env.NODE_ENV !== "test") {
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
}

// Basic rate limiting to slow down abuse
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: Number(process.env.API_RATE_LIMIT || 2000),
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// Ensure cached MongoDB connection is ready in serverless runtimes (Vercel Functions)
let dbBootstrapped = false;
app.use(async (req, res, next) => {
  if (process.env.NODE_ENV === "test") return next();
  try {
    const conn = await connectDB();
    if (conn && !dbBootstrapped) {
      dbBootstrapped = true;
      ensureDefaultAccounts().catch((e) => {
        console.warn(`[accounts] Failed initializing fixed privileged accounts: ${e.message}`);
      });
    }
  } catch (e) {
    console.warn(`[db] Middleware connection notice: ${e.message}`);
  }
  next();
});

// Uploaded images (disk or database) are served publicly
app.get("/uploads/:filename", serveUpload);

// --- Routes ------------------------------------------------------------------
app.get("/api/health", (req, res) => {
  const mongoose = require("mongoose");
  const state = mongoose.connection.readyState;
  res.status(state === 1 || process.env.NODE_ENV === "test" || !process.env.MONGO_URI ? 200 : 503).json({
    success: true,
    connected: state === 1,
    message: state === 1 ? "API is healthy" : "Database connecting or standalone",
    time: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/sites", siteRoutes);
app.use("/api/designs", designRoutes);
app.use("/api/editor", editorRoutes);
app.use("/api/templates", templateRoutes);
app.use("/api/home", homeRoutes);
app.use("/api/preferences", preferencesRoutes);
app.use("/api/cms", cmsRoutes);
app.use("/api/sync", syncRoutes);
app.use("/api/forms", formRoutes);
app.use("/api/electro", electroRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/superadmin", superadminRoutes);
app.use("/api/developer", developerRoutes);
app.use("/api/publish", publishRoutes);
app.use("/api/publishing", publishRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/carts", cartRoutes);
app.use("/api/wishlists", wishlistRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/branding", brandingRoutes);
app.use("/api/migrate", migrateRoutes);
app.use("/api/submissions", submissionRoutes);
app.use("/api/share", shareRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/versions", versionRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/enquiries", enquiryRoutes);
app.use("/api/referrals", referralRoutes);
app.use("/api/public", publicRoutes);

// --- Error handling ------------------------------------------------------------
app.use(notFound);
app.use(errorHandler);

module.exports = app;
