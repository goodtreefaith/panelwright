"use client";

// Join Community — single file, no dependencies besides React 18+.
// Copy this file into your app as components/join-community.tsx and render <JoinCommunity />.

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

const FACES: { l: string; hue: number }[] = [
  { l: "A", hue: 328 },
  { l: "R", hue: 212 },
  { l: "M", hue: 150 },
  { l: "T", hue: 36 },
  { l: "S", hue: 268 },
];

export default function JoinCommunity({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [joined, setJoined] = useState(false);
  const members = 12480 + (joined ? 1 : 0);

  return (
    <div
      style={{
        width: 320,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        overflow: "hidden",
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ position: "relative", height: 64, background: `linear-gradient(115deg, hsl(172 56% 42%), hsl(214 62% 52%))` }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,.28) 1px, transparent 0)", backgroundSize: "11px 11px", opacity: 0.5 }} />
        <span style={{ position: "absolute", left: 12, top: 10, fontSize: 9, fontFamily: MONO, letterSpacing: "0.1em", textTransform: "uppercase", color: "#fff", background: "rgba(0,0,0,.28)", borderRadius: 4, padding: "2px 6px" }}>
          You&apos;re invited
        </span>
      </div>

      <div style={{ padding: "0 16px 16px", marginTop: -22 }}>
        <div style={{ width: 46, height: 46, borderRadius: 12, background: t.bg, border: `3px solid ${t.bg}`, boxShadow: `0 0 0 1px ${t.line}`, display: "grid", placeItems: "center", boxSizing: "border-box" }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 9, background: "hsl(214 62% 52%)", color: "#fff", display: "grid", placeItems: "center", fontSize: 15, fontWeight: 700 }}>
            ✦
          </div>
        </div>

        <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 8 }}>Indie Makers Club</div>
        <div style={{ fontSize: 10, color: t.muted, fontFamily: MONO, marginTop: 1 }}>public · est. 2021</div>
        <div style={{ fontSize: 11, color: t.ink2, marginTop: 7, lineHeight: 1.5 }}>
          A friendly corner for solo founders to share launches, swap feedback, and keep each other shipping.
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 9, marginTop: 12 }}>
          <div style={{ display: "flex" }}>
            {FACES.map((f, i) => (
              <span key={f.l} style={{ width: 22, height: 22, borderRadius: 999, background: `hsl(${f.hue} 48% 52%)`, color: "#fff", display: "grid", placeItems: "center", fontSize: 9, fontWeight: 700, border: `2px solid ${t.bg}`, marginLeft: i ? -7 : 0, boxSizing: "content-box" }}>
                {f.l}
              </span>
            ))}
          </div>
          <div style={{ fontSize: 10.5, color: t.ink2, lineHeight: 1.35 }}>
            <b style={{ fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: t.ink }}>{members.toLocaleString()}</b> members
            <div style={{ fontSize: 9.5, color: t.ok, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>● 342 online now</div>
          </div>
        </div>

        <button
          onClick={() => setJoined((j) => !j)}
          aria-pressed={joined}
          aria-label={joined ? "Leave community" : "Join community"}
          style={{
            marginTop: 14,
            width: "100%",
            height: 34,
            borderRadius: 8,
            border: `1px solid ${joined ? t.line : t.ink}`,
            background: joined ? "transparent" : t.ink,
            color: joined ? t.ink2 : t.bg,
            fontSize: 11.5,
            fontWeight: 550,
            fontFamily: "inherit",
            cursor: "pointer",
            transition: "all .16s ease",
          }}
        >
          {joined ? "Joined ✓" : "Join community"}
        </button>
      </div>
    </div>
  );
}
