import { StrictMode, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
// import Editor dibuang // <-- BERUBAH
import { applyFonts } from "./applySiteConfig.ts";

// Panel admin hanya dimuat saat npm run dev, tidak ikut ke build publik
const Admin = import.meta.env.DEV ? lazy(() => import("./Admin.tsx")) : null;

const path = window.location.pathname;
const isAdmin = import.meta.env.DEV && path === "/admin";

applyFonts();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {isAdmin && Admin ? (
      <Suspense fallback={null}>
        <Admin />
      </Suspense>
    ) : (
      <App /> // <-- BERUBAH, route /editor dibuang
    )}
  </StrictMode>,
);