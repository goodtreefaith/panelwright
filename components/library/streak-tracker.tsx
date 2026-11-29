"use client";

// Streak Tracker — single file, no dependencies besides React 18+.
// Copy this file into your app as components/streak-tracker.tsx and render <StreakTracker />.

import { useState } from "react";

type Accent = { h: number; s: number; v: number };

function kit(theme: "light" | "dark", a: Accent) {
  const A = (l: number, s = a.s * 100) => `hsl(${a.h} ${s}% ${l}%)`;
  const dark = theme === "dark";
  return {
    dark,
    bg: dark ? "#181818" : "#ffffff",
    raised: dark ? "#202020" : "#f6f6f5",
    sunken: dark ? "#141414" : "#fafafa",
    ink: dark ? "#f5f5f4" : "#101010",
    ink2: dark ? "#a3a3a1" : "#4a4a48",
    muted: dark ? "#6f6f6d" : "#8a8a86",
    line: dark ? "rgba(255,255,255,0.075)" : "rgba(0,0,0,0.085)",
    lineStrong: dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.16)",
    accent: A(dark ? 66 : 46),
    accentSoft: A(dark ? 22 : 92),
    accentGlow: `0 0 20px ${A(62)}55`,
    ok: dark ? "#3ddc97" : "#12855a",
    warn: dark ? "#f0b354" : "#a86a10",
    bad: dark ? "#f2705f" : "#bf4132",
  };
}

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

// 0 empty, 1-4 heat, 5 today, 6 frozen
const GRID = [
  1, 0, 2, 0, 0, 1, 0,
  3, 0, 1, 4, 0, 1, 2,
  0, 2, 0, 0, 3, 0, 1,
  1, 0, 4, 1, 0, 2, 0,
  0, 1, 0, 2, 0, 3, 1,
  0, 0, 1, 0, 2, 0, 5,
];

export default function StreakTracker({
  theme = "dark",
  accent = { h: 18, s: 0.86, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const on = t.dark ? "#1a0c06" : "#fff";
  const [cells, setCells] = useState(GRID);
  const [days, setDays] = useState(9);
  const [best, setBest] = useState(9);
  const [freezes, setFreezes] = useState(2);
  const checked = cells[cells.length - 1] === 4;
  const frozen = cells[cells.length - 1] === 6;

  const checkIn = () => {
    if (checked) return;
    const next = days + 1;
    setDays(next);
    setBest((b) => Math.max(b, next));
    setCells((rows) => rows.map((c, i) => (i === rows.length - 1 ? 4 : c)));
  };

  const freeze = () => {
    if (freezes <= 0 || checked || frozen) return;
    setFreezes((n) => n - 1);
    setCells((rows) => rows.map((c, i) => (i === rows.length - 1 ? 6 : c)));
  };

  const tone = (v: number) => {
    if (v <= 0) return t.dark ? "#2a2a2a" : "#ececeb";
    if (v === 1) return t.accentSoft;
    if (v === 2) return t.accent;
    return t.accent;
  };

  const opacity = (v: number) => (v <= 1 ? 1 : v === 2 ? 0.55 : v === 3 ? 0.78 : 1);

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(80% 40% at 30% 0%, ${t.accent}16, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <Flame color={t.accent} size={14} />
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Streak</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>BEST {best}</span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 10, marginTop: 12 }}>
        <span style={{ filter: `drop-shadow(0 0 8px ${t.accent}88)` }}>
          <Flame color={t.accent} size={28} />
        </span>
        <div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
            <span style={{ fontFamily: MONO, fontSize: 32, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{days}</span>
            <span style={{ fontSize: 16, color: t.ink2 }}>days</span>
          </div>
          <div style={{ marginTop: 3, fontSize: 11.5, color: t.muted }}>{checked ? "Checked in today" : "Check in to keep it going"}</div>
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 14, display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6 }}>
        {cells.map((v, i) => {
          const today = i === cells.length - 1 && (v === 5 || v === 6);
          const hot = v === 4;
          return (
            <div
              key={i}
              style={{
                aspectRatio: "1",
                borderRadius: 4,
                background: v === 5 ? "transparent" : v === 6 ? t.raised : tone(v),
                opacity: v === 5 || v === 6 ? 1 : opacity(v),
                border: today || v === 5 ? `1.5px solid ${t.accent}` : "1px solid transparent",
                boxShadow: hot ? t.accentGlow : "none",
                display: "grid",
                placeItems: "center",
              }}
            >
              {(v === 5 || today) && <span style={{ width: 4, height: 4, borderRadius: "50%", background: t.accent }} />}
              {v === 6 && <span style={{ width: 5, height: 5, borderRadius: "50%", background: t.ink2 }} />}
            </div>
          );
        })}
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 4, marginTop: 10, color: t.muted, fontSize: 10 }}>
        Less
        {[0, 1, 2, 3, 4].map((v) => (
          <span key={v} style={{ width: 10, height: 10, borderRadius: 2, background: tone(v), opacity: opacity(v) }} />
        ))}
        More
      </div>

      <div style={{ position: "relative", display: "flex", gap: 8, marginTop: 12 }}>
        <button
          onClick={checkIn}
          disabled={checked}
          style={{
            flex: 1.4,
            border: 0,
            borderRadius: 8,
            background: checked ? t.raised : t.accent,
            color: checked ? t.ink2 : on,
            font: "inherit",
            fontSize: 12.5,
            fontWeight: 700,
            padding: "10px 8px",
            cursor: checked ? "default" : "pointer",
            boxShadow: checked ? "none" : t.accentGlow,
            display: "inline-flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 6,
          }}
        >
          <Flame color={checked ? t.ink2 : on} size={12} />
          {checked ? "Checked in" : "Check in today"}
        </button>
        <button
          onClick={freeze}
          disabled={freezes <= 0 || checked}
          style={{
            flex: 0.9,
            borderRadius: 8,
            border: `1px solid ${t.line}`,
            background: "transparent",
            color: frozen ? t.accent : t.ink,
            font: "inherit",
            fontSize: 12,
            fontWeight: 650,
            padding: "10px 8px",
            cursor: freezes > 0 && !checked ? "pointer" : "default",
          }}
        >
          {frozen ? "Frozen" : `Freeze · ${freezes}`}
        </button>
      </div>
    </div>
  );
}

function Flame({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden>
      <path d="M12 2s5 5 5 10a5 5 0 0 1-10 0c0-2 1.6-3.2 1.6-5.2C10.5 8 12 10 12 10s1.4-3 0-8z" />
    </svg>
  );
}
