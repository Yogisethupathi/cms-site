import React from "react";
import ReactDOM from "react-dom/client";
import SuperAdminApp from "./App.jsx";
import "./index.css";
import "@shared/scrollcraft/scrollcraft.css";
import { registerServiceWorker } from "@shared/utils/registerServiceWorker.js";

// Register isolated PWA service worker for offline resilience
registerServiceWorker("/sw.js");

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <SuperAdminApp />
  </React.StrictMode>
);
