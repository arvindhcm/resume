import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// GitHub Pages only returns 200 for files that exist, so each client-side
// route gets its own copy of index.html. Paths are read from the <Route>
// tags in App.jsx so new pages are picked up without editing this script.
// 404.html stays as the fallback for unknown URLs.

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = join(projectRoot, "dist");
const indexPage = join(distDir, "index.html");

const appSource = readFileSync(join(projectRoot, "src/App.jsx"), "utf8");
const routePaths = [...appSource.matchAll(/<Route[^>]*?\spath="([^"]+)"/gs)]
  .map((match) => match[1].replace(/^\/+|\/+$/g, ""))
  .filter((routePath) => routePath && !/[*:]/.test(routePath));

if (routePaths.length === 0) {
  throw new Error("No routes found in src/App.jsx — check the <Route> regex.");
}

for (const routePath of routePaths) {
  const routeDir = join(distDir, routePath);
  mkdirSync(routeDir, { recursive: true });
  copyFileSync(indexPage, join(routeDir, "index.html"));
}
copyFileSync(indexPage, join(distDir, "404.html"));

console.log(`Route pages: ${routePaths.map((p) => `/${p}/`).join(", ")} + 404.html`);
