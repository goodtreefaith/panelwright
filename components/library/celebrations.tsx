"use client";

// Celebrations — single file, no dependencies besides React 18+.
// Copy this file into your app as components/celebrations.tsx and render <Celebrations />.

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

// 24x24 stroke icons, drawn with currentColor.
const ICONS = {
  party: "M4 20l4-11 7 7-11 4zM8 9l7 7M14 4v2M19 9h2M17 6l2-2M16 11l2-1",
  trophy: "M8 4h8v5a4 4 0 01-8 0V4zM8 6H5v1a3 3 0 003 3M16 6h3v1a3 3 0 01-3 3M12 13v4M8 20h8M10 17h4",
  cake: "M4 20h16M5 20v-7h14v7M5 16c2 1.5 4.5 1.5 7 0s5-1.5 7 0M8 13v-3M12 13v-3M16 13v-3M8 7v.01M12 7v.01M16 7v.01",
};

type Moment = { icon: keyof typeof ICONS; title: string; body: string; stat: string };
const MOMENTS: Moment[] = [
  { icon: "party", title: "10,000 customers!", body: "You crossed a big milestone today. Every one of them started with a first sign-up.", stat: "10,000" },
  { icon: "trophy", title: "Best quarter ever", body: "Q4 revenue beat the plan by 18%. The whole team made this happen.", stat: "+18%" },
  { icon: "cake", title: "Happy 3rd birthday, Acme", body: "Three years of shipping, learning and laughing together.", stat: "3 yrs" },
];

const CONFETTI: { l: number; d: number; h: number; s: number; r: number }[] = Array.from({ length: 22 }).map((_, i) => ({
  l: 4 + ((i * 47) % 86),
  d: (i % 7) * 0.12,
  h: i % 6,
  s: 5 + (i % 4) * 2,
  r: (i * 37) % 180,
}));

export default function Celebrations({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [i, setI] = useState(0);
  const [burst, setBurst] = useState(0);
  const m = MOMENTS[i];

  const next = () => {
    setI((x) => (x + 1) % MOMENTS.length);
    setBurst((b) => b + 1);
  };

  return (
    <div
      style={{
        width: 330,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: "22px 16px 16px",
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        position: "relative",
        overflow: "hidden",
        textAlign: "center",
      }}
    >
      <div key={burst} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {CONFETTI.map((c, idx) => (
          <span
            key={idx}
            style={{
              position: "absolute",
              left: `${c.l}%`,
              top: -10,
              width: c.s,
              height: c.s * (idx % 2 ? 1 : 1.8),
              borderRadius: idx % 3 === 0 ? 999 : 1.5,
              background: [t.accent, t.ok, t.warn, "#c2611f", "#c24d6e", "#7c8f2a"][c.h],
              transform: `rotate(${c.r}deg)`,
              animation: `cefall 2.4s ${c.d}s cubic-bezier(.3,.5,.5,1) both`,
            }}
          />
        ))}
      </div>

      <div style={{ position: "relative" }}>
        <div style={{ fontSize: 11, color: t.muted }}>Milestone unlocked</div>
        <div key={`e${i}-${burst}`} style={{ width: 64, height: 64, margin: "14px auto 0", borderRadius: 16, display: "grid", placeItems: "center", color: t.accent, background: `${t.accent}14`, border: `1px solid ${t.accent}33`, animation: "cebounce 0.7s cubic-bezier(.2,1.5,.4,1)" }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={ICONS[m.icon]} />
          </svg>
        </div>
        <div style={{ fontSize: 17, fontWeight: 650, letterSpacing: "-0.025em", marginTop: 12 }}>{m.title}</div>
        <div style={{ fontSize: 11.5, color: t.ink2, marginTop: 5, lineHeight: 1.55, padding: "0 10px" }}>{m.body}</div>

        <div style={{ display: "inline-block", marginTop: 13, fontSize: 18, fontWeight: 700, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: t.accent, background: `${t.accent}12`, border: `1px solid ${t.accent}38`, borderRadius: 9, padding: "4px 14px", letterSpacing: "-0.03em" }}>
          {m.stat}
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 15, justifyContent: "center" }}>
          <button
            onClick={() => setBurst((b) => b + 1)}
            aria-label="Celebrate again"
            style={{ height: 32, padding: "0 15px", borderRadius: 8, border: 0, background: t.ink, color: t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer" }}
          >
            Celebrate
          </button>
          <button
            onClick={next}
            aria-label="Next milestone"
            style={{ height: 32, padding: "0 13px", borderRadius: 8, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, fontSize: 11.5, fontFamily: "inherit", cursor: "pointer" }}
          >
            Next milestone
          </button>
        </div>
      </div>
      <style>{`@keyframes cefall{0%{transform:translateY(0) rotate(0);opacity:1}100%{transform:translateY(260px) rotate(520deg);opacity:0}}@keyframes cebounce{0%{transform:scale(.3) rotate(-14deg);opacity:0}100%{transform:none;opacity:1}}`}</style>
    </div>
  );
}
