import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import { forgetLegacyConnectionSettings } from "./features/settings";
import "./index.css";

// An older settings page kept a pasted access token in the browser: remove what it left behind
forgetLegacyConnectionSettings();

const rootElement = document.getElementById("root");

if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
