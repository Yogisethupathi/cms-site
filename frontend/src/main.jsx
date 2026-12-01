import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { registerServiceWorker } from "@shared/utils/registerServiceWorker.js";

// Register isolated PWA service worker for offline resilience
registerServiceWorker("/sw.js");

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
