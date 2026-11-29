"use client";

// Changelog Generator — single file, no dependencies besides React 18+.
// Copy this file into your app as components/changelog-gen.tsx and render <ChangelogGen />.

import { useState } from "react";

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

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

type Kind = "Added" | "Fixed" | "Changed";
type Commit = { hash: string; msg: string; kind: Kind };

const COMMITS: Commit[] = [
  { hash: "a3f19c2", kind: "Added", msg: "Retry with exponential backoff for webhook delivery" },
  { hash: "9be07d4", kind: "Added", msg: "Bulk export endpoint for audit logs" },
  { hash: "c3d82a9", kind: "Fixed", msg: "Duplicate invoice emails on plan upgrade" },
  { hash: "7f10e6b", kind: "Fixed", msg: "Timezone drift in scheduled reports" },
  { hash: "e2a49d0", kind: "Changed", msg: "Default API page size from 20 to 50" },
  { hash: "18c5fb6", kind: "Changed", msg: "Rate limit headers now follow IETF draft" },
];

const ORDER: Kind[] = ["Added", "Fixed", "Changed"];

export default function ChangelogGen({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [copied, setCopied] = useState(false);
  const [off, setOff] = useState<Record<string, boolean>>({});

  const kColor = (k: Kind) => (k === "Added" ? t.ok : k === "Fixed" ? t.warn : t.accent);
  const list = COMMITS.filter((c) => !off[c.hash]);

  const markdown = [
    "## v2.14.0 — Nov 29, 2026",
    ...ORDER.flatMap((k) => {
      const items = list.filter((c) => c.kind === k);
      return items.length ? ["", `### ${k}`, ...items.map((c) => `- ${c.msg} (${c.hash})`)] : [];
    }),
  ].join("\n");

  const copy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(markdown).catch(() => undefined);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div
      style={{
        width: 380,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px 10px 16px", background: t.panel, borderBottom: `1px solid ${t.line}` }}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>Changelog</span>
        <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, border: `1px solid ${t.line}`, borderRadius: 4, padding: "1px 5px" }}>
          v2.13.2 → v2.14.0
        </span>
        <button
          aria-label="Copy changelog as markdown"
          onClick={copy}
          style={{
            marginLeft: "auto",
            border: `1px solid ${t.line}`,
            background: "transparent",
            color: copied ? t.ok : t.ink2,
            borderRadius: 5,
            fontFamily: MONO,
            fontSize: 9.5,
            padding: "3px 8px",
            cursor: "pointer",
          }}
        >
          {copied ? "copied" : "copy md"}
        </button>
      </div>

      <div style={{ padding: "6px 16px 14px" }}>
        {ORDER.map((k) => {
          const items = COMMITS.filter((c) => c.kind === k);
          return (
            <div key={k} style={{ marginTop: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 6, height: 6, borderRadius: 2, background: kColor(k) }} />
                <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: kColor(k) }}>{k}</span>
                <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted }}>{items.filter((c) => !off[c.hash]).length}</span>
              </div>
              {items.map((c) => {
                const skipped = off[c.hash];
                return (
                  <button
                    key={c.hash}
                    aria-label={`${skipped ? "Include" : "Exclude"} commit ${c.hash}`}
                    onClick={() => setOff((s) => ({ ...s, [c.hash]: !s[c.hash] }))}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "50px 1fr",
                      gap: 8,
                      width: "100%",
                      textAlign: "left",
                      border: "none",
                      background: "transparent",
                      color: "inherit",
                      font: "inherit",
                      padding: "5px 0",
                      cursor: "pointer",
                      opacity: skipped ? 0.4 : 1,
                      textDecoration: skipped ? "line-through" : "none",
                    }}
                  >
                    <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>{c.hash}</span>
                    <span style={{ fontSize: 11.5, color: t.ink2, lineHeight: 1.4 }}>{c.msg}</span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      <div style={{ padding: "8px 16px", borderTop: `1px solid ${t.line}`, background: t.panel, fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
        {list.length} of {COMMITS.length} commits included · tap a line to exclude
      </div>
    </div>
  );
}
