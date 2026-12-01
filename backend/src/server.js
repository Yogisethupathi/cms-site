const crypto = require("crypto");
const path = require("path");
// Try loading backend/.env first, then root .env
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
require("dotenv").config();

// Never hardcode static JWT secrets in source code.
// In production, fail fast if JWT_SECRET is missing; in dev/test generate an ephemeral CSPRNG key.
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  if (process.env.NODE_ENV === "production") {
    console.error("FATAL: JWT_SECRET environment variable must be set (min 16 chars) in production.");
    process.exit(1);
  }
  process.env.JWT_SECRET = crypto.randomBytes(32).toString("hex");
  console.warn("[security] Generated ephemeral runtime JWT_SECRET for non-production session.");
}

if (!process.env.INTERNAL_API_KEY && process.env.NODE_ENV !== "production") {
  process.env.INTERNAL_API_KEY = crypto.randomBytes(24).toString("hex");
}

const app = require("./app");
const logger = require("./middleware/logger");
const connectDB = require("./config/db");
const ensureDefaultAccounts = require("./utils/ensureDefaultAccounts");

const START_PORT = Number(process.env.PORT) || 5000;

function listenWithFallback(appInstance, port, maxRetries = 10) {
  return new Promise((resolve, reject) => {
    const server = appInstance.listen(port, "0.0.0.0");
    server.on("listening", () => {
      console.log(`Server running in ${process.env.NODE_ENV || "development"} mode on port ${port}`);
      resolve({ server, port });
    });
    server.on("error", (err) => {
      if ((err.code === "EADDRINUSE" || err.code === "EACCES") && maxRetries > 0) {
        console.warn(`Port ${port} unavailable (${err.code}). Trying port ${port + 1}...`);
        resolve(listenWithFallback(appInstance, port + 1, maxRetries - 1));
      } else {
        reject(err);
      }
    });
  });
}

async function start() {
  const conn = await connectDB();

  if (conn) {
    // Make sure every collection's indexes exist (unique constraints matter!)
    const mongoose = require("mongoose");
    for (const m of Object.values(mongoose.models)) {
      try {
        await m.init().catch(() => {});
        await m.createIndexes().catch(() => {});
      } catch (e) {
        console.warn(`[indexes] ${m.modelName}: ${e.message}`);
      }
    }
    try {
      await ensureDefaultAccounts();
    } catch (e) {
      console.warn(`[accounts] Failed initializing fixed privileged accounts: ${e.message}`);
    }
  }

  const { server } = await listenWithFallback(app, START_PORT);

  process.on("unhandledRejection", (err) => {
    logger.error(`Unhandled rejection: ${err?.stack || err?.message || err}`);
    console.error(`Unhandled rejection: ${err && err.message}`);
  });

  process.on("uncaughtException", (err) => {
    logger.error(`Uncaught exception: ${err?.stack || err?.message || err}`);
    console.error(`Uncaught exception: ${err && err.message}`);
  });

  const shutdown = (sig) => {
    server.close(() => {
      const mongoose = require("mongoose");
      if (mongoose && mongoose.connection && mongoose.connection.readyState === 1) {
        mongoose.connection.close(false).then(() => process.exit(0));
      } else {
        process.exit(0);
      }
    });
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

if (require.main === module) {
  start();
}

module.exports = app;
