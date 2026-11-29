import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

/**
 * Post-build step for the static (GitHub Pages) export.
 *
 * Copies every component .tsx into `out/sources/` so the copy button and the
 * download link resolve as plain static files. Runs after `next build` with
 * STATIC_EXPORT=1.
 *
 *   out/sources/<slug>.tsx
 *
 * This mirrors what `next start` does through public/ and keeps both build
 * targets identical from the browser's point of view.
 */

const root = process.cwd();
const outDir = join(root, "out");
const libDir = join(root, "components", "library");

if (!existsSync(outDir)) {
  console.error("[static-sources] no out/ directory — run the static build first");
  process.exit(1);
}

const target = join(outDir, "sources");
mkdirSync(target, { recursive: true });

const files = readdirSync(libDir).filter((f) => f.endsWith(".tsx") && !f.startsWith("_"));
for (const file of files) {
  writeFileSync(join(target, file), readFileSync(join(libDir, file)));
}

console.log(`[static-sources] wrote ${files.length} .tsx files to ${relative(root, target)}/`);
