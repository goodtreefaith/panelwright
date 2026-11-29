import { writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

/**
 * Scaffold a new single-file component and print the registry entry to paste.
 *
 *   npm run new "Churn Risk" -- --category analytics --tags churn,risk
 */

const argv = process.argv.slice(2);
const title = argv.find((a) => !a.startsWith("--"));
if (!title) {
  console.error('usage: npm run new "Component Name" -- --category charts');
  process.exit(1);
}

const flag = (name, fallback = "") => {
  const i = argv.indexOf(`--${name}`);
  return i > -1 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : fallback;
};

const category = flag("category", "analytics");
const tags = flag("tags", "")
  .split(",")
  .map((t) => t.trim())
  .filter(Boolean);

const slug = title
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");

const path = join(process.cwd(), "components", "library", `${slug}.tsx`);
if (existsSync(path)) {
  console.error(`[new] ${slug}.tsx already exists`);
  process.exit(1);
}

const pascal = title.replace(/[^a-zA-Z0-9]+/g, " ").split(" ").filter(Boolean)
  .map((w) => w[0].toUpperCase() + w.slice(1)).join("");

const template = `"use client";

// ${title} — single file, no dependencies besides React 18+.
// Copy this file into your app as components/${slug}.tsx and render <${pascal} />.

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f2f5f6", ink: "#0d1417", ink2: "#39474d",
    muted: "#5f6d73", line: "#dbe2e5", accent: "#0a6c86", ok: "#1b7f4c",
    warn: "#9a6200", bad: "#b8322a",
  },
  dark: {
    bg: "#111517", panel: "#182023", ink: "#ecf1f3", ink2: "#b6c3c8",
    muted: "#869399", line: "#263136", accent: "#56c3dc", ok: "#4fcf95",
    warn: "#e3ae4c", bad: "#f07a6c",
  },
};

export default function ${pascal}({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  return (
    <div
      style={{
        width: 320,
        background: t.bg,
        border: \`1px solid \${t.line}\`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        fontSize: 13,
        boxSizing: "border-box",
      }}
    >
      <div style={{ fontWeight: 600 }}>${title}</div>
      <div style={{ color: t.muted, marginTop: 4 }}>Build me.</div>
    </div>
  );
}
`;

writeFileSync(path, template);

console.log(`created components/library/${slug}.tsx`);
console.log("\nAdd to lib/registry.ts:\n");
console.log(`  {
    slug: "${slug}",
    title: "${title}",
    category: "${category}",
    description: "",
    tags: [${tags.map((t) => `"${t}"`).join(", ")}],
  },`);
