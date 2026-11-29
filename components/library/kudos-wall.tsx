"use client";

// Kudos Wall — single file, no dependencies besides React 18+.
// Copy this file into your app as components/kudos-wall.tsx and render <KudosWall />.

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

type Kudo = { id: number; from: string; to: string; hue: number; tag: string; text: string; claps: number; clapped: boolean; tilt: number };

const INITIAL: Kudo[] = [
  { id: 1, from: "Ken Okafor", to: "Mara", hue: 152, tag: "Craft", text: "Stayed up to fix the checkout bug before launch. You’re a legend.", claps: 14, clapped: false, tilt: -1.2 },
  { id: 2, from: "Ada Lim", to: "Priya", hue: 38, tag: "Teamwork", text: "Thanks for walking me through the analytics setup — saved me a day.", claps: 9, clapped: true, tilt: 0.8 },
  { id: 3, from: "Mara Reyes", to: "Leo", hue: 226, tag: "Ownership", text: "Took over the migration without being asked. Smooth as butter.", claps: 21, clapped: false, tilt: -0.5 },
];

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

export default function KudosWall({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [kudos, setKudos] = useState<Kudo[]>(INITIAL);

  const clap = (id: number) =>
    setKudos((p) => p.map((k) => (k.id === id ? { ...k, clapped: !k.clapped, claps: k.claps + (k.clapped ? -1 : 1) } : k)));

  const total = kudos.reduce((s, k) => s + k.claps, 0);

  return (
    <div
      style={{
        width: 348,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Kudos wall</div>
        <span style={{ marginLeft: "auto", fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>👏 {total} this week</span>
      </div>

      <div style={{ display: "grid", gap: 10, marginTop: 13 }}>
        {kudos.map((k) => {
          const c = `hsl(${k.hue} 52% 52%)`;
          return (
            <div
              key={k.id}
              style={{
                background: t.panel,
                border: `1px solid ${t.line}`,
                borderRadius: 11,
                padding: "10px 11px",
                transform: `rotate(${k.tilt}deg)`,
                position: "relative",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 22, height: 22, borderRadius: 999, background: c, color: "#fff", display: "grid", placeItems: "center", fontSize: 8, fontWeight: 700 }}>{initials(k.from)}</span>
                <span style={{ fontSize: 10.5, color: t.ink2 }}>
                  <b style={{ color: t.ink, fontWeight: 600 }}>{k.from.split(" ")[0]}</b> → <b style={{ color: t.ink, fontWeight: 600 }}>{k.to}</b>
                </span>
                <span style={{ marginLeft: "auto", fontSize: 9, fontFamily: MONO, letterSpacing: "0.1em", textTransform: "uppercase", color: c, border: `1px solid ${c}55`, background: `${c}14`, borderRadius: 4, padding: "1px 5px" }}>{k.tag}</span>
              </div>
              <div style={{ fontSize: 11.5, color: t.ink, marginTop: 7, lineHeight: 1.5 }}>“{k.text}”</div>
              <button
                onClick={() => clap(k.id)}
                aria-label={`Clap for ${k.to}`}
                aria-pressed={k.clapped}
                style={{
                  marginTop: 7,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  border: `1px solid ${k.clapped ? t.warn : t.line}`,
                  background: k.clapped ? `${t.warn}18` : t.bg,
                  color: k.clapped ? t.warn : t.muted,
                  borderRadius: 999,
                  padding: "2px 8px",
                  fontSize: 10.5,
                  fontFamily: MONO,
                  fontVariantNumeric: "tabular-nums",
                  cursor: "pointer",
                }}
              >
                👏 {k.claps}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
