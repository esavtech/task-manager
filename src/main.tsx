import React from "react";
import ReactDOM from "react-dom/client";
import { SplashScreen } from "@capacitor/splash-screen";
import App from "./App";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { isNative } from "./lib/capacitor";
import { TasksProvider } from "./state/TasksContext";
import { ToastProvider } from "./state/ToastContext";
import "./index.css";

const root = document.getElementById("root");
if (!root) throw new Error("Root element #root not found");

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <ErrorBoundary>
      <ToastProvider>
        <TasksProvider>
          <App />
        </TasksProvider>
      </ToastProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);

if (isNative()) {
  window.requestAnimationFrame(() => {
    void SplashScreen.hide({ fadeOutDuration: 250 }).catch(() => undefined);
  });
}
