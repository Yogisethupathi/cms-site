import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import fs from "fs";

function copySubpathIndexPlugin(subpathDir) {
  return {
    name: "copy-subpath-index",
    closeBundle() {
      const distRoot = path.resolve(__dirname, "dist");
      const subRoot = path.join(distRoot, subpathDir);
      const srcIndex = path.join(subRoot, "index.html");
      const destIndex = path.join(distRoot, "index.html");
      if (fs.existsSync(srcIndex)) {
        fs.copyFileSync(srcIndex, destIndex);
      }
      const srcAudio = path.join(subRoot, "audio");
      const destAudio = path.join(distRoot, "audio");
      if (fs.existsSync(srcAudio)) {
        fs.cpSync(srcAudio, destAudio, { recursive: true });
      }
      const srcSw = path.join(subRoot, "sw.js");
      if (fs.existsSync(srcSw)) {
        fs.copyFileSync(srcSw, path.join(distRoot, "sw.js"));
      }
    },
  };
}

export default defineConfig(({ command }) => {
  const useSubpath = Boolean(process.env.VERCEL || process.env.VERCEL_ENV || command === "build");
  const base = process.env.VITE_BASE_PATH || (useSubpath ? "/admin/" : "/");

  return {
    base,
    plugins: [react(), ...(useSubpath ? [copySubpathIndexPlugin("admin")] : [])],
    build: useSubpath ? { outDir: "dist/admin", emptyOutDir: true } : undefined,
    server: {
      host: true,
      port: 5174,
      strictPort: true,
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
      dedupe: ["react", "react-dom", "lucide-react"],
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
      ],
    },
  };
});
