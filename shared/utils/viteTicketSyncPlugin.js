import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const filePath = path.resolve(__dirname, "../data/tickets.json");

export function ticketSyncPlugin() {
  return {
    name: "vite-ticket-sync-plugin",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // Strip query params for routing
        const urlPath = req.url ? req.url.split("?")[0] : "";

        if (!urlPath.startsWith("/api/tickets")) {
          return next();
        }

        // CORS headers to enable cross-port access
        res.setHeader("Access-Control-Allow-Origin", "*");
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type");

        if (req.method === "OPTIONS") {
          res.statusCode = 204;
          return res.end();
        }

        const readTickets = () => {
          try {
            if (fs.existsSync(filePath)) {
              return JSON.parse(fs.readFileSync(filePath, "utf8"));
            }
          } catch (e) {
            console.error("Error reading shared tickets.json:", e);
          }
          return [];
        };

        const writeTickets = (data) => {
          try {
            fs.mkdirSync(path.dirname(filePath), { recursive: true });
            fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
          } catch (e) {
            console.error("Error writing shared tickets.json:", e);
          }
        };

        // GET /api/tickets
        if (req.method === "GET" && (urlPath === "/api/tickets" || urlPath === "/api/tickets/")) {
          const tickets = readTickets();
          res.setHeader("Content-Type", "application/json");
          return res.end(JSON.stringify(tickets));
        }

        // POST /api/tickets
        if (req.method === "POST" && (urlPath === "/api/tickets" || urlPath === "/api/tickets/")) {
          let body = "";
          req.on("data", (chunk) => {
            body += chunk;
          });
          req.on("end", () => {
            try {
              const ticket = JSON.parse(body);
              const current = readTickets();
              const updated = [ticket, ...current.filter((t) => t.id !== ticket.id)];
              writeTickets(updated);
              res.setHeader("Content-Type", "application/json");
              res.statusCode = 201;
              return res.end(JSON.stringify(ticket));
            } catch (err) {
              res.statusCode = 400;
              return res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        // PATCH /api/tickets/:id
        if (req.method === "PATCH" && urlPath.startsWith("/api/tickets/")) {
          const id = urlPath.replace("/api/tickets/", "");
          let body = "";
          req.on("data", (chunk) => {
            body += chunk;
          });
          req.on("end", () => {
            try {
              const updates = JSON.parse(body);
              const current = readTickets();
              const idx = current.findIndex((t) => t.id === id);
              if (idx !== -1) {
                current[idx] = {
                  ...current[idx],
                  ...updates,
                  updatedAt: new Date().toISOString(),
                };
                writeTickets(current);
                res.setHeader("Content-Type", "application/json");
                return res.end(JSON.stringify(current[idx]));
              }
              res.statusCode = 404;
              return res.end(JSON.stringify({ error: "Ticket not found" }));
            } catch (err) {
              res.statusCode = 400;
              return res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        // DELETE /api/tickets/:id
        if (req.method === "DELETE" && urlPath.startsWith("/api/tickets/")) {
          const id = urlPath.replace("/api/tickets/", "");
          const current = readTickets();
          const filtered = current.filter((t) => t.id !== id);
          writeTickets(filtered);
          res.setHeader("Content-Type", "application/json");
          return res.end(JSON.stringify({ success: true, id }));
        }

        next();
      });
    },
  };
}
