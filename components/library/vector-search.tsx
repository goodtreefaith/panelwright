"use client";

// Vector Search — single file, no dependencies besides React 18+.
// Copy this file into your app as components/vector-search.tsx and render <VectorSearch />.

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

type Hit = { id: string; title: string; snippet: string; score: number; tags: string[] };

const HITS: Hit[] = [
  { id: "doc_412", title: "Rotating API credentials safely", snippet: "Issue the new key, deploy it alongside the old one, then revoke after traffic drains.", score: 0.923, tags: ["security", "runbook"] },
  { id: "doc_077", title: "Incident 2026-03: leaked token", snippet: "A token committed to a public repo was detected by the scanner within 4 minutes.", score: 0.871, tags: ["postmortem", "sev-2"] },
  { id: "doc_238", title: "Secrets management policy", snippet: "All secrets live in the vault; rotation every 90 days is enforced by CI.", score: 0.846, tags: ["policy"] },
  { id: "doc_590", title: "OAuth refresh token lifetimes", snippet: "Refresh tokens expire after 30 days of inactivity and are single use.", score: 0.774, tags: ["auth", "reference"] },
  { id: "doc_163", title: "Onboarding: your first deploy", snippet: "Walks through environments, preview URLs and the deploy pipeline.", score: 0.612, tags: ["onboarding"] },
];

export default function VectorSearch({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [q, setQ] = useState("how do we rotate leaked api keys");
  const [sel, setSel] = useState<string | null>("doc_412");

  const scoreColor = (s: number) => (s >= 0.85 ? t.accent : s >= 0.75 ? t.ink2 : t.muted);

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
      <div style={{ padding: 12, background: t.panel, borderBottom: `1px solid ${t.line}` }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            background: t.bg,
            border: `1px solid ${t.line}`,
            borderRadius: 8,
            padding: "7px 10px",
          }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.muted} strokeWidth="2.2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            aria-label="Search query"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent", color: t.ink, fontSize: 12, fontFamily: SANS }}
          />
          <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted }}>k=5</span>
        </div>
        <div style={{ marginTop: 8, display: "flex", gap: 10, fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          <span>index docs-v3</span>
          <span>1536 dim</span>
          <span style={{ marginLeft: "auto" }}>cosine · 18 ms</span>
        </div>
      </div>

      {HITS.map((h, i) => {
        const open = sel === h.id;
        return (
          <button
            key={h.id}
            aria-label={`Select result ${h.title}`}
            onClick={() => setSel(open ? null : h.id)}
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              border: "none",
              borderTop: i === 0 ? "none" : `1px solid ${t.line}`,
              background: open ? `${t.accent}0d` : "transparent",
              color: "inherit",
              font: "inherit",
              padding: "10px 16px",
              cursor: "pointer",
            }}
          >
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted, width: 12 }}>{i + 1}</span>
              <span style={{ fontSize: 12, fontWeight: 600, flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {h.title}
              </span>
              <span style={{ fontFamily: MONO, fontSize: 11, color: scoreColor(h.score), fontVariantNumeric: "tabular-nums" }}>
                {h.score.toFixed(3)}
              </span>
            </div>
            <div style={{ height: 3, borderRadius: 999, background: t.panel, margin: "7px 0 0 20px", overflow: "hidden" }}>
              <div style={{ width: `${h.score * 100}%`, height: "100%", background: scoreColor(h.score), borderRadius: 999 }} />
            </div>
            {open && (
              <div style={{ margin: "8px 0 0 20px", fontSize: 11, lineHeight: 1.5, color: t.ink2 }}>{h.snippet}</div>
            )}
            <div style={{ display: "flex", gap: 5, margin: "8px 0 0 20px" }}>
              <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted }}>{h.id}</span>
              {h.tags.map((tag) => (
                <span
                  key={tag}
                  style={{ fontFamily: MONO, fontSize: 9.5, color: t.ink2, border: `1px solid ${t.line}`, borderRadius: 999, padding: "0 6px", background: t.panel }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </button>
        );
      })}
    </div>
  );
}
