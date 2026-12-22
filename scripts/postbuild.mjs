import { copyFileSync, existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// GitHub Pages serves 404.html for unknown paths. Copying index.html there
// lets the client-side router handle deep links on static hosts.
const dist = join(process.cwd(), "dist");
const index = join(dist, "index.html");
if (!existsSync(index)) {
  console.error("dist/index.html was not found. Run vite build first.");
  process.exit(1);
}
copyFileSync(index, join(dist, "404.html"));
writeFileSync(join(dist, ".nojekyll"), "");
console.log("Copied dist/index.html to dist/404.html and added .nojekyll");
