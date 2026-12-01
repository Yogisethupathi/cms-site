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
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@shared": path.resolve(__dirname, "../shared"),
      react: path.resolve(__dirname, "./node_modules/react"),
      "react-dom": path.resolve(__dirname, "./node_modules/react-dom"),
      "lucide-react": path.resolve(__dirname, "./node_modules/lucide-react"),
    },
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
