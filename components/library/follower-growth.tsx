"use client";

// Follower Growth — single file, no dependencies besides React 18+.
// Copy this file into your app as components/follower-growth.tsx and render <FollowerGrowth />.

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

type Range = 7 | 30 | 90;

const SERIES: Record<Range, { total: number; delta: number; gained: number; lost: number; points: number[] }> = {
  7: { total: 11890, delta: 2.4, gained: 312, lost: 41, points: [11240, 11310, 11380, 11460, 11540, 11690, 11890] },
  30: { total: 12325, delta: 8.2, gained: 1107, lost: 169, points: [11380, 11420, 11460, 11510, 11540, 11590, 11640, 11710, 11760, 11820, 11870, 11940, 12010, 12080, 12160, 12240, 12325] },
  90: { total: 12325, delta: 21.6, gained: 2840, lost: 640, points: [10120, 10340, 10480, 10610, 10740, 10920, 11080, 11260, 11440, 11680, 11890, 12040, 12180, 12325] },
};

const PEOPLE = [
  { id: "ava", initials: "AD", handle: "@ava.design" },
  { id: "kai", initials: "KC", handle: "@kai_codes" },
];

function chart(values: number[], w: number, h: number) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const step = w / (values.length - 1 || 1);
  const pts = values.map((v, i) => {
    const x = i * step;
    const y = h - ((v - min) / span) * (h - 10) - 6;
    return [x, y] as const;
  });
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1] ?? [0, h];
  return { line, area: `${line} L${w} ${h} L0 ${h} Z`, last };
}

export default function FollowerGrowth({
  theme = "dark",
  accent = { h: 148, s: 0.77, v: 0.87 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [range, setRange] = useState<Range>(30);
  const [back, setBack] = useState<Record<string, boolean>>({});
  const data = SERIES[range];
  const path = chart(data.points, 320, 88);

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 14,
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
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(80% 40% at 70% 42%, ${A(66, accent.s * 100, 0.1)}, transparent 62%)` }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="9" cy="9" r="3" />
          <circle cx="16" cy="10" r="2.3" />
          <path d="M4 19c.8-2.4 2.6-3.6 5-3.6s4.2 1.2 5 3.6" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Followers</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
          {([7, 30, 90] as const).map((r) => (
            <button key={r} type="button" onClick={() => setRange(r)} aria-pressed={range === r} style={{ border: 0, borderRadius: 5, padding: "3px 7px", font: "inherit", fontSize: 9.5, cursor: "pointer", background: range === r ? t.raised : "transparent", color: range === r ? t.ink : t.muted, boxShadow: range === r ? `0 1px 0 ${t.lineStrong}` : "none" }}>
              {r}D
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
        <span style={{ fontSize: 30, fontWeight: 620, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{data.total.toLocaleString()}</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 3, color: t.ok, fontSize: 12, fontWeight: 680 }}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden><path d="M5 15 12 7l7 8" /><path d="M12 7v12" /></svg>
          +{data.delta.toFixed(1)}%
        </span>
      </div>
      <div style={{ position: "relative", fontSize: 11, color: t.muted, marginTop: 2 }}>last {range} days</div>

      <svg width="100%" height="96" viewBox="0 0 320 96" style={{ position: "relative", display: "block", marginTop: 6 }} role="img" aria-label={`Follower trend, ${range} days`}>
        <defs>
          <linearGradient id="fg-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={A(58, accent.s * 100, 0.45)} />
            <stop offset="100%" stopColor={A(58, accent.s * 100, 0)} />
          </linearGradient>
        </defs>
        <path d={path.area} fill="url(#fg-fill)" />
        <path d={path.line} fill="none" stroke={t.accent} strokeWidth="2" />
        <circle cx={path.last[0]} cy={path.last[1]} r="3.5" fill={t.bg} stroke={t.accent} strokeWidth="2" />
      </svg>
      <div aria-hidden style={{ height: 6, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 5px)`, opacity: 0.75 }} />

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 12 }}>
        {[
          { k: "GAINED", v: `+${data.gained.toLocaleString()}`, c: t.ok },
          { k: "LOST", v: `−${data.lost.toLocaleString()}`, c: t.bad },
        ].map((cell) => (
          <div key={cell.k} style={{ borderRadius: 10, border: `1px solid ${t.line}`, background: t.sunken, padding: "8px 10px" }}>
            <div style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.12em", color: t.muted }}>{cell.k}</div>
            <div style={{ marginTop: 3, fontSize: 18, fontWeight: 650, color: cell.c, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.03em" }}>{cell.v}</div>
          </div>
        ))}
      </div>

      <div style={{ position: "relative", marginTop: 12, fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>NEW FOLLOWERS</div>
      <div style={{ position: "relative", marginTop: 8, display: "flex", flexDirection: "column", gap: 8 }}>
        {PEOPLE.map((p) => {
          const on = !!back[p.id];
          return (
            <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 26, height: 26, borderRadius: "50%", background: t.accent, color: onAccent, display: "grid", placeItems: "center", fontSize: 8.5, fontWeight: 750 }}>{p.initials}</span>
              <div style={{ minWidth: 0, fontSize: 11.5 }}>
                <b style={{ fontWeight: 650 }}>{p.handle}</b> <span style={{ color: t.ink2 }}>followed you</span>
              </div>
              <button
                type="button"
                onClick={() => setBack((m) => ({ ...m, [p.id]: !m[p.id] }))}
                aria-pressed={on}
                style={{
                  marginLeft: "auto",
                  height: 26,
                  padding: "0 10px",
                  borderRadius: 999,
                  border: on ? `1px solid ${t.line}` : 0,
                  background: on ? t.raised : t.ok,
                  color: on ? t.ink : "#062216",
                  font: "inherit",
                  fontSize: 11,
                  fontWeight: 680,
                  cursor: "pointer",
                }}
              >
                {on ? "Following" : "+ Follow back"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
