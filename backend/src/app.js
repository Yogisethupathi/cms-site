const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/authRoutes");
const siteRoutes = require("./routes/siteRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const publicRoutes = require("./routes/publicRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

// --- Security & parsing middleware -----------------------------------------
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "*",
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" })); // generous limit: blocks/canvas JSON can get large
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== "test") {
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
}

// Basic rate limiting to slow down brute-force / abuse
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api", apiLimiter);

// Serve uploaded images statically
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// --- Routes ------------------------------------------------------------------
app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "API is healthy", time: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);
app.use("/api/sites", siteRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/public", publicRoutes);

// --- Error handling ------------------------------------------------------------
app.use(notFound);
app.use(errorHandler);

module.exports = app;
