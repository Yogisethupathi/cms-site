import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    allowedHosts: true,
    proxy: {
      "/api": { target: "http://localhost:5000", changeOrigin: true },
      "/uploads": { target: "http://localhost:5000", changeOrigin: true },
    },
    fs: {
      allow: [".."],
    },
  },
  resolve: {
    alias: [
      { find: "@", replacement: path.resolve(__dirname, "./src") },
      { find: "@shared", replacement: path.resolve(__dirname, "../shared") },
      { find: "react", replacement: path.resolve(__dirname, "./node_modules/react") },
      { find: "react-dom", replacement: path.resolve(__dirname, "./node_modules/react-dom") },
      { find: "lucide-react", replacement: path.resolve(__dirname, "./node_modules/lucide-react") },
      { find: /^goey-toast$/, replacement: path.resolve(__dirname, "./node_modules/goey-toast") },
      { find: /^goey-toast\/styles\.css$/, replacement: path.resolve(__dirname, "./node_modules/goey-toast/dist/index.css") },
    ],
    dedupe: ["react", "react-dom"],
  },
  optimizeDeps: {
    holdUntilCrawlEnd: true,
    include: [
      "react",
      "react-dom",
      "react/jsx-dev-runtime",
      "react-dom/client",
      "lucide-react",
      "goey-toast",
      "clsx",
      "tailwind-merge",
      "motion",
      "@phosphor-icons/react",
    ],
  },
});
