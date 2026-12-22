import { siteConfig } from "./site.config";

type Fonts = typeof siteConfig.fonts;

export function applyFonts(fonts: Fonts = siteConfig.fonts) { // <-- BERUBAH
  const root = document.documentElement;

  root.style.setProperty("--font-hero", `'${fonts.hero}'`);
  root.style.setProperty("--font-heading", `'${fonts.heading}'`);
  root.style.setProperty("--font-body", `'${fonts.body}'`);

  const families = [...new Set(Object.values(fonts))];
  const query = families
    .map((name) => `family=${name.replaceAll(" ", "+")}:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500`)
    .join("&");

  let link = document.getElementById("site-fonts") as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.id = "site-fonts";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }
  link.href = `https://fonts.googleapis.com/css2?${query}&display=swap`;
}