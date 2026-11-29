"use client";

// Reaction Bar — single file, no dependencies besides React 18+.
// Copy this file into your app as components/reaction-bar.tsx and render <ReactionBar />.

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

type Reaction = { emoji: string; count: number; mine: boolean };
const PICKER: string[] = ["🎉", "🚀", "👀", "💡", "🙌", "😂"];

export default function ReactionBar({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [rx, setRx] = useState<Reaction[]>([
    { emoji: "👍", count: 24, mine: true },
    { emoji: "❤️", count: 11, mine: false },
    { emoji: "🔥", count: 7, mine: false },
  ]);
  const [open, setOpen] = useState(false);
  const [pop, setPop] = useState<string | null>(null);

  const toggle = (emoji: string) => {
    setRx((p) => p.map((r) => (r.emoji === emoji ? { ...r, mine: !r.mine, count: r.count + (r.mine ? -1 : 1) } : r)).filter((r) => r.count > 0));
    setPop(emoji);
    setTimeout(() => setPop(null), 260);
  };

  const add = (emoji: string) => {
    setOpen(false);
    setRx((p) => (p.some((r) => r.emoji === emoji) ? p.map((r) => (r.emoji === emoji && !r.mine ? { ...r, mine: true, count: r.count + 1 } : r)) : [...p, { emoji, count: 1, mine: true }]));
    setPop(emoji);
    setTimeout(() => setPop(null), 260);
  };

  const total = rx.reduce((s, r) => s + r.count, 0);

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
      }}
    >
      <div style={{ display: "flex", gap: 9, alignItems: "flex-start" }}>
        <span style={{ width: 28, height: 28, borderRadius: 999, background: "hsl(226 52% 52%)", color: "#fff", display: "grid", placeItems: "center", fontSize: 10, fontWeight: 700, flexShrink: 0 }}>MR</span>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600 }}>
            Mara Reyes <span style={{ fontWeight: 400, color: t.muted, fontSize: 10.5 }}>· 2h</span>
          </div>
          <div style={{ fontSize: 11.5, color: t.ink2, marginTop: 3, lineHeight: 1.5 }}>Brand refresh is live on production. Huge thanks to everyone who stayed late on Friday.</div>
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 13, position: "relative", alignItems: "center" }}>
        {rx.map((r) => (
          <button
            key={r.emoji}
            onClick={() => toggle(r.emoji)}
            aria-label={`${r.emoji} reaction, ${r.count}`}
            aria-pressed={r.mine}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              height: 26,
              padding: "0 9px",
              borderRadius: 999,
              border: `1px solid ${r.mine ? t.accent : t.line}`,
              background: r.mine ? `${t.accent}14` : t.panel,
              color: r.mine ? t.accent : t.ink2,
              cursor: "pointer",
              fontSize: 12,
              fontFamily: "inherit",
              transform: pop === r.emoji ? "scale(1.14)" : "none",
              transition: "transform 0.16s cubic-bezier(.3,1.6,.5,1), background 0.15s",
            }}
          >
            <span>{r.emoji}</span>
            <span style={{ fontSize: 11, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{r.count}</span>
          </button>
        ))}
        <button
          onClick={() => setOpen((o) => !o)}
          aria-label="Add reaction"
          aria-expanded={open}
          style={{ width: 26, height: 26, borderRadius: 999, border: `1px dashed ${t.muted}`, background: "transparent", color: t.muted, cursor: "pointer", fontSize: 14, lineHeight: 1, padding: 0 }}
        >
          {open ? "×" : "+"}
        </button>

        {open && (
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 34,
              zIndex: 5,
              display: "flex",
              gap: 2,
              background: t.bg,
              border: `1px solid ${t.line}`,
              borderRadius: 12,
              padding: 4,
              boxShadow: "0 12px 28px -14px rgba(0,0,0,.45)",
              animation: "rbin 0.18s ease",
            }}
          >
            {PICKER.map((e) => (
              <button key={e} onClick={() => add(e)} aria-label={`React with ${e}`} style={{ width: 30, height: 30, borderRadius: 8, border: 0, background: "transparent", cursor: "pointer", fontSize: 16 }}>
                {e}
              </button>
            ))}
          </div>
        )}
      </div>

      <div style={{ marginTop: open ? 44 : 12, fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums", transition: "margin 0.15s" }}>
        {total} reactions · you and {Math.max(0, total - 1)} others
      </div>
      <style>{`@keyframes rbin{from{opacity:0;transform:translateY(-4px) scale(.97)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
