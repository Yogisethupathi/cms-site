import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const feedbackFilePath = path.resolve(__dirname, "../data/feedback.json");
const enquiriesFilePath = path.resolve(__dirname, "../data/enquiries.json");
const publishedSitesFilePath = path.resolve(__dirname, "../data/published_sites.json");

const RESERVED_SUBDOMAINS = new Set([
  "www", "api", "admin", "superadmin", "app", "mail", "smtp", "ftp",
  "static", "assets", "cdn", "dashboard", "login", "signin", "signup",
  "support", "help", "blog", "status", "docs", "dev", "developer", "test",
  "staging", "root", "billing", "payments", "webhooks", "sites", "site",
  "console", "my", "portal", "system", "internal", "public",
]);

function slugifySub(text) {
  if (!text) return "site";
  let slug = String(text)
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (slug.length < 3) slug = `${slug || "site"}-web`;
  if (slug.length > 40) slug = slug.slice(0, 40).replace(/-+$/, "");
  return slug;
}

export function feedbackSyncPlugin() {
  return {
    name: "vite-feedback-sync-plugin",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlPath = req.url ? req.url.split("?")[0] : "";

        const isFeedback = urlPath.startsWith("/api/feedback");
        const isEnquiries = urlPath.startsWith("/api/enquiries");
        const isPublish = urlPath.startsWith("/api/publish");
        const isPublicSites = urlPath.startsWith("/api/public/sites");

        if (!isFeedback && !isEnquiries && !isPublish && !isPublicSites) {
          return next();
        }

        // Cross-origin headers to allow requests from port 5173, 5174, 5175
        res.setHeader("Access-Control-Allow-Origin", "*");
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type");

        if (req.method === "OPTIONS") {
          res.statusCode = 204;
          return res.end();
        }

        // File helpers
        const readData = (p) => {
          try {
            if (fs.existsSync(p)) {
              return JSON.parse(fs.readFileSync(p, "utf8"));
            }
          } catch (e) {
            console.error(`Error reading ${p}:`, e);
          }
          return [];
        };

        const writeData = (p, data) => {
          try {
            fs.mkdirSync(path.dirname(p), { recursive: true });
            fs.writeFileSync(p, JSON.stringify(data, null, 2), "utf8");
          } catch (e) {
            console.error(`Error writing ${p}:`, e);
          }
        };


        // -------------------------------------------------------------
        // --- PUBLISHING & SUBDOMAIN ROUTING (Development & Production API)
        // -------------------------------------------------------------
        if (isPublish || isPublicSites) {
          res.setHeader("Content-Type", "application/json");

          // Helper to get sites
          const getSites = () => readData(publishedSitesFilePath);
          const saveSites = (sites) => writeData(publishedSitesFilePath, sites);

          // 1. POST /api/publish/generate-subdomain
          if (req.method === "POST" && (urlPath === "/api/publish/generate-subdomain" || urlPath === "/api/publish/generate-subdomain/")) {
            let body = "";
            req.on("data", (chunk) => { body += chunk; });
            req.on("end", () => {
              try {
                const { projectName, siteId } = JSON.parse(body || "{}");
                let base = slugifySub(projectName || "site");
                const sites = getSites();

                const isTaken = (sub) => {
                  if (RESERVED_SUBDOMAINS.has(sub)) return true;
                  return sites.some((s) => s.subdomain === sub && String(s.projectId) !== String(siteId));
                };

                let candidate = base;
                if (isTaken(candidate)) {
                  for (let i = 2; i <= 99; i++) {
                    const test = `${base}-${i}`;
                    if (!isTaken(test)) {
                      candidate = test;
                      break;
                    }
                  }
                  if (isTaken(candidate)) {
                    candidate = `${base}-${Math.random().toString(36).substring(2, 6)}`;
                  }
                }

                res.statusCode = 200;
                return res.end(JSON.stringify({ success: true, subdomain: candidate, available: true }));
              } catch (e) {
                res.statusCode = 400;
                return res.end(JSON.stringify({ success: false, error: e.message }));
              }
            });
            return;
          }

          // 2. GET /api/publish/subdomain/:name/available
          if (req.method === "GET" && urlPath.startsWith("/api/publish/subdomain/")) {
            const rawSub = urlPath.replace("/api/publish/subdomain/", "").replace("/available", "").trim().toLowerCase();
            const sites = getSites();
            const siteIdParam = (req.url.split("?")[1] || "").match(/siteId=([^&]+)/)?.[1];

            const isReserved = RESERVED_SUBDOMAINS.has(rawSub);
            const isTaken = isReserved || sites.some((s) => s.subdomain === rawSub && String(s.projectId) !== String(siteIdParam));

            let alternative = null;
            if (isTaken) {
              const base = slugifySub(rawSub);
              for (let i = 2; i <= 99; i++) {
                const alt = `${base}-${i}`;
                if (!RESERVED_SUBDOMAINS.has(alt) && !sites.some((s) => s.subdomain === alt && String(s.projectId) !== String(siteIdParam))) {
                  alternative = alt;
                  break;
                }
              }
              if (!alternative) alternative = `${base}-${Math.random().toString(36).substring(2, 6)}`;
            }

            res.statusCode = 200;
            return res.end(JSON.stringify({
              success: true,
              available: !isTaken,
              reason: isReserved ? "That name is reserved" : (isTaken ? "That subdomain is already taken" : null),
              suggestedAlternative: alternative,
            }));
          }

          // 3. POST /api/publish/:siteId/unpublish
          if (req.method === "POST" && urlPath.includes("/unpublish")) {
            const siteId = urlPath.replace("/api/publish/", "").replace("/unpublish", "").trim();
            const sites = getSites();
            const idx = sites.findIndex((s) => String(s.projectId) === String(siteId) || String(s.clientId) === String(siteId));

            if (idx >= 0) {
              sites[idx].publicationStatus = "unpublished";
              sites[idx].lastUpdatedAt = new Date().toISOString();
              saveSites(sites);
              res.statusCode = 200;
              return res.end(JSON.stringify({
                success: true,
                message: "Project successfully unpublished.",
                site: { projectId: siteId, publicationStatus: "unpublished" },
              }));
            }

            res.statusCode = 404;
            return res.end(JSON.stringify({ success: false, message: "Project not found in published registry." }));
          }

          // 4. POST /api/publish/:siteId (Publish or Update)
          if (req.method === "POST" && urlPath.startsWith("/api/publish/")) {
            const siteId = urlPath.replace("/api/publish/", "").trim();
            let body = "";
            req.on("data", (chunk) => { body += chunk; });
            req.on("end", () => {
              try {
                const data = JSON.parse(body || "{}");
                const rawSub = slugifySub(data.subdomain || data.projectName || "site");

                if (RESERVED_SUBDOMAINS.has(rawSub)) {
                  res.statusCode = 400;
                  return res.end(JSON.stringify({ success: false, error: `"${rawSub}" is a reserved system name.` }));
                }

                const sites = getSites();
                const conflict = sites.find((s) => s.subdomain === rawSub && String(s.projectId) !== String(siteId));
                if (conflict) {
                  res.statusCode = 409;
                  return res.end(JSON.stringify({ success: false, error: "That subdomain is already registered to another website." }));
                }

                const existingIdx = sites.findIndex((s) => String(s.projectId) === String(siteId) || String(s.clientId) === String(siteId));
                const currentVersion = existingIdx >= 0 ? (sites[existingIdx].publishedVersion || 1) + 1 : 1;

                const publishedRecord = {
                  projectId: String(siteId),
                  clientId: String(siteId),
                  projectName: data.projectName || data.title || "Untitled Website",
                  subdomain: rawSub,
                  customDomain: data.customDomain || null,
                  publicationStatus: "published",
                  publishedVersion: currentVersion,
                  publishedAt: existingIdx >= 0 && sites[existingIdx].publishedAt ? sites[existingIdx].publishedAt : new Date().toISOString(),
                  lastUpdatedAt: new Date().toISOString(),
                  owner: data.owner || { id: "usr_guest", name: "Guest User", email: "guest@marqwon.local" },
                  snapshot: data.snapshot || {
                    siteName: data.projectName || data.title,
                    pageTitle: data.pageTitle,
                    blocks: data.blocks || [],
                    heroColor: data.heroColor,
                    heroImage: data.heroImage,
                    siteBgColor: data.siteBgColor,
                    themeFont: data.themeFont,
                    templateId: data.templateId,
                  },
                };

                if (existingIdx >= 0) {
                  sites[existingIdx] = publishedRecord;
                } else {
                  sites.unshift(publishedRecord);
                }

                saveSites(sites);

                const host = req.headers.host || "localhost:5173";
                const isLocal = host.includes("localhost") || host.includes("127.0.0.1");
                const protocol = req.headers["x-forwarded-proto"] || "http";
                const publicUrl = isLocal ? `http://${rawSub}.localhost:5173` : `${protocol}://${rawSub}.sitesapp.io`;
                const directUrl = isLocal ? `http://localhost:5173/?site=${rawSub}` : publicUrl;

                res.statusCode = 200;
                return res.end(JSON.stringify({
                  success: true,
                  site: publishedRecord,
                  publicUrl,
                  directUrl,
                  subdomainUrl: publicUrl,
                }));
              } catch (e) {
                res.statusCode = 500;
                return res.end(JSON.stringify({ success: false, error: e.message }));
              }
            });
            return;
          }

          // 5. GET /api/public/sites/by-subdomain/:sub
          if (req.method === "GET" && urlPath.startsWith("/api/public/sites/by-subdomain/")) {
            const sub = urlPath.replace("/api/public/sites/by-subdomain/", "").trim().toLowerCase();
            const sites = getSites();
            const match = sites.find((s) => s.subdomain === sub && s.publicationStatus === "published");

            if (!match) {
              res.statusCode = 404;
              return res.end(JSON.stringify({
                success: false,
                message: `No active website published at subdomain "${sub}".`,
                subdomain: sub,
              }));
            }

            res.statusCode = 200;
            return res.end(JSON.stringify({
              success: true,
              site: match.snapshot,
              meta: {
                projectId: match.projectId,
                projectName: match.projectName,
                subdomain: match.subdomain,
                publishedVersion: match.publishedVersion,
                publishedAt: match.publishedAt,
                lastUpdatedAt: match.lastUpdatedAt,
                publicationStatus: match.publicationStatus,
              },
            }));
          }

          // 6. GET /api/public/sites/:id
          if (req.method === "GET" && urlPath.startsWith("/api/public/sites/")) {
            const id = urlPath.replace("/api/public/sites/", "").trim();
            const sites = getSites();
            const match = sites.find((s) => (String(s.projectId) === String(id) || String(s.clientId) === String(id)) && s.publicationStatus === "published");

            if (!match) {
              res.statusCode = 404;
              return res.end(JSON.stringify({ success: false, message: "Site not found" }));
            }

            res.statusCode = 200;
            return res.end(JSON.stringify({
              success: true,
              site: match.snapshot,
              meta: match,
            }));
          }
        }

        // --- ENQUIRIES / FORM SUBMISSIONS ROUTING ---
        if (isEnquiries) {
          // GET /api/enquiries
          if (req.method === "GET" && (urlPath === "/api/enquiries" || urlPath === "/api/enquiries/")) {
            const list = readData(enquiriesFilePath);
            res.setHeader("Content-Type", "application/json");
            return res.end(JSON.stringify(list));
          }

          // POST /api/enquiries
          if (req.method === "POST" && (urlPath === "/api/enquiries" || urlPath === "/api/enquiries/")) {
            let body = "";
            req.on("data", (chunk) => {
              body += chunk;
            });
            req.on("end", () => {
              try {
                const item = JSON.parse(body);
                const newItem = {
                  id: item.id || `enq_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
                  referenceId: item.referenceId || `ENQ-${Math.floor(1000 + Math.random() * 9000)}`,
                  firstName: item.firstName || "",
                  lastName: item.lastName || "",
                  customerName: item.customerName || `${item.firstName || ""} ${item.lastName || ""}`.trim() || "Website Visitor",
                  customerEmail: item.customerEmail || item.email || "inquiry@client.com",
                  customerPhone: item.customerPhone || item.phone || "N/A",
                  businessName: item.businessName || "Individual / Startup",
                  subject: item.subject || "Website & Solutions Inquiry",
                  message: item.message || "",
                  type: item.type || "general_contact",
                  receivedAt: item.receivedAt || new Date().toISOString(),
                  status: item.status || "New",
                  adminNotes: item.adminNotes || "",
                  updatedAt: new Date().toISOString(),
                };

                const current = readData(enquiriesFilePath);
                const updated = [newItem, ...current.filter((e) => e.id !== newItem.id)];
                writeData(enquiriesFilePath, updated);

                res.setHeader("Content-Type", "application/json");
                res.statusCode = 201;
                return res.end(JSON.stringify(newItem));
              } catch (err) {
                res.statusCode = 400;
                return res.end(JSON.stringify({ error: err.message }));
              }
            });
            return;
          }

          // PATCH /api/enquiries/:id
          if (req.method === "PATCH" && urlPath.startsWith("/api/enquiries/")) {
            const id = urlPath.replace("/api/enquiries/", "");
            let body = "";
            req.on("data", (chunk) => {
              body += chunk;
            });
            req.on("end", () => {
              try {
                const updates = JSON.parse(body);
                const current = readData(enquiriesFilePath);
                const idx = current.findIndex((e) => e.id === id);
                if (idx !== -1) {
                  current[idx] = {
                    ...current[idx],
                    ...updates,
                    updatedAt: new Date().toISOString(),
                  };
                  writeData(enquiriesFilePath, current);
                  res.setHeader("Content-Type", "application/json");
                  return res.end(JSON.stringify(current[idx]));
                }
                res.statusCode = 404;
                return res.end(JSON.stringify({ error: "Enquiry not found" }));
              } catch (err) {
                res.statusCode = 400;
                return res.end(JSON.stringify({ error: err.message }));
              }
            });
            return;
          }

          // DELETE /api/enquiries/:id
          if (req.method === "DELETE" && urlPath.startsWith("/api/enquiries/")) {
            const id = urlPath.replace("/api/enquiries/", "");
            const current = readData(enquiriesFilePath);
            const filtered = current.filter((e) => e.id !== id);
            writeData(enquiriesFilePath, filtered);
            res.setHeader("Content-Type", "application/json");
            return res.end(JSON.stringify({ success: true, id }));
          }
        }

        // --- FEEDBACK ROUTING ---
        if (isFeedback) {
          // GET /api/feedback
          if (req.method === "GET" && (urlPath === "/api/feedback" || urlPath === "/api/feedback/")) {
            const list = readData(feedbackFilePath);
            res.setHeader("Content-Type", "application/json");
            return res.end(JSON.stringify(list));
          }

          // POST /api/feedback
          if (req.method === "POST" && (urlPath === "/api/feedback" || urlPath === "/api/feedback/")) {
            let body = "";
            req.on("data", (chunk) => {
              body += chunk;
            });
            req.on("end", () => {
              try {
                const item = JSON.parse(body);
                const newItem = {
                  id: item.id || `FB-${Math.floor(2000 + Math.random() * 8000)}`,
                  userName: item.userName || "Anonymous User",
                  userEmail: item.userEmail || "anonymous@example.com",
                  category: item.category || "General",
                  rating: Number(item.rating) || 5,
                  title: item.title || "Feedback Submission",
                  message: item.message || "",
                  status: item.status || "pending",
                  adminNotes: item.adminNotes || "",
                  deviceInfo: item.deviceInfo || "Web Browser",
                  createdAt: item.createdAt || new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                };

                const current = readData(feedbackFilePath);
                const updated = [newItem, ...current.filter((f) => f.id !== newItem.id)];
                writeData(feedbackFilePath, updated);

                res.setHeader("Content-Type", "application/json");
                res.statusCode = 201;
                return res.end(JSON.stringify(newItem));
              } catch (err) {
                res.statusCode = 400;
                return res.end(JSON.stringify({ error: err.message }));
              }
            });
            return;
          }

          // PATCH /api/feedback/:id
          if (req.method === "PATCH" && urlPath.startsWith("/api/feedback/")) {
            const id = urlPath.replace("/api/feedback/", "");
            let body = "";
            req.on("data", (chunk) => {
              body += chunk;
            });
            req.on("end", () => {
              try {
                const updates = JSON.parse(body);
                const current = readData(feedbackFilePath);
                const idx = current.findIndex((f) => f.id === id);
                if (idx !== -1) {
                  current[idx] = {
                    ...current[idx],
                    ...updates,
                    updatedAt: new Date().toISOString(),
                  };
                  writeData(feedbackFilePath, current);
                  res.setHeader("Content-Type", "application/json");
                  return res.end(JSON.stringify(current[idx]));
                }
                res.statusCode = 404;
                return res.end(JSON.stringify({ error: "Feedback not found" }));
              } catch (err) {
                res.statusCode = 400;
                return res.end(JSON.stringify({ error: err.message }));
              }
            });
            return;
          }

          // DELETE /api/feedback/:id
          if (req.method === "DELETE" && urlPath.startsWith("/api/feedback/")) {
            const id = urlPath.replace("/api/feedback/", "");
            const current = readData(feedbackFilePath);
            const filtered = current.filter((f) => f.id !== id);
            writeData(feedbackFilePath, filtered);
            res.setHeader("Content-Type", "application/json");
            return res.end(JSON.stringify({ success: true, id }));
          }
        }

        next();
      });
    },
  };
}

export default feedbackSyncPlugin;
