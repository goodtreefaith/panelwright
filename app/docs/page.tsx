import Link from "next/link";
import { REGISTRY } from "@/lib/registry";

export const metadata = {
  title: "Docs — Supply Open",
  description: "How to use, extend, and contribute to Supply Open.",
};

export default function DocsPage() {
  return (
    <div className="wrap detail" style={{ maxWidth: 820 }}>
      <div className="crumbs">
        <Link href="/">Components</Link>
        <span>/</span>
        <span style={{ color: "var(--ink)" }}>Docs</span>
      </div>

      <h1 className="detail-title">Docs</h1>
      <p className="detail-desc" style={{ marginBottom: 30 }}>
        Supply Open is a gallery of {REGISTRY.length} self-contained React
        components. No runtime package, no build step, no account. You copy a file
        and own it.
      </p>
      <Section id="using" title="Using a component">
        <ol>
          <li>Find a component in the <Link href="/">gallery</Link> and open it.</li>
          <li>Hit <b>Copy .tsx</b> on the detail page.</li>
          <li>Save it as <code>components/your-name.tsx</code> in your app.</li>
          <li>Import and render it.</li>
        </ol>
        <pre className="doc-code">{`import TokenUsage from "@/components/token-usage";

export default function Page() {
  return <TokenUsage theme="dark" />;
}`}</pre>
        <p>
          Every component accepts an optional <code>theme</code> prop of{" "}
          <code>&quot;light&quot;</code> or <code>&quot;dark&quot;</code>. They render
          inline styles only, so nothing leaks into your global CSS and no Tailwind
          setup is required.
        </p>
      </Section>

      <Section id="requirements" title="Requirements">
        <ul>
          <li>React 18 or newer (React 19 works).</li>
          <li>TypeScript optional — each file ships typed props.</li>
          <li>
            Interactive components carry a <code>&quot;use client&quot;</code>{" "}
            directive so they work in the Next.js App Router as-is.
          </li>
        </ul>
      </Section>

      <Section id="anatomy" title="Anatomy of a component">
        <p>
          Each file follows the same shape: a local <code>THEME</code> object holding
          light and dark tokens, a default-exported function component, and a single
          <code> theme</code> prop. No imports from a shared package, so there is
          nothing to break when you edit one component.
        </p>
        <pre className="doc-code">{`const THEME = {
  light: { bg: "#ffffff", ink: "#0d1417", line: "#dbe2e5", accent: "#0a6c86" },
  dark:  { bg: "#111517", ink: "#ecf1f3", line: "#263136", accent: "#56c3dc" },
};

export default function MyWidget({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  return <div style={{ background: t.bg, color: t.ink }}>…</div>;
}`}</pre>
        <p>
          That is the whole contract. To retheme a component, change the hex values in
          the <code>THEME</code> object at the top of the file.
        </p>
      </Section>

      <Section id="contributing" title="Contributing">
        <p>
          This repo is the source of truth for the gallery. Components live in{" "}
          <code>components/library/</code>, one file per component, and are listed in{" "}
          <code>lib/registry.ts</code>. A codegen step indexes both on every dev and
          build, so you never hand-maintain imports.
        </p>
        <pre className="doc-code">{`npm install
npm run dev            # http://localhost:3000

# scaffold a new component + print its registry entry
npm run new "Churn Risk" -- --category analytics --tags churn,risk

npm run sources        # rebuild the index (runs automatically)`}</pre>
        <p>Guidelines for a new component:</p>
        <ul>
          <li>One file, under <code>components/library/</code>, no external deps.</li>
          <li>Light and dark palettes both defined and tested.</li>
          <li>Data is inline and realistic — a demo that looks like a real product.</li>
          <li>Accessible: real buttons, <code>aria-label</code>s, keyboard-friendly.</li>
          <li>Fixed width around 300–380px so it sits cleanly on a card.</li>
          <li>
            Passes the design checklist in{" "}
            <a href="https://github.com/goodtreefaith/supply-open/blob/main/DESIGN.md">DESIGN.md</a>:
            no cream backgrounds, pill buttons, purple gradients, emoji icons or
            side-stripe accents.
          </li>
        </ul>
      </Section>

      <Section id="license" title="License">
        <p>
          MIT. Use these in commercial products, paid templates, client work, or your
          own component library. Attribution appreciated, never required.
        </p>
      </Section>
    </div>
  );
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} style={{ marginBottom: 38 }}>
      <h2
        style={{
          fontSize: 20,
          letterSpacing: "-0.02em",
          fontWeight: 600,
          margin: "0 0 12px",
          paddingBottom: 10,
          borderBottom: "1px solid var(--line)",
        }}
      >
        {title}
      </h2>
      <div className="doc-body">{children}</div>
    </section>
  );
}
