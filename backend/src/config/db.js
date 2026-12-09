const dns = require("dns");
const mongoose = require("mongoose");

// Cached so the same connection is reused (also safe on serverless hosts).
let connecting = null;

async function connectDB() {
  const uri = process.env.CMS_MONGO_URI || process.env.MONGO_URI;
  const hasDbInUri = /\/[^/?]+(\?|$)/.test(uri.replace(/^mongodb(\+srv)?:\/\/[^/]+/, ""));
  const dbName =
    process.env.CMS_MONGO_DB_NAME ||
    process.env.MONGO_DB_NAME ||
    (hasDbInUri ? undefined : "cms_database");
  if (!uri) {
    console.warn("CMS_MONGO_URI / MONGO_URI is not set in the environment. Running in development fallback mode.");
    return null;
  }
  if (mongoose.connection.readyState === 1) return mongoose.connection;

  // Some networks (ISP/router DNS, VPNs) refuse the SRV lookup that
  // mongodb+srv:// needs ("querySrv ECONNREFUSED"). Setting DNS_SERVERS in .env,
  // e.g. DNS_SERVERS=8.8.8.8,1.1.1.1, makes Node use Google/Cloudflare DNS instead.
  if (process.env.DNS_SERVERS) {
    try {
      dns.setServers(process.env.DNS_SERVERS.split(",").map((s) => s.trim()).filter(Boolean));
    } catch (e) {
      console.warn("Could not set custom DNS servers:", e.message);
    }
  }

  if (!connecting) {
    mongoose.set("strictQuery", true);
    connecting = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000,
        dbName,
      })
      .then((conn) => {
        console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
        return conn.connection;
      })
      .catch((err) => {
        connecting = null;
        console.warn(`MongoDB connection notice: ${err.message}.`);
        return null;
      });
  }
  return connecting;
}

module.exports = connectDB;
