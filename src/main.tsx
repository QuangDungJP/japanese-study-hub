import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { initTheme } from "./lib/themeUtils";

initTheme();

// After a deploy an open tab may ask for a page chunk that no longer exists: reload once to get the new build.
window.addEventListener("vite:preloadError", (event) => {
  const last = Number(sessionStorage.getItem("chunk_reload_at") || 0);
  if (Date.now() - last < 60_000) return; // still failing after a reload: let ErrorBoundary show it
  sessionStorage.setItem("chunk_reload_at", String(Date.now()));
  event.preventDefault();
  window.location.reload();
});

createRoot(document.getElementById("root")!).render(<App />);
