// vite.config.js
import { defineConfig } from "file:///C:/Users/Windows/Downloads/cms-remaster-fixed%20(1)/cms-remaster-fixed/admin/node_modules/vite/dist/node/index.js";
import react from "file:///C:/Users/Windows/Downloads/cms-remaster-fixed%20(1)/cms-remaster-fixed/admin/node_modules/@vitejs/plugin-react/dist/index.js";
import path2 from "path";

// ../shared/utils/viteTicketSyncPlugin.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
var __vite_injected_original_import_meta_url = "file:///C:/Users/Windows/Downloads/cms-remaster-fixed%20(1)/cms-remaster-fixed/shared/utils/viteTicketSyncPlugin.js";
var __filename = fileURLToPath(__vite_injected_original_import_meta_url);
var __dirname2 = path.dirname(__filename);
var filePath = path.resolve(__dirname2, "../data/tickets.json");
function ticketSyncPlugin() {
  return {
    name: "vite-ticket-sync-plugin",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlPath = req.url ? req.url.split("?")[0] : "";
        if (!urlPath.startsWith("/api/tickets")) {
          return next();
        }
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
        if (req.method === "GET" && (urlPath === "/api/tickets" || urlPath === "/api/tickets/")) {
          const tickets = readTickets();
          res.setHeader("Content-Type", "application/json");
          return res.end(JSON.stringify(tickets));
        }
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
                  updatedAt: (/* @__PURE__ */ new Date()).toISOString()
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
    }
  };
}

// vite.config.js
var __vite_injected_original_dirname = "C:\\Users\\Windows\\Downloads\\cms-remaster-fixed (1)\\cms-remaster-fixed\\developer";
var vite_config_default = defineConfig({
  plugins: [react(), ticketSyncPlugin()],
  server: {
    port: 5176,
    strictPort: true,
    fs: {
      allow: [".."]
    }
  },
  resolve: {
    alias: {
      "@": path2.resolve(__vite_injected_original_dirname, "./src"),
      "@shared": path2.resolve(__vite_injected_original_dirname, "../shared")
    }
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcuanMiLCAiLi4vc2hhcmVkL3V0aWxzL3ZpdGVUaWNrZXRTeW5jUGx1Z2luLmpzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiQzpcXFxcVXNlcnNcXFxcV2luZG93c1xcXFxEb3dubG9hZHNcXFxcY21zLXJlbWFzdGVyLWZpeGVkICgxKVxcXFxjbXMtcmVtYXN0ZXItZml4ZWRcXFxcZGV2ZWxvcGVyXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxXaW5kb3dzXFxcXERvd25sb2Fkc1xcXFxjbXMtcmVtYXN0ZXItZml4ZWQgKDEpXFxcXGNtcy1yZW1hc3Rlci1maXhlZFxcXFxkZXZlbG9wZXJcXFxcdml0ZS5jb25maWcuanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0M6L1VzZXJzL1dpbmRvd3MvRG93bmxvYWRzL2Ntcy1yZW1hc3Rlci1maXhlZCUyMCgxKS9jbXMtcmVtYXN0ZXItZml4ZWQvZGV2ZWxvcGVyL3ZpdGUuY29uZmlnLmpzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSBcInZpdGVcIjtcbmltcG9ydCByZWFjdCBmcm9tIFwiQHZpdGVqcy9wbHVnaW4tcmVhY3RcIjtcbmltcG9ydCBwYXRoIGZyb20gXCJwYXRoXCI7XG5pbXBvcnQgeyB0aWNrZXRTeW5jUGx1Z2luIH0gZnJvbSBcIi4uL3NoYXJlZC91dGlscy92aXRlVGlja2V0U3luY1BsdWdpbi5qc1wiO1xuXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoe1xuICBwbHVnaW5zOiBbcmVhY3QoKSwgdGlja2V0U3luY1BsdWdpbigpXSxcbiAgc2VydmVyOiB7XG4gICAgcG9ydDogNTE3NixcbiAgICBzdHJpY3RQb3J0OiB0cnVlLFxuICAgIGZzOiB7XG4gICAgICBhbGxvdzogW1wiLi5cIl0sXG4gICAgfSxcbiAgfSxcbiAgcmVzb2x2ZToge1xuICAgIGFsaWFzOiB7XG4gICAgICBcIkBcIjogcGF0aC5yZXNvbHZlKF9fZGlybmFtZSwgXCIuL3NyY1wiKSxcbiAgICAgIFwiQHNoYXJlZFwiOiBwYXRoLnJlc29sdmUoX19kaXJuYW1lLCBcIi4uL3NoYXJlZFwiKSxcbiAgICB9LFxuICB9LFxufSk7XG4iLCAiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXFdpbmRvd3NcXFxcRG93bmxvYWRzXFxcXGNtcy1yZW1hc3Rlci1maXhlZCAoMSlcXFxcY21zLXJlbWFzdGVyLWZpeGVkXFxcXHNoYXJlZFxcXFx1dGlsc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiQzpcXFxcVXNlcnNcXFxcV2luZG93c1xcXFxEb3dubG9hZHNcXFxcY21zLXJlbWFzdGVyLWZpeGVkICgxKVxcXFxjbXMtcmVtYXN0ZXItZml4ZWRcXFxcc2hhcmVkXFxcXHV0aWxzXFxcXHZpdGVUaWNrZXRTeW5jUGx1Z2luLmpzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9DOi9Vc2Vycy9XaW5kb3dzL0Rvd25sb2Fkcy9jbXMtcmVtYXN0ZXItZml4ZWQlMjAoMSkvY21zLXJlbWFzdGVyLWZpeGVkL3NoYXJlZC91dGlscy92aXRlVGlja2V0U3luY1BsdWdpbi5qc1wiO2ltcG9ydCBmcyBmcm9tIFwiZnNcIjtcbmltcG9ydCBwYXRoIGZyb20gXCJwYXRoXCI7XG5pbXBvcnQgeyBmaWxlVVJMVG9QYXRoIH0gZnJvbSBcInVybFwiO1xuXG5jb25zdCBfX2ZpbGVuYW1lID0gZmlsZVVSTFRvUGF0aChpbXBvcnQubWV0YS51cmwpO1xuY29uc3QgX19kaXJuYW1lID0gcGF0aC5kaXJuYW1lKF9fZmlsZW5hbWUpO1xuY29uc3QgZmlsZVBhdGggPSBwYXRoLnJlc29sdmUoX19kaXJuYW1lLCBcIi4uL2RhdGEvdGlja2V0cy5qc29uXCIpO1xuXG5leHBvcnQgZnVuY3Rpb24gdGlja2V0U3luY1BsdWdpbigpIHtcbiAgcmV0dXJuIHtcbiAgICBuYW1lOiBcInZpdGUtdGlja2V0LXN5bmMtcGx1Z2luXCIsXG4gICAgY29uZmlndXJlU2VydmVyKHNlcnZlcikge1xuICAgICAgc2VydmVyLm1pZGRsZXdhcmVzLnVzZSgocmVxLCByZXMsIG5leHQpID0+IHtcbiAgICAgICAgLy8gU3RyaXAgcXVlcnkgcGFyYW1zIGZvciByb3V0aW5nXG4gICAgICAgIGNvbnN0IHVybFBhdGggPSByZXEudXJsID8gcmVxLnVybC5zcGxpdChcIj9cIilbMF0gOiBcIlwiO1xuXG4gICAgICAgIGlmICghdXJsUGF0aC5zdGFydHNXaXRoKFwiL2FwaS90aWNrZXRzXCIpKSB7XG4gICAgICAgICAgcmV0dXJuIG5leHQoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENPUlMgaGVhZGVycyB0byBlbmFibGUgY3Jvc3MtcG9ydCBhY2Nlc3NcbiAgICAgICAgcmVzLnNldEhlYWRlcihcIkFjY2Vzcy1Db250cm9sLUFsbG93LU9yaWdpblwiLCBcIipcIik7XG4gICAgICAgIHJlcy5zZXRIZWFkZXIoXCJBY2Nlc3MtQ29udHJvbC1BbGxvdy1NZXRob2RzXCIsIFwiR0VULCBQT1NULCBQQVRDSCwgREVMRVRFLCBPUFRJT05TXCIpO1xuICAgICAgICByZXMuc2V0SGVhZGVyKFwiQWNjZXNzLUNvbnRyb2wtQWxsb3ctSGVhZGVyc1wiLCBcIkNvbnRlbnQtVHlwZVwiKTtcblxuICAgICAgICBpZiAocmVxLm1ldGhvZCA9PT0gXCJPUFRJT05TXCIpIHtcbiAgICAgICAgICByZXMuc3RhdHVzQ29kZSA9IDIwNDtcbiAgICAgICAgICByZXR1cm4gcmVzLmVuZCgpO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgcmVhZFRpY2tldHMgPSAoKSA9PiB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIGlmIChmcy5leGlzdHNTeW5jKGZpbGVQYXRoKSkge1xuICAgICAgICAgICAgICByZXR1cm4gSlNPTi5wYXJzZShmcy5yZWFkRmlsZVN5bmMoZmlsZVBhdGgsIFwidXRmOFwiKSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaCAoZSkge1xuICAgICAgICAgICAgY29uc29sZS5lcnJvcihcIkVycm9yIHJlYWRpbmcgc2hhcmVkIHRpY2tldHMuanNvbjpcIiwgZSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHJldHVybiBbXTtcbiAgICAgICAgfTtcblxuICAgICAgICBjb25zdCB3cml0ZVRpY2tldHMgPSAoZGF0YSkgPT4ge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICBmcy5ta2RpclN5bmMocGF0aC5kaXJuYW1lKGZpbGVQYXRoKSwgeyByZWN1cnNpdmU6IHRydWUgfSk7XG4gICAgICAgICAgICBmcy53cml0ZUZpbGVTeW5jKGZpbGVQYXRoLCBKU09OLnN0cmluZ2lmeShkYXRhLCBudWxsLCAyKSwgXCJ1dGY4XCIpO1xuICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgICAgIGNvbnNvbGUuZXJyb3IoXCJFcnJvciB3cml0aW5nIHNoYXJlZCB0aWNrZXRzLmpzb246XCIsIGUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBHRVQgL2FwaS90aWNrZXRzXG4gICAgICAgIGlmIChyZXEubWV0aG9kID09PSBcIkdFVFwiICYmICh1cmxQYXRoID09PSBcIi9hcGkvdGlja2V0c1wiIHx8IHVybFBhdGggPT09IFwiL2FwaS90aWNrZXRzL1wiKSkge1xuICAgICAgICAgIGNvbnN0IHRpY2tldHMgPSByZWFkVGlja2V0cygpO1xuICAgICAgICAgIHJlcy5zZXRIZWFkZXIoXCJDb250ZW50LVR5cGVcIiwgXCJhcHBsaWNhdGlvbi9qc29uXCIpO1xuICAgICAgICAgIHJldHVybiByZXMuZW5kKEpTT04uc3RyaW5naWZ5KHRpY2tldHMpKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBPU1QgL2FwaS90aWNrZXRzXG4gICAgICAgIGlmIChyZXEubWV0aG9kID09PSBcIlBPU1RcIiAmJiAodXJsUGF0aCA9PT0gXCIvYXBpL3RpY2tldHNcIiB8fCB1cmxQYXRoID09PSBcIi9hcGkvdGlja2V0cy9cIikpIHtcbiAgICAgICAgICBsZXQgYm9keSA9IFwiXCI7XG4gICAgICAgICAgcmVxLm9uKFwiZGF0YVwiLCAoY2h1bmspID0+IHtcbiAgICAgICAgICAgIGJvZHkgKz0gY2h1bms7XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcmVxLm9uKFwiZW5kXCIsICgpID0+IHtcbiAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgIGNvbnN0IHRpY2tldCA9IEpTT04ucGFyc2UoYm9keSk7XG4gICAgICAgICAgICAgIGNvbnN0IGN1cnJlbnQgPSByZWFkVGlja2V0cygpO1xuICAgICAgICAgICAgICBjb25zdCB1cGRhdGVkID0gW3RpY2tldCwgLi4uY3VycmVudC5maWx0ZXIoKHQpID0+IHQuaWQgIT09IHRpY2tldC5pZCldO1xuICAgICAgICAgICAgICB3cml0ZVRpY2tldHModXBkYXRlZCk7XG4gICAgICAgICAgICAgIHJlcy5zZXRIZWFkZXIoXCJDb250ZW50LVR5cGVcIiwgXCJhcHBsaWNhdGlvbi9qc29uXCIpO1xuICAgICAgICAgICAgICByZXMuc3RhdHVzQ29kZSA9IDIwMTtcbiAgICAgICAgICAgICAgcmV0dXJuIHJlcy5lbmQoSlNPTi5zdHJpbmdpZnkodGlja2V0KSk7XG4gICAgICAgICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgICAgICAgcmVzLnN0YXR1c0NvZGUgPSA0MDA7XG4gICAgICAgICAgICAgIHJldHVybiByZXMuZW5kKEpTT04uc3RyaW5naWZ5KHsgZXJyb3I6IGVyci5tZXNzYWdlIH0pKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICAvLyBQQVRDSCAvYXBpL3RpY2tldHMvOmlkXG4gICAgICAgIGlmIChyZXEubWV0aG9kID09PSBcIlBBVENIXCIgJiYgdXJsUGF0aC5zdGFydHNXaXRoKFwiL2FwaS90aWNrZXRzL1wiKSkge1xuICAgICAgICAgIGNvbnN0IGlkID0gdXJsUGF0aC5yZXBsYWNlKFwiL2FwaS90aWNrZXRzL1wiLCBcIlwiKTtcbiAgICAgICAgICBsZXQgYm9keSA9IFwiXCI7XG4gICAgICAgICAgcmVxLm9uKFwiZGF0YVwiLCAoY2h1bmspID0+IHtcbiAgICAgICAgICAgIGJvZHkgKz0gY2h1bms7XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcmVxLm9uKFwiZW5kXCIsICgpID0+IHtcbiAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgIGNvbnN0IHVwZGF0ZXMgPSBKU09OLnBhcnNlKGJvZHkpO1xuICAgICAgICAgICAgICBjb25zdCBjdXJyZW50ID0gcmVhZFRpY2tldHMoKTtcbiAgICAgICAgICAgICAgY29uc3QgaWR4ID0gY3VycmVudC5maW5kSW5kZXgoKHQpID0+IHQuaWQgPT09IGlkKTtcbiAgICAgICAgICAgICAgaWYgKGlkeCAhPT0gLTEpIHtcbiAgICAgICAgICAgICAgICBjdXJyZW50W2lkeF0gPSB7XG4gICAgICAgICAgICAgICAgICAuLi5jdXJyZW50W2lkeF0sXG4gICAgICAgICAgICAgICAgICAuLi51cGRhdGVzLFxuICAgICAgICAgICAgICAgICAgdXBkYXRlZEF0OiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKCksXG4gICAgICAgICAgICAgICAgfTtcbiAgICAgICAgICAgICAgICB3cml0ZVRpY2tldHMoY3VycmVudCk7XG4gICAgICAgICAgICAgICAgcmVzLnNldEhlYWRlcihcIkNvbnRlbnQtVHlwZVwiLCBcImFwcGxpY2F0aW9uL2pzb25cIik7XG4gICAgICAgICAgICAgICAgcmV0dXJuIHJlcy5lbmQoSlNPTi5zdHJpbmdpZnkoY3VycmVudFtpZHhdKSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgcmVzLnN0YXR1c0NvZGUgPSA0MDQ7XG4gICAgICAgICAgICAgIHJldHVybiByZXMuZW5kKEpTT04uc3RyaW5naWZ5KHsgZXJyb3I6IFwiVGlja2V0IG5vdCBmb3VuZFwiIH0pKTtcbiAgICAgICAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICAgICAgICByZXMuc3RhdHVzQ29kZSA9IDQwMDtcbiAgICAgICAgICAgICAgcmV0dXJuIHJlcy5lbmQoSlNPTi5zdHJpbmdpZnkoeyBlcnJvcjogZXJyLm1lc3NhZ2UgfSkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIERFTEVURSAvYXBpL3RpY2tldHMvOmlkXG4gICAgICAgIGlmIChyZXEubWV0aG9kID09PSBcIkRFTEVURVwiICYmIHVybFBhdGguc3RhcnRzV2l0aChcIi9hcGkvdGlja2V0cy9cIikpIHtcbiAgICAgICAgICBjb25zdCBpZCA9IHVybFBhdGgucmVwbGFjZShcIi9hcGkvdGlja2V0cy9cIiwgXCJcIik7XG4gICAgICAgICAgY29uc3QgY3VycmVudCA9IHJlYWRUaWNrZXRzKCk7XG4gICAgICAgICAgY29uc3QgZmlsdGVyZWQgPSBjdXJyZW50LmZpbHRlcigodCkgPT4gdC5pZCAhPT0gaWQpO1xuICAgICAgICAgIHdyaXRlVGlja2V0cyhmaWx0ZXJlZCk7XG4gICAgICAgICAgcmVzLnNldEhlYWRlcihcIkNvbnRlbnQtVHlwZVwiLCBcImFwcGxpY2F0aW9uL2pzb25cIik7XG4gICAgICAgICAgcmV0dXJuIHJlcy5lbmQoSlNPTi5zdHJpbmdpZnkoeyBzdWNjZXNzOiB0cnVlLCBpZCB9KSk7XG4gICAgICAgIH1cblxuICAgICAgICBuZXh0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICB9O1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjtBQUE0YSxTQUFTLG9CQUFvQjtBQUN6YyxPQUFPLFdBQVc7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QUcsUUFBUSxDQUFDLFVBQVU7QUFDeEIsb0JBQVE7QUFBQSxVQUNWLENBQUM7QUFDRCxjQUFJLEdBQUcsT0FBTyxNQUFNO0FBQ2xCLGdCQUFJO0FBQ0Ysb0JBQU0sVUFBVSxLQUFLLE1BQU0sSUFBSTtBQUMvQixvQkFBTSxVQUFVLFlBQVk7QUFDNUIsb0JBQU0sTUFBTSxRQUFRLFVBQVUsQ0FBQyxNQUFNLEVBQUUsT0FBTyxFQUFFO0FBQ2hELGtCQUFJLFFBQVEsSUFBSTtBQUNkLHdCQUFRLEdBQUcsSUFBSTtBQUFBLGtCQUNiLEdBQUcsUUFBUSxHQUFHO0FBQUEsa0JBQ2QsR0FBRztBQUFBLGtCQUNILFlBQVcsb0JBQUksS0FBSyxHQUFFLFlBQVk7QUFBQSxnQkFDcEM7QUFDQSw2QkFBYSxPQUFPO0FBQ3BCLG9CQUFJLFVBQVUsZ0JBQWdCLGtCQUFrQjtBQUNoRCx1QkFBTyxJQUFJLElBQUksS0FBSyxVQUFVLFFBQVEsR0FBRyxDQUFDLENBQUM7QUFBQSxjQUM3QztBQUNBLGtCQUFJLGFBQWE7QUFDakIscUJBQU8sSUFBSSxJQUFJLEtBQUssVUFBVSxFQUFFLE9BQU8sbUJBQW1CLENBQUMsQ0FBQztBQUFBLFlBQzlELFNBQVMsS0FBSztBQUNaLGtCQUFJLGFBQWE7QUFDakIscUJBQU8sSUFBSSxJQUFJLEtBQUssVUFBVSxFQUFFLE9BQU8sSUFBSSxRQUFRLENBQUMsQ0FBQztBQUFBLFlBQ3ZEO0FBQUEsVUFDRixDQUFDO0FBQ0Q7QUFBQSxRQUNGO0FBR0EsWUFBSSxJQUFJLFdBQVcsWUFBWSxRQUFRLFdBQVcsZUFBZSxHQUFHO0FBQ2xFLGdCQUFNLEtBQUssUUFBUSxRQUFRLGlCQUFpQixFQUFFO0FBQzlDLGdCQUFNLFVBQVUsWUFBWTtBQUM1QixnQkFBTSxXQUFXLFFBQVEsT0FBTyxDQUFDLE1BQU0sRUFBRSxPQUFPLEVBQUU7QUFDbEQsdUJBQWEsUUFBUTtBQUNyQixjQUFJLFVBQVUsZ0JBQWdCLGtCQUFrQjtBQUNoRCxpQkFBTyxJQUFJLElBQUksS0FBSyxVQUFVLEVBQUUsU0FBUyxNQUFNLEdBQUcsQ0FBQyxDQUFDO0FBQUEsUUFDdEQ7QUFFQSxhQUFLO0FBQUEsTUFDUCxDQUFDO0FBQUEsSUFDSDtBQUFBLEVBQ0Y7QUFDRjs7O0FEOUhBLElBQU0sbUNBQW1DO0FBS3pDLElBQU8sc0JBQVEsYUFBYTtBQUFBLEVBQzFCLFNBQVMsQ0FBQyxNQUFNLEdBQUcsaUJBQWlCLENBQUM7QUFBQSxFQUNyQyxRQUFRO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixZQUFZO0FBQUEsSUFDWixJQUFJO0FBQUEsTUFDRixPQUFPLENBQUMsSUFBSTtBQUFBLElBQ2Q7QUFBQSxFQUNGO0FBQUEsRUFDQSxTQUFTO0FBQUEsSUFDUCxPQUFPO0FBQUEsTUFDTCxLQUFLQyxNQUFLLFFBQVEsa0NBQVcsT0FBTztBQUFBLE1BQ3BDLFdBQVdBLE1BQUssUUFBUSxrQ0FBVyxXQUFXO0FBQUEsSUFDaEQ7QUFBQSxFQUNGO0FBQ0YsQ0FBQzsiLAogICJuYW1lcyI6IFsicGF0aCIsICJfX2Rpcm5hbWUiLCAicGF0aCJdCn0K
