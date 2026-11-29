"use client";

// Bump Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/bump-chart.tsx and render <BumpChart />.

import { useEffect, useState } from "react";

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

const QUARTERS = ["Q1 '25", "Q2", "Q3", "Q4", "Q1 '26", "Q2"];
const NAMES = ["Lumen", "Orbit", "Vanta", "Pique", "Nimbus", "Kite"] as const;
type Name = (typeof NAMES)[number];

const RANKS: Record<Name, number[]> = {
  Lumen: [4, 3, 3, 2, 1, 1],
  Orbit: [2, 2, 1, 1, 2, 2],
  Vanta: [6, 5, 4, 4, 4, 3],
  Pique: [1, 1, 2, 3, 3, 4],
  Nimbus: [3, 4, 5, 5, 5, 5],
  Kite: [5, 6, 6, 6, 6, 6],
};

function smooth(pts: { x: number; y: number }[]) {
  const first = pts[0];
  if (!first) return "";
  let d = `M ${first.x} ${first.y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)] ?? first;
    const p1 = pts[i] ?? first;
    const p2 = pts[i + 1] ?? p1;
    const p3 = pts[Math.min(pts.length - 1, i + 2)] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export default function BumpChart({
  theme = "dark",
  accent = { h: 38, s: 0.81, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [focus, setFocus] = useState<Name>("Lumen");
  const [progress, setProgress] = useState(1);
  const [replaying, setReplaying] = useState(false);

  useEffect(() => {
    if (!replaying) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 1300);
      setProgress(p);
      if (p < 1) raf = requestAnimationFrame(tick);
      else setReplaying(false);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [replaying]);

  const plotW = 214;
  const plotH = 148;
  const rowH = plotH / 6;
  const xAt = (i: number) => (i / (QUARTERS.length - 1 || 1)) * plotW;
  const yAt = (rank: number) => (rank - 0.5) * rowH;

  const last = QUARTERS.length - 1;
  const from = RANKS[focus][0] ?? 1;
  const to = RANKS[focus][last] ?? 1;
  const climbed = from - to;

  let climb: { name: Name; from: number; to: number; delta: number } = { name: "Vanta", from: 4, to: 3, delta: 1 };
  let drop: { name: Name; from: number; to: number; delta: number } = { name: "Pique", from: 3, to: 4, delta: -1 };
  for (const name of NAMES) {
    const a = RANKS[name][last - 1] ?? 1;
    const b = RANKS[name][last] ?? 1;
    const delta = a - b;
    if (delta > climb.delta) climb = { name, from: a, to: b, delta };
    if (delta < drop.delta) drop = { name, from: a, to: b, delta };
  }

  const cycle = (dir: number) => {
    const i = NAMES.indexOf(focus);
    setFocus(NAMES[(i + dir + NAMES.length) % NAMES.length] ?? "Lumen");
  };

  return (
    <div
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") cycle(1);
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") cycle(-1);
      }}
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
        outline: "none",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M4 17l5-6 4 3 7-8" />
          <path d="M14 6h6v6" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>App store ranking</span>
        <button
          onClick={() => {
            setProgress(0);
            setReplaying(true);
          }}
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 4,
            border: `1px solid ${t.line}`,
            background: t.dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
            color: t.ink2,
            borderRadius: 20,
            padding: "3px 9px",
            font: "inherit",
            fontSize: 10.5,
            cursor: "pointer",
          }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v6h6" />
          </svg>
          Replay
        </button>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em" }}>#{to}</span>
        <span style={{ fontSize: 12.5, color: t.ink2 }}>
          {focus}{" "}
          <b style={{ color: climbed >= 0 ? t.ok : t.bad, fontWeight: 650 }}>{climbed >= 0 ? `up ${climbed}` : `down ${-climbed}`}</b>
          {" "}since Q1 &apos;25
        </span>
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "16px 1fr 52px", marginTop: 8, height: plotH + 18 }}>
        <div style={{ position: "relative" }}>
          {NAMES.map((_, i) => (
            <span key={i} style={{ position: "absolute", top: yAt(i + 1) - 5, fontFamily: MONO, fontSize: 8, color: t.muted }}>
              {i + 1}
            </span>
          ))}
        </div>
        <svg width="100%" height={plotH} viewBox={`0 0 ${plotW} ${plotH}`} role="img" aria-label="App ranking over six quarters" onMouseLeave={() => setFocus("Lumen")}>
          {NAMES.map((_, i) => (
            <line key={i} x1={0} x2={plotW} y1={yAt(i + 1)} y2={yAt(i + 1)} stroke={t.line} strokeDasharray="2 3" />
          ))}
          {NAMES.map((name) => {
            const pts = RANKS[name].map((rank, i) => ({ x: xAt(i), y: yAt(rank) }));
            const on = name === focus;
            return (
              <g key={name} onMouseEnter={() => setFocus(name)} style={{ cursor: "default" }}>
                <path
                  d={smooth(pts)}
                  fill="none"
                  stroke={on ? t.accent : t.ink2}
                  strokeWidth={on ? 2.4 : 1.3}
                  opacity={on ? 1 : 0.45}
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - progress}
                  style={{ filter: on ? `drop-shadow(0 0 4px ${t.accent}88)` : "none" }}
                />
                {pts.map((p, i) => {
                  const show = progress >= i / (pts.length - 1 || 1);
                  if (!show) return null;
                  return on ? (
                    <g key={i}>
                      <circle cx={p.x} cy={p.y} r={7} fill={t.accent} style={{ filter: i === pts.length - 1 ? `drop-shadow(0 0 6px ${t.accent})` : "none" }} />
                      <text x={p.x} y={p.y + 2.5} textAnchor="middle" fontSize="8" fontFamily={SANS} fontWeight="700" fill={t.dark ? "#1c1408" : "#fff"}>
                        {RANKS[name][i]}
                      </text>
                    </g>
                  ) : (
                    <circle key={i} cx={p.x} cy={p.y} r={2.4} fill={t.ink2} opacity={0.7} />
                  );
                })}
              </g>
            );
          })}
        </svg>
        <div style={{ position: "relative" }}>
          {NAMES.map((name) => (
            <span
              key={name}
              style={{
                position: "absolute",
                top: yAt(RANKS[name][last] ?? 1) - 6,
                left: 6,
                fontSize: 10,
                color: name === focus ? t.accent : t.muted,
                fontWeight: name === focus ? 650 : 450,
              }}
            >
              {name}
            </span>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", paddingLeft: 16, paddingRight: 52, fontFamily: MONO, fontSize: 8, color: t.muted }}>
        {QUARTERS.map((q) => (
          <span key={q}>{q}</span>
        ))}
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 12 }}>
        {[
          { k: "Biggest climb", name: climb.name, from: climb.from, to: climb.to, up: true },
          { k: "Biggest drop", name: drop.name, from: drop.from, to: drop.to, up: false },
        ].map((c) => (
          <div key={c.k} style={{ border: `1px solid ${t.line}`, borderRadius: 12, padding: "8px 10px", background: t.sunken }}>
            <div style={{ display: "flex", alignItems: "center", gap: 4, fontFamily: MONO, fontSize: 8, letterSpacing: "0.08em", color: c.up ? t.ok : t.bad }}>
              {c.up ? "↑" : "↓"} {c.k.toUpperCase()}
            </div>
            <div style={{ marginTop: 4, fontSize: 13, fontWeight: 600 }}>{c.name}</div>
            <div style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>#{c.from} → #{c.to}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
