import React from "react";
import ReactDOM from "react-dom/client";
import SuperAdminApp from "./App.jsx";
import "./index.css";
import "@shared/scrollcraft/scrollcraft.css";
import { registerServiceWorker } from "@shared/utils/registerServiceWorker.js";

// Register isolated PWA service worker for offline resilience
const swBase = import.meta.env.BASE_URL || "/";
registerServiceWorker(`${swBase}sw.js`, swBase);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <SuperAdminApp />
  </React.StrictMode>
);
