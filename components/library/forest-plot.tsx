"use client";

// Forest Plot — single file, no dependencies besides React 18+.
// Copy this file into your app as components/forest-plot.tsx and render <ForestPlot />.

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

const Z: Record<number, number> = { 80: 1.2816, 90: 1.64485, 95: 1.96, 99: 2.5758 };
const LEVELS = [80, 90, 95, 99] as const;

type Exp = { name: string; effect: number; se: number; n: number };

const EXPS: Exp[] = [
  { name: "Annual plan default", effect: 8.4, se: 1.55, n: 24000 },
  { name: "One-page checkout", effect: 4.6, se: 1.85, n: 12000 },
  { name: "Shorter signup form", effect: 2.15, se: 1.12, n: 8200 },
  { name: "Social proof badge", effect: 0.7, se: 1.15, n: 5400 },
  { name: "Exit-intent modal", effect: -0.9, se: 1.45, n: 4600 },
  { name: "Dark mode default", effect: -0.35, se: 0.95, n: 9100 },
  { name: "Price anchor", effect: -3.8, se: 1.15, n: 6800 },
];

const SORTS = [
  { id: "effect", label: "By effect" },
  { id: "name", label: "By name" },
  { id: "sample", label: "By sample" },
] as const;

const X0 = -10;
const X1 = 15;

export default function ForestPlot({
  theme = "dark",
  accent = { h: 16, s: 0.72, v: 0.96 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [level, setLevel] = useState<(typeof LEVELS)[number]>(95);
  const [sort, setSort] = useState<(typeof SORTS)[number]["id"]>("effect");
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);

  const z = Z[level] ?? 1.96;
  const rows = EXPS.map((e) => {
    const lo = e.effect - z * e.se;
    const hi = e.effect + z * e.se;
    const verdict = lo > 0 ? "win" : hi < 0 ? "loss" : "unclear";
    return { ...e, lo, hi, verdict };
  }).sort((a, b) => {
    if (sort === "name") return a.name.localeCompare(b.name);
    if (sort === "sample") return b.n - a.n;
    return b.effect - a.effect;
  });

  const wins = rows.filter((r) => r.verdict === "win").length;
  const losses = rows.filter((r) => r.verdict === "loss").length;
  const unclear = rows.length - wins - losses;
  const maxN = Math.max(...EXPS.map((e) => e.n), 1);
  const plotW = 168;
  const xOf = (v: number) => ((v - X0) / (X1 - X0 || 1)) * plotW;
  const zero = xOf(0);
  const ticks = [-10, -5, 0, 5, 10, 15];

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
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <path d="M9 3h6M10 3v6l-5 9a3 3 0 0 0 2.6 4.5h9.8A3 3 0 0 0 20 18l-5-9V3" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Experiment results</span>
        <div style={{ marginLeft: "auto", position: "relative" }}>
          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            style={{
              border: `1px solid ${t.line}`,
              background: t.dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
              color: t.ink,
              borderRadius: 8,
              padding: "3px 8px",
              font: "inherit",
              fontSize: 10.5,
              cursor: "pointer",
            }}
          >
            {SORTS.find((s) => s.id === sort)?.label} ▾
          </button>
          {open && (
            <div style={{ position: "absolute", right: 0, top: 24, zIndex: 2, background: t.raised, border: `1px solid ${t.line}`, borderRadius: 8, padding: 4, minWidth: 110 }}>
              {SORTS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setSort(s.id);
                    setOpen(false);
                  }}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    border: 0,
                    background: s.id === sort ? t.sunken : "transparent",
                    color: t.ink,
                    borderRadius: 5,
                    padding: "5px 8px",
                    font: "inherit",
                    fontSize: 11,
                    cursor: "pointer",
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ marginTop: 10, fontSize: 13, color: t.ink2 }}>
        <b style={{ color: t.ok, fontSize: 22, fontWeight: 650 }}>{wins}</b> wins ·{" "}
        <b style={{ color: t.accent, fontWeight: 650 }}>{losses} loss</b> · {unclear} unclear
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 10 }}>
        <span style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.1em", color: t.muted }}>CONFIDENCE</span>
        <div style={{ display: "flex", gap: 2, padding: 2, borderRadius: 8, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)" }}>
          {LEVELS.map((lv) => (
            <button
              key={lv}
              onClick={() => setLevel(lv)}
              aria-pressed={level === lv}
              style={{
                border: 0,
                borderRadius: 6,
                padding: "3px 7px",
                font: "inherit",
                fontSize: 10,
                cursor: "pointer",
                background: level === lv ? t.raised : "transparent",
                color: level === lv ? t.ink : t.muted,
                boxShadow: level === lv ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {lv}%
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 8 }} onMouseLeave={() => setHover(null)}>
        {rows.map((r) => {
          const color = r.verdict === "win" ? t.ok : r.verdict === "loss" ? t.accent : t.ink2;
          const size = 3.2 + (r.n / maxN) * 4.2;
          const on = hover === r.name;
          return (
            <div key={r.name} onMouseEnter={() => setHover(r.name)} style={{ display: "grid", gridTemplateColumns: "118px 1fr", alignItems: "center", height: 28, opacity: hover && !on ? 0.45 : 1 }}>
              <span style={{ fontSize: 10.5, color: t.ink2, lineHeight: 1.15, paddingRight: 6 }}>{r.name}</span>
              <svg width={plotW} height={24} style={{ overflow: "visible" }}>
                <line x1={zero} x2={zero} y1={0} y2={24} stroke={t.lineStrong} />
                <line x1={xOf(r.lo)} x2={xOf(r.hi)} y1={12} y2={12} stroke={color} strokeWidth="1.4" />
                <line x1={xOf(r.lo)} x2={xOf(r.lo)} y1={8} y2={16} stroke={color} strokeWidth="1.2" />
                <line x1={xOf(r.hi)} x2={xOf(r.hi)} y1={8} y2={16} stroke={color} strokeWidth="1.2" />
                <rect
                  x={xOf(r.effect) - size / 2}
                  y={12 - size / 2}
                  width={size}
                  height={size}
                  transform={`rotate(45 ${xOf(r.effect)} 12)`}
                  fill={color}
                  style={{ filter: r.verdict === "loss" ? `drop-shadow(0 0 5px ${t.accent})` : "none" }}
                />
              </svg>
            </div>
          );
        })}
        <div style={{ display: "grid", gridTemplateColumns: "118px 1fr" }}>
          <span />
          <svg width={plotW} height={16}>
            {ticks.map((tick) => (
              <text key={tick} x={xOf(tick)} y={12} textAnchor="middle" fontSize="8" fontFamily={MONO} fill={t.muted}>
                {tick > 0 ? `+${tick}` : tick}%
              </text>
            ))}
          </svg>
        </div>
      </div>

      <div style={{ marginTop: 6, fontSize: 10.5, color: t.muted, lineHeight: 1.4 }}>
        {hover
          ? (() => {
              const r = rows.find((row) => row.name === hover);
              if (!r) return null;
              return `${r.name}: ${r.effect > 0 ? "+" : ""}${r.effect.toFixed(1)}% · ${level}% CI ${r.lo.toFixed(1)} to ${r.hi.toFixed(1)} · n ${r.n.toLocaleString()} · ${r.verdict}`;
            })()
          : `Diamonds show the effect and grow with sample size; whiskers show the ${level}% interval.`}
      </div>
    </div>
  );
}
