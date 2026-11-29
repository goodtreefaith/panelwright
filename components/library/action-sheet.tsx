"use client";

// Action Sheet — single file, no dependencies besides React 18+.
// Copy this file into your app as components/action-sheet.tsx and render <ActionSheet />.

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

const Ico = ({ d, s = 12, w = 2 }: { d: string; s?: number; w?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0, display: "block" }}>
    <path d={d} />
  </svg>
);
const CHECK = "M5 12.5l4.5 4.5L19 7.5";

type Opt = { key: string; label: string; path: string; danger?: boolean };
const OPTS: Opt[] = [
  { key: "share", label: "Share photo", path: "M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v6h14v-6" },
  { key: "copy", label: "Copy link", path: "M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" },
  { key: "fav", label: "Add to favorites", path: "M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" },
  { key: "delete", label: "Delete photo", path: "M4 7h16M9 7V4.5h6V7M6.5 7l.8 12.5h9.4L17.5 7", danger: true },
];

export default function ActionSheet({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [open, setOpen] = useState(true);
  const [last, setLast] = useState<string | null>(null);

  const choose = (label: string) => {
    setLast(label);
    setOpen(false);
  };

  return (
    <div
      style={{
        width: 330,
        height: 372,
        position: "relative",
        overflow: "hidden",
        background: t.panel,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        fontFamily: SANS,
        boxSizing: "border-box",
        color: t.ink,
      }}
    >
      <div style={{ padding: 16 }}>
        <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Gallery</div>
        <div
          style={{
            marginTop: 10,
            height: 118,
            borderRadius: 10,
            background: t.line,
            display: "grid",
            placeItems: "center",
            color: t.muted,
          }}
        >
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="M3 16l5-5 4 4 3-3 6 6" />
            <circle cx="15.5" cy="9.5" r="1.5" />
          </svg>
        </div>
        <div style={{ display: "flex", alignItems: "center", marginTop: 12 }}>
          <div style={{ fontSize: 11, color: t.ink2, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>3.2 MB · 4032×3024</div>
          <button
            onClick={() => setOpen(true)}
            aria-label="Open actions"
            style={{ marginLeft: "auto", width: 28, height: 28, borderRadius: 8, border: `1px solid ${t.line}`, background: t.bg, color: t.ink2, cursor: "pointer", display: "grid", placeItems: "center", padding: 0 }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
          </button>
        </div>
        {last && !open && <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, color: t.ok }}><Ico d={CHECK} /> {last}</div>}
      </div>

      <div
        onClick={() => setOpen(false)}
        style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,.42)", opacity: open ? 1 : 0, pointerEvents: open ? "auto" : "none", transition: "opacity 0.22s" }}
      />

      <div
        style={{
          position: "absolute",
          left: 8,
          right: 8,
          bottom: 8,
          transform: open ? "translateY(0)" : "translateY(110%)",
          transition: "transform 0.3s cubic-bezier(.2,.9,.25,1)",
          display: "grid",
          gap: 7,
        }}
      >
        <div style={{ background: t.bg, border: `1px solid ${t.line}`, borderRadius: 13, overflow: "hidden" }}>
          <div style={{ textAlign: "center", fontSize: 10.5, color: t.muted, padding: "8px 0 7px", borderBottom: `1px solid ${t.line}` }}>IMG_4821.jpg</div>
          {OPTS.map((o, i) => (
            <button
              key={o.key}
              onClick={() => choose(o.label)}
              aria-label={o.label}
              style={{
                all: "unset",
                boxSizing: "border-box",
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 11,
                padding: "11px 14px",
                borderTop: i ? `1px solid ${t.line}` : "none",
                cursor: "pointer",
                fontSize: 12.5,
                color: o.danger ? t.bad : t.ink,
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={o.danger ? t.bad : t.ink2} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d={o.path} />
              </svg>
              {o.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => setOpen(false)}
          aria-label="Cancel"
          style={{ border: `1px solid ${t.line}`, background: t.bg, color: t.accent, borderRadius: 13, height: 42, fontSize: 12.5, fontWeight: 600, fontFamily: "inherit", cursor: "pointer" }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
