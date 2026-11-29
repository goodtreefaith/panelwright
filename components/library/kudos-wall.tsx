"use client";

// Kudos Wall — single file, no dependencies besides React 18+.
// Copy this file into your app as components/kudos-wall.tsx and render <KudosWall />.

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

type Kudo = { id: number; from: string; to: string; hue: number; tag: string; text: string; claps: number; clapped: boolean; tilt: number };

const INITIAL: Kudo[] = [
  { id: 1, from: "Ken Okafor", to: "Mara", hue: 152, tag: "Craft", text: "Stayed up to fix the checkout bug before launch. You’re a legend.", claps: 14, clapped: false, tilt: -1.2 },
  { id: 2, from: "Ada Lim", to: "Priya", hue: 38, tag: "Teamwork", text: "Thanks for walking me through the analytics setup — saved me a day.", claps: 9, clapped: true, tilt: 0.8 },
  { id: 3, from: "Mara Reyes", to: "Leo", hue: 226, tag: "Ownership", text: "Took over the migration without being asked. Smooth as butter.", claps: 21, clapped: false, tilt: -0.5 },
];

const HAND = "M8 13V5a1.5 1.5 0 013 0v6M11 11V4a1.5 1.5 0 013 0v7M14 11V5.5a1.5 1.5 0 013 0V14a6 6 0 01-6 6h-1a6 6 0 01-5-2.7L3 13.5a1.5 1.5 0 012.4-1.8L8 14";
const Hand = ({ size = 12 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={HAND} />
  </svg>
);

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
        <span style={{ marginLeft: "auto", fontSize: 10.5, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums", display: "flex", alignItems: "center", gap: 4 }}>
          <Hand size={12} />
          {total} claps this week
        </span>
      </div>

      <div style={{ display: "grid", gap: 10, marginTop: 13 }}>
        {kudos.map((k) => {
          const c = `hsl(${k.hue} 52% 52%)`;
          const tagInk = `hsl(${k.hue} 60% ${theme === "dark" ? 66 : 34}%)`;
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
                  <b style={{ color: t.ink, fontWeight: 600 }}>{k.from.split(" ")[0]}</b> to <b style={{ color: t.ink, fontWeight: 600 }}>{k.to}</b>
                </span>
                <span style={{ marginLeft: "auto", fontSize: 9, fontFamily: MONO, letterSpacing: "0.1em", textTransform: "uppercase", color: tagInk, border: `1px solid hsl(${k.hue} 52% 52% / 0.35)`, background: `hsl(${k.hue} 52% 52% / 0.1)`, borderRadius: 4, padding: "1px 5px" }}>{k.tag}</span>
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
                  borderRadius: 6,
                  padding: "2px 8px",
                  fontSize: 10.5,
                  fontFamily: MONO,
                  fontVariantNumeric: "tabular-nums",
                  cursor: "pointer",
                }}
              >
                <Hand size={12} />
                {k.claps}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
