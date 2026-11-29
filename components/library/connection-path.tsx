"use client";

// Connection Path — single file, no dependencies besides React 18+.
// Copy this file into your app as components/connection-path.tsx and render <ConnectionPath />.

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

type Node = { name: string; role: string; hue: number; degree: string };

const ME: Node = { name: "You", role: "Product Manager", hue: 226, degree: "" };
const THEM: Node = { name: "Dr. Amara Nwosu", role: "VP Research, Helix Labs", hue: 14, degree: "" };

const PATHS: { via: Node[]; strength: number }[] = [
  { via: [{ name: "Tariq Hassan", role: "Ex-colleague at Stripe", hue: 168, degree: "1st" }, { name: "Mei Lin", role: "Advisor, Helix Labs", hue: 36, degree: "2nd" }], strength: 82 },
  { via: [{ name: "Oscar Reyes", role: "Co-founder, Loop", hue: 268, degree: "1st" }], strength: 54 },
];

const initials = (n: string) => n.replace("Dr. ", "").split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

export default function ConnectionPath({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [pi, setPi] = useState(0);
  const [asked, setAsked] = useState(false);

  const path = PATHS[pi];
  const chain: Node[] = [ME, ...path.via, THEM];

  const avatar = (n: Node, size: number, ring: boolean) => (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 999,
        background: `hsl(${n.hue} 48% 52%)`,
        color: "#fff",
        display: "grid",
        placeItems: "center",
        fontSize: size > 34 ? 12 : 10,
        fontWeight: 700,
        boxShadow: ring ? `0 0 0 3px ${t.bg}, 0 0 0 4.5px ${t.accent}` : `0 0 0 3px ${t.bg}`,
        flexShrink: 0,
      }}
    >
      {n.name === "You" ? "ME" : initials(n.name)}
    </div>
  );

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
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12.5, fontWeight: 600 }}>How you&apos;re connected</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {chain.length - 1} degrees
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "flex-start", marginTop: 18, padding: "0 4px" }}>
        {chain.map((n, i) => (
          <div key={`${pi}-${n.name}`} style={{ display: "flex", alignItems: "flex-start", flex: i === chain.length - 1 ? "0 0 auto" : 1, minWidth: 0 }}>
            <div style={{ width: 54, textAlign: "center", flexShrink: 0 }}>
              <div style={{ display: "flex", justifyContent: "center" }}>{avatar(n, i === 0 || i === chain.length - 1 ? 38 : 32, i === chain.length - 1)}</div>
              <div style={{ fontSize: 10, fontWeight: 600, marginTop: 6, lineHeight: 1.25, wordBreak: "break-word" }}>{n.name.replace("Dr. ", "")}</div>
              {n.degree && <div style={{ fontSize: 8.5, fontFamily: MONO, color: t.accent, marginTop: 1 }}>{n.degree}</div>}
            </div>
            {i < chain.length - 1 && (
              <div style={{ flex: 1, minWidth: 8, marginTop: 18, height: 2, background: `repeating-linear-gradient(90deg, ${t.accent} 0 5px, transparent 5px 9px)`, opacity: 0.7 }} />
            )}
          </div>
        ))}
      </div>

      <div style={{ marginTop: 14, padding: "9px 10px", background: t.panel, border: `1px solid ${t.line}`, borderRadius: 9 }}>
        <div style={{ fontSize: 11, color: t.ink2, lineHeight: 1.5 }}>
          <b style={{ color: t.ink }}>{path.via[0].name}</b> · {path.via[0].role}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 7 }}>
          <span style={{ fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Strength</span>
          <div style={{ flex: 1, height: 4, borderRadius: 999, background: t.line, overflow: "hidden" }}>
            <div style={{ width: `${path.strength}%`, height: "100%", background: path.strength > 70 ? t.ok : t.warn, borderRadius: 999, transition: "width .3s ease" }} />
          </div>
          <span style={{ fontSize: 10, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: t.ink2 }}>{path.strength}</span>
        </div>
      </div>

      <div style={{ display: "flex", gap: 7, marginTop: 12 }}>
        {PATHS.map((_, i) => (
          <button
            key={i}
            aria-label={`Show path ${i + 1}`}
            onClick={() => {
              setPi(i);
              setAsked(false);
            }}
            style={{ border: `1px solid ${pi === i ? t.ink : t.line}`, background: pi === i ? t.ink : "transparent", color: pi === i ? t.bg : t.muted, borderRadius: 6, padding: "4px 9px", fontSize: 10, fontFamily: MONO, cursor: "pointer" }}
          >
            path {i + 1}
          </button>
        ))}
        <button
          onClick={() => setAsked((a) => !a)}
          aria-label={`Ask ${path.via[0].name} for an intro`}
          style={{ marginLeft: "auto", height: 28, padding: "0 12px", border: 0, borderRadius: 7, background: asked ? t.ok : t.ink, color: asked ? "#fff" : t.bg, fontSize: 11, fontWeight: 550, fontFamily: "inherit", cursor: "pointer" }}
        >
          {asked ? "✓ Intro requested" : "Ask for intro"}
        </button>
      </div>
    </div>
  );
}
