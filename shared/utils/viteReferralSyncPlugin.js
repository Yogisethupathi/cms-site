import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const filePath = path.resolve(__dirname, "../data/referrals.json");

const DEFAULT_REFERRAL_STATE = {
  balance: 0,
  points: 0,
  referralPrefix: "ZS-",
  referralHandle: "YOGI",
  discountEnabled: true,
  discountType: "percent", // "percent" | "fixed"
  discountValue: 15,
  minOrderAmount: 0,
  maxDiscountAmount: 2000,
  referrerRewardPoints: 25,
  referrerRewardCash: 25,
  customCoupons: [],
  generatedReferrals: [],
  history: [],
  updatedAt: new Date().toISOString(),
};

function readState() {
  try {
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
      return { ...DEFAULT_REFERRAL_STATE, ...parsed };
    }
  } catch (e) {
    console.error("Error reading referrals.json:", e);
  }
  return { ...DEFAULT_REFERRAL_STATE };
}

function writeState(data) {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
  } catch (e) {
    console.error("Error writing referrals.json:", e);
  }
}

export function referralSyncPlugin() {
  return {
    name: "vite-referral-sync-plugin",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlPath = req.url ? req.url.split("?")[0] : "";

        if (!urlPath.startsWith("/api/referrals")) {
          return next();
        }

        res.setHeader("Access-Control-Allow-Origin", "*");
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, x-api-key");
        res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");

        if (req.method === "OPTIONS") {
          res.statusCode = 204;
          return res.end();
        }

        // GET /api/referrals
        if (req.method === "GET" && (urlPath === "/api/referrals" || urlPath === "/api/referrals/")) {
          const state = readState();
          res.setHeader("Content-Type", "application/json");
          return res.end(JSON.stringify(state));
        }

        // POST / PUT / PATCH /api/referrals
        if (
          (req.method === "POST" || req.method === "PUT" || req.method === "PATCH") &&
          (urlPath === "/api/referrals" || urlPath === "/api/referrals/")
        ) {
          let body = "";
          req.on("data", (c) => {
            body += c;
          });
          req.on("end", () => {
            try {
              const patch = JSON.parse(body || "{}");
              const cur = readState();
              const next = {
                ...cur,
                ...patch,
                updatedAt: new Date().toISOString(),
              };
              writeState(next);
              res.setHeader("Content-Type", "application/json");
              return res.end(JSON.stringify(next));
            } catch (err) {
              res.statusCode = 400;
              return res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        // POST /api/referrals/redeem  { code, subtotal, discountAmount, siteName, rewardPoints, rewardCash, description, type }
        if (req.method === "POST" && urlPath === "/api/referrals/redeem") {
          let body = "";
          req.on("data", (c) => {
            body += c;
          });
          req.on("end", () => {
            try {
              const payload = JSON.parse(body || "{}");
              const cur = readState();
              const rawCode = String(payload.code || `${cur.referralPrefix || ""}${cur.referralHandle || ""}`).trim().toUpperCase();
              const currentGenerated = Array.isArray(cur.generatedReferrals) ? cur.generatedReferrals : [];
              const matchedGen = currentGenerated.find((g) => String(g.code || "").trim().toUpperCase() === rawCode);
              const earnedPts = Number(payload.rewardPoints ?? matchedGen?.rewardPoints ?? cur.referrerRewardPoints ?? 25);
              const earnedCash = Number(payload.rewardCash ?? matchedGen?.rewardPoints ?? cur.referrerRewardCash ?? earnedPts);
              const nextGenerated = matchedGen
                ? currentGenerated.map((g) =>
                    g.id === matchedGen.id
                      ? {
                          ...g,
                          uses: (Number(g.uses) || 0) + 1,
                          totalDiscountGiven: Number(((Number(g.totalDiscountGiven) || 0) + (Number(payload.discountAmount) || 0)).toFixed(2)),
                          lastUsedAt: new Date().toISOString(),
                        }
                      : g
                  )
                : currentGenerated;
              const tx = {
                id: `tx_${Date.now()}`,
                date: new Date().toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                }),
                type: payload.type || "Website Order",
                code: rawCode,
                siteName: payload.siteName || "Storefront",
                subtotal: Number(payload.subtotal) || 0,
                discountAmount: Number(payload.discountAmount) || 0,
                points: earnedPts,
                cashAmount: earnedCash,
                description:
                  payload.description ||
                  `Code ${rawCode} applied on ${payload.siteName || "Storefront"} (₹${Number(payload.discountAmount || 0).toLocaleString("en-IN")} off)`,
              };
              const next = {
                ...cur,
                points: (Number(cur.points) || 0) + earnedPts,
                balance: Number(((Number(cur.balance) || 0) + earnedCash).toFixed(2)),
                generatedReferrals: nextGenerated,
                history: [tx, ...(Array.isArray(cur.history) ? cur.history : [])],
                updatedAt: new Date().toISOString(),
              };
              writeState(next);
              res.setHeader("Content-Type", "application/json");
              return res.end(JSON.stringify(next));
            } catch (err) {
              res.statusCode = 400;
              return res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        next();
      });
    },
  };
}

