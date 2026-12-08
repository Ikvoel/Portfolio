import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./app/components/App";
import "./styles/index.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found");
}

// Render immediately so all eager images start fetching right away,
// while holding visual paint briefly until primary webfonts are ready (capped at 400ms).
if (typeof document !== "undefined" && "fonts" in document && document.fonts.status !== "loaded") {
  rootElement.style.opacity = "0";
  rootElement.style.transition = "opacity 120ms ease-out";
  Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, 400)),
  ]).then(() => {
    rootElement.style.opacity = "1";
  });
}

createRoot(rootElement).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
