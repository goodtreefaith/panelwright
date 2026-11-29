"use client";

// Venn Diagram — single file, no dependencies besides React 18+.
// Copy this file into your app as components/venn-diagram.tsx and render <VennDiagram />.

import { useId, useState } from "react";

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

type Key = "mwp" | "mw" | "mp" | "wp" | "m" | "w" | "p";
type Counts = Record<Key, number>;

const DATA: Record<"30d" | "90d", Counts> = {
  "30d": { m: 4200, w: 3100, p: 380, mw: 2600, mp: 610, wp: 540, mwp: 1480 },
  "90d": { m: 6400, w: 4800, p: 520, mw: 4100, mp: 920, wp: 810, mwp: 2200 },
};

const CAPTION: Record<Key, string> = {
  mwp: "All three · pinned",
  mw: "Mobile + Web",
  mp: "Mobile + Paid",
  wp: "Web + Paid",
  m: "Mobile only",
  w: "Web only",
  p: "Paid only",
};

const CHIPS: { key: Key; label: string }[] = [
  { key: "mwp", label: "M + W + P" },
  { key: "mw", label: "M + W" },
  { key: "mp", label: "M + P" },
  { key: "wp", label: "W + P" },
  { key: "m", label: "M" },
  { key: "w", label: "W" },
  { key: "p", label: "P" },
];

const R = 54;
const C = {
  m: { cx: 108, cy: 72 },
  w: { cx: 176, cy: 72 },
  p: { cx: 142, cy: 122 },
};

function fmt(n: number) {
  if (n >= 1000) {
    const v = n / 1000;
    const digits = v >= 10 ? 1 : 1;
    return `${v.toFixed(digits)}k`;
  }
  return n.toLocaleString();
}

function totals(c: Counts) {
  return {
    mobile: c.m + c.mw + c.mp + c.mwp,
    web: c.w + c.mw + c.wp + c.mwp,
    paid: c.p + c.mp + c.wp + c.mwp,
    unique: c.m + c.w + c.p + c.mw + c.mp + c.wp + c.mwp,
  };
}

export default function VennDiagram({
  theme = "dark",
  accent = { h: 190, s: 0.78, v: 0.88 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const uid = useId().replace(/:/g, "");
  const [range, setRange] = useState<"30d" | "90d">("30d");
  const [region, setRegion] = useState<Key>("mwp");
  const counts = DATA[range];
  const sum = totals(counts);
  const people = counts[region];
  const share = Math.round((people / (sum.unique || 1)) * 1000) / 10;
  const labelAt: Record<Key, { x: number; y: number }> = {
    m: { x: 78, y: 68 },
    w: { x: 206, y: 68 },
    p: { x: 142, y: 158 },
    mw: { x: 142, y: 52 },
    mp: { x: 112, y: 104 },
    wp: { x: 172, y: 104 },
    mwp: { x: 142, y: 92 },
  };

  const fill = (key: Key) => region === key;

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(90% 50% at 50% 100%, ${t.accent}20, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="9" cy="12" r="5" />
          <circle cx="15" cy="12" r="5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Active users by surface</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
          {(["30d", "90d"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setRange(k)}
              aria-pressed={range === k}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: range === k ? t.raised : "transparent",
                color: range === k ? t.ink : t.muted,
                boxShadow: range === k ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{people.toLocaleString()}</span>
        <span style={{ fontSize: 12.5, color: t.ink2 }}>people · {share}%</span>
      </div>
      <div style={{ position: "relative", marginTop: 2, fontSize: 12, color: t.ink2 }}>{CAPTION[region]}</div>

      <svg width="100%" viewBox="0 0 280 196" style={{ display: "block", marginTop: 4 }} role="img" aria-label="Three circle Venn of mobile, web, and paid users">
        <defs>
          <clipPath id={`${uid}-m`}><circle cx={C.m.cx} cy={C.m.cy} r={R} /></clipPath>
          <clipPath id={`${uid}-w`}><circle cx={C.w.cx} cy={C.w.cy} r={R} /></clipPath>
          <clipPath id={`${uid}-p`}><circle cx={C.p.cx} cy={C.p.cy} r={R} /></clipPath>
          <mask id={`${uid}-only-m`} maskUnits="userSpaceOnUse">
            <rect width="280" height="196" fill="black" />
            <circle cx={C.m.cx} cy={C.m.cy} r={R} fill="white" />
            <circle cx={C.w.cx} cy={C.w.cy} r={R} fill="black" />
            <circle cx={C.p.cx} cy={C.p.cy} r={R} fill="black" />
          </mask>
          <mask id={`${uid}-only-w`} maskUnits="userSpaceOnUse">
            <rect width="280" height="196" fill="black" />
            <circle cx={C.w.cx} cy={C.w.cy} r={R} fill="white" />
            <circle cx={C.m.cx} cy={C.m.cy} r={R} fill="black" />
            <circle cx={C.p.cx} cy={C.p.cy} r={R} fill="black" />
          </mask>
          <mask id={`${uid}-only-p`} maskUnits="userSpaceOnUse">
            <rect width="280" height="196" fill="black" />
            <circle cx={C.p.cx} cy={C.p.cy} r={R} fill="white" />
            <circle cx={C.m.cx} cy={C.m.cy} r={R} fill="black" />
            <circle cx={C.w.cx} cy={C.w.cy} r={R} fill="black" />
          </mask>
          <mask id={`${uid}-m-not-w`} maskUnits="userSpaceOnUse">
            <rect width="280" height="196" fill="black" />
            <circle cx={C.m.cx} cy={C.m.cy} r={R} fill="white" />
            <circle cx={C.w.cx} cy={C.w.cy} r={R} fill="black" />
          </mask>
          <mask id={`${uid}-w-not-m`} maskUnits="userSpaceOnUse">
            <rect width="280" height="196" fill="black" />
            <circle cx={C.w.cx} cy={C.w.cy} r={R} fill="white" />
            <circle cx={C.m.cx} cy={C.m.cy} r={R} fill="black" />
          </mask>
          <mask id={`${uid}-m-not-p`} maskUnits="userSpaceOnUse">
            <rect width="280" height="196" fill="black" />
            <circle cx={C.m.cx} cy={C.m.cy} r={R} fill="white" />
            <circle cx={C.p.cx} cy={C.p.cy} r={R} fill="black" />
          </mask>
        </defs>

        {fill("m") && <rect width="280" height="196" fill={t.accent} mask={`url(#${uid}-only-m)`} style={{ filter: `drop-shadow(0 0 8px ${t.accent})` }} />}
        {fill("w") && <rect width="280" height="196" fill={t.accent} mask={`url(#${uid}-only-w)`} style={{ filter: `drop-shadow(0 0 8px ${t.accent})` }} />}
        {fill("p") && <rect width="280" height="196" fill={t.accent} mask={`url(#${uid}-only-p)`} style={{ filter: `drop-shadow(0 0 8px ${t.accent})` }} />}
        {fill("mw") && (
          <g clipPath={`url(#${uid}-w)`}>
            <rect width="280" height="196" fill={t.accent} mask={`url(#${uid}-m-not-p)`} style={{ filter: `drop-shadow(0 0 8px ${t.accent})` }} />
          </g>
        )}
        {fill("mp") && (
          <g clipPath={`url(#${uid}-p)`}>
            <rect width="280" height="196" fill={t.accent} mask={`url(#${uid}-m-not-w)`} style={{ filter: `drop-shadow(0 0 8px ${t.accent})` }} />
          </g>
        )}
        {fill("wp") && (
          <g clipPath={`url(#${uid}-p)`}>
            <rect width="280" height="196" fill={t.accent} mask={`url(#${uid}-w-not-m)`} style={{ filter: `drop-shadow(0 0 8px ${t.accent})` }} />
          </g>
        )}
        {fill("mwp") && (
          <g clipPath={`url(#${uid}-w)`}>
            <g clipPath={`url(#${uid}-p)`}>
              <circle cx={C.m.cx} cy={C.m.cy} r={R} fill={t.accent} style={{ filter: `drop-shadow(0 0 10px ${t.accent})` }} />
            </g>
          </g>
        )}

        {(["m", "w", "p"] as const).map((k) => (
          <circle key={k} cx={C[k].cx} cy={C[k].cy} r={R} fill="none" stroke={t.accent} strokeWidth="1.4" opacity="0.55" />
        ))}

        <text x={C.m.cx} y={22} textAnchor="middle" fontSize="11" fontFamily={SANS} fill={t.accent} fontWeight="600">Mobile {fmt(sum.mobile)}</text>
        <text x={C.w.cx} y={22} textAnchor="middle" fontSize="11" fontFamily={SANS} fill={t.accent} fontWeight="600">Web {fmt(sum.web)}</text>
        <text x={C.p.cx} y={190} textAnchor="middle" fontSize="11" fontFamily={SANS} fill={t.accent} fontWeight="600">Paid {fmt(sum.paid)}</text>

        {(Object.keys(labelAt) as Key[]).map((key) => (
          <text
            key={key}
            x={labelAt[key].x}
            y={labelAt[key].y}
            textAnchor="middle"
            fontSize={key === "mwp" ? 13 : 11}
            fontWeight={key === region ? 700 : 500}
            fontFamily={MONO}
            fill={key === region ? "#ffffff" : t.ink2}
            style={{ cursor: "pointer" }}
            onClick={() => setRegion(key)}
          >
            {fmt(counts[key])}
          </text>
        ))}
      </svg>

      <div style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
        {CHIPS.map((chip) => {
          const on = region === chip.key;
          return (
            <button
              key={chip.key}
              type="button"
              onClick={() => setRegion(chip.key)}
              aria-pressed={on}
              style={{
                border: `1px solid ${on ? t.accent : t.line}`,
                background: on ? t.accentSoft : "transparent",
                color: on ? t.ink : t.muted,
                borderRadius: 8,
                padding: "4px 8px",
                fontFamily: MONO,
                fontSize: 10,
                cursor: "pointer",
                boxShadow: on ? t.accentGlow : "none",
              }}
            >
              {chip.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
