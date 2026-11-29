"use client";

// What's New — single file, no dependencies besides React 18+.
// Copy this file into your app as components/whats-new.tsx and render <WhatsNew />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

type Tag = "new" | "improved" | "fixed";
type Item = { tag: Tag; title: string; body: string };

const ITEMS: Item[] = [
  { tag: "new", title: "Saved views", body: "Pin any filter combo to the sidebar and share it with your team." },
  { tag: "improved", title: "Faster search", body: "Results land in under 80 ms across 100k+ records." },
  { tag: "fixed", title: "CSV export dates", body: "Timestamps now respect your workspace timezone." },
];

export default function WhatsNew({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [open, setOpen] = useState(true);

  const tagColor = (tag: Tag) => (tag === "new" ? t.accent : tag === "improved" ? t.ok : t.warn);

  if (!open) {
    return (
      <div style={{ width: 340, padding: 22, border: `1px dashed ${t.line}`, borderRadius: 14, textAlign: "center", color: t.muted, fontSize: 11.5, fontFamily: MONO, boxSizing: "border-box" }}>
        changelog dismissed ·{" "}
        <button onClick={() => setOpen(true)} style={{ border: 0, background: "transparent", color: t.accent, cursor: "pointer", font: "inherit" }}>
          show again
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        animation: "wnin .3s ease",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span
          style={{
            fontSize: 10.5,
            fontFamily: MONO,
            fontVariantNumeric: "tabular-nums",
            fontWeight: 600,
            color: t.bg,
            background: t.ink,
            borderRadius: 5,
            padding: "2px 7px",
          }}
        >
          v2.8.0
        </span>
        <span style={{ fontSize: 11, color: t.muted }}>Nov 26</span>
        <button aria-label="Dismiss changelog" onClick={() => setOpen(false)} style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 0, display: "grid", placeItems: "center" }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div style={{ fontSize: 16.5, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 10, lineHeight: 1.2 }}>Views, speed, and tidier exports</div>

      <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
        {ITEMS.map((it) => (
          <div key={it.title} style={{ display: "flex", gap: 9 }}>
            <span
              style={{
                alignSelf: "flex-start",
                width: 52,
                textAlign: "center",
                flexShrink: 0,
                marginTop: 1,
                fontSize: 8.5,
                fontFamily: MONO,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: tagColor(it.tag),
                border: `1px solid ${tagColor(it.tag)}44`,
                background: `${tagColor(it.tag)}10`,
                borderRadius: 4,
                padding: "2px 0",
              }}
            >
              {it.tag}
            </span>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 590 }}>{it.title}</div>
              <div style={{ fontSize: 10.5, color: t.muted, marginTop: 1, lineHeight: 1.45 }}>{it.body}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 15, paddingTop: 12, borderTop: `1px solid ${t.line}` }}>
        <button style={{ border: 0, background: t.ink, color: t.bg, borderRadius: 7, padding: "7px 13px", fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer" }}>
          See full changelog
        </button>
        <button onClick={() => setOpen(false)} style={{ border: 0, background: "transparent", color: t.muted, fontSize: 11, fontFamily: "inherit", cursor: "pointer" }}>
          Dismiss
        </button>
      </div>

      <style>{`@keyframes wnin{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
