import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, MemoryRouter } from "react-router-dom";
import App from "./App.jsx";
import { LangProvider } from "./i18n.jsx";
import { IS_PREVIEW } from "./store.js";
import "./index.css";

// The claude.ai preview can't change the address bar, so it keeps routes in memory.
const Router = IS_PREVIEW ? MemoryRouter : BrowserRouter;

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <LangProvider>
      <Router>
        <App />
      </Router>
    </LangProvider>
  </React.StrictMode>
);

// Offline support: only on the real, built site
if (!IS_PREVIEW && import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
}
