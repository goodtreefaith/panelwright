"use client";

// What's New — single file, no dependencies besides React 18+.
// Copy this file into your app as components/whats-new.tsx and render <WhatsNew />.

import { useState } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f7f6f3", ink: "#141312", ink2: "#4a4741",
    muted: "#8a857c", line: "#e4e0d8", accent: "#4b5bd6", ok: "#1f8a5b",
    warn: "#b8791a", bad: "#c0453a",
  },
  dark: {
    bg: "#171716", panel: "#201f1e", ink: "#f4f2ed", ink2: "#c4c0b8",
    muted: "#8a857c", line: "#2e2c29", accent: "#8b95ff", ok: "#4ecf9a",
    warn: "#e0ac54", bad: "#f07d70",
  },
};

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = "ui-monospace, monospace";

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
        <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Nov 26</span>
        <button aria-label="Dismiss changelog" onClick={() => setOpen(false)} style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, cursor: "pointer", fontSize: 15, lineHeight: 1, padding: 0 }}>
          ×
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
