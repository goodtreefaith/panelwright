"use client";

// Stream Graph — single file, no dependencies besides React 18+.
// Copy this file into your app as components/stream-graph.tsx and render <StreamGraph />.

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

const N = 36;
const LAYERS = [
  { name: "Video", end: 5, phase: 0.2 },
  { name: "Podcasts", end: 8.5, phase: 1.2 },
  { name: "Social", end: 8, phase: 2.1 },
  { name: "Articles", end: 2.8, phase: 0.7 },
  { name: "Newsletters", end: 6, phase: 1.8 },
];

function series(end: number, phase: number) {
  const arr: number[] = [];
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const envelope = 0.7 + 0.34 * Math.sin(t * Math.PI * 0.92 + 0.3);
    const wobble = 1 + 0.14 * Math.sin(t * Math.PI * 2.4 + phase) + 0.06 * Math.sin(t * Math.PI * 5 + phase);
    arr.push(Math.max(0.4, end * envelope * wobble));
  }
  for (let k = 0; k < 5; k++) {
    const i = N - 5 + k;
    const f = (k + 1) / 5;
    arr[i] = arr[i] * (1 - f) + end * f;
  }
  arr[N - 1] = end;
  return arr;
}

const DATA = LAYERS.map((l) => series(l.end, l.phase));
const LABELS = [
  { i: 0, text: "JAN 5" },
  { i: 7, text: "FEB 23" },
  { i: 14, text: "APR 13" },
  { i: 21, text: "JUN 1" },
  { i: 28, text: "JUL 20" },
  { i: 35, text: "SEP 7" },
];

const W = 328;
const H = 148;

function smooth(pts: { x: number; y: number }[]) {
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

export default function StreamGraph({
  theme = "dark",
  accent = { h: 341, s: 0.71, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100) => `hsl(${accent.h} ${s}% ${l}%)`;
  const [mode, setMode] = useState<"stream" | "share">("stream");
  const lights = [66, 52, 42, 34, 26];
  const totals = Array.from({ length: N }, (_, i) => DATA.reduce((s, row) => s + row[i], 0));
  const endTotal = totals[N - 1];
  const maxStack = Math.max(...totals) || 1;

  const xAt = (i: number) => (i / (N - 1)) * W;
  const bands = LAYERS.map((layer, li) => {
    const low: number[] = [];
    const high: number[] = [];
    for (let i = 0; i < N; i++) {
      const below = DATA.slice(0, li).reduce((s, row) => s + row[i], 0);
      const upto = below + DATA[li][i];
      const tot = totals[i] || 1;
      if (mode === "share") {
        low.push(below / tot);
        high.push(upto / tot);
      } else {
        const mid = tot / 2;
        const wave = Math.sin((i / (N - 1)) * Math.PI * 1.7) * maxStack * 0.06;
        low.push(below - mid + wave);
        high.push(upto - mid + wave);
      }
    }
    const scaleMax = mode === "share" ? 1 : maxStack * 0.72;
    const yOf = (v: number) => {
      if (mode === "share") return 8 + (1 - v) * (H - 16);
      return H / 2 - (v / scaleMax) * (H * 0.42);
    };
    const top = high.map((v, i) => ({ x: xAt(i), y: yOf(v) }));
    const bot = low.map((v, i) => ({ x: xAt(i), y: yOf(v) })).reverse();
    const d = `${smooth(top)} L ${bot.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(" L ")} Z`;
    return { name: layer.name, end: layer.end, d, edge: smooth(top) };
  });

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M3 8c2.4 0 2.4 5 5 5s2.6-5 5-5 2.4 5 5 5 2.6-5 5-5" />
          <path d="M3 15c2.4 0 2.4-3 5-3s2.6 3 5 3 2.4-3 5-3 2.6 3 5 3" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Content consumed</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
          {(["stream", "share"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setMode(k)}
              aria-pressed={mode === k}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 8px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: mode === k ? t.raised : "transparent",
                color: mode === k ? t.ink : t.muted,
                boxShadow: mode === k ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {k === "stream" ? "Stream" : "100%"}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{endTotal.toFixed(1)}</span>
        <span style={{ fontSize: 12.5, color: t.ink2 }}>h per week · Sep 7</span>
      </div>

      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display: "block", marginTop: 8 }} role="img" aria-label="Stream of hours consumed by channel">
        {bands.map((b, i) => (
          <g key={b.name}>
            <path d={b.d} fill={i === 0 ? t.accent : A(t.dark ? lights[i] : 86 - i * 8)} style={{ filter: i === 0 ? `drop-shadow(0 0 8px ${t.accent}77)` : undefined }} />
            <path d={b.edge} fill="none" stroke={t.dark ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.75)"} strokeWidth="1" />
          </g>
        ))}
      </svg>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 4, fontFamily: MONO, fontSize: 8, letterSpacing: "0.04em", color: t.muted }}>
        {LABELS.map((l) => <span key={l.text}>{l.text}</span>)}
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6, marginTop: 12 }}>
        {bands.map((b, i) => (
          <div key={b.name} style={{ background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 10, padding: "7px 6px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 9, color: t.ink2 }}>
              <span style={{ width: 6, height: 6, borderRadius: 99, background: i === 0 ? t.accent : A(t.dark ? lights[i] : 70), boxShadow: i === 0 ? t.accentGlow : "none", flex: "0 0 auto" }} />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{b.name}</span>
            </div>
            <div style={{ marginTop: 4, fontSize: 13, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>{b.end} h</div>
          </div>
        ))}
      </div>
    </div>
  );
}
