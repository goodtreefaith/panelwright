"use client";

// Training Run — single file, no dependencies besides React 18+.
// Copy this file into your app as components/training-run.tsx and render <TrainingRun />.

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

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

const TRAIN: number[] = [3.42, 2.91, 2.54, 2.21, 1.98, 1.79, 1.66, 1.52, 1.44, 1.37, 1.31, 1.26, 1.22, 1.19, 1.16, 1.13, 1.11, 1.09, 1.07, 1.06, 1.04, 1.03, 1.02, 1.01];
const VAL: number[] = [3.48, 3.02, 2.64, 2.33, 2.1, 1.92, 1.8, 1.67, 1.6, 1.53, 1.48, 1.44, 1.41, 1.38, 1.36, 1.35, 1.34, 1.33, 1.33, 1.32, 1.32, 1.31, 1.31, 1.31];

const W = 308;
const H = 120;
const PAD = { l: 28, r: 6, t: 8, b: 16 };

export default function TrainingRun({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number>(TRAIN.length - 1);

  const all = [...TRAIN, ...VAL];
  const lo = Math.floor(Math.min(...all) * 2) / 2;
  const hi = Math.ceil(Math.max(...all) * 2) / 2;
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  const x = (i: number) => PAD.l + (i / (TRAIN.length - 1 || 1)) * iw;
  const y = (v: number) => PAD.t + (1 - (v - lo) / (hi - lo || 1)) * ih;
  const line = (arr: number[]) => arr.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");

  const stepsTotal = 12000;
  const step = Math.round(((hover + 1) / TRAIN.length) * 9600);
  const epoch = 3 + (hover + 1) / TRAIN.length;

  const label = { fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase" as const, fontFamily: MONO, color: t.muted };
  const kv = (k: string, v: string) => (
    <div>
      <div style={label}>{k}</div>
      <div style={{ fontFamily: MONO, fontSize: 12.5, fontWeight: 600, marginTop: 3, fontVariantNumeric: "tabular-nums" }}>{v}</div>
    </div>
  );

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 7, height: 7, borderRadius: 999, background: t.ok, boxShadow: `0 0 0 3px ${t.ok}22`, animation: "tr 1.8s ease-in-out infinite" }} />
        <span style={{ fontWeight: 600, fontSize: 13 }}>ft-llama-8b-support</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.ok }}>training</span>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 14 }}>
        <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>{TRAIN[hover].toFixed(3)}</span>
        <span style={{ fontFamily: MONO, fontSize: 10.5, color: t.muted }}>train loss</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10.5, color: t.warn, fontVariantNumeric: "tabular-nums" }}>val {VAL[hover].toFixed(3)}</span>
      </div>

      <svg
        width="100%"
        viewBox={`0 0 ${W} ${H}`}
        style={{ display: "block", marginTop: 6 }}
        onMouseLeave={() => setHover(TRAIN.length - 1)}
      >
        {[lo, (lo + hi) / 2, hi].map((g) => (
          <g key={g}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(g)} y2={y(g)} stroke={t.line} strokeWidth="1" strokeDasharray="2 3" />
            <text x={PAD.l - 5} y={y(g) + 3} textAnchor="end" fontSize="8.5" fill={t.muted} fontFamily={MONO}>
              {g.toFixed(1)}
            </text>
          </g>
        ))}
        <polyline points={line(VAL)} fill="none" stroke={t.warn} strokeWidth="1.5" strokeDasharray="4 3" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={line(TRAIN)} fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={H - PAD.b} stroke={t.muted} strokeWidth="1" opacity="0.6" />
        <circle cx={x(hover)} cy={y(TRAIN[hover])} r="3.5" fill={t.bg} stroke={t.accent} strokeWidth="2" />
        {TRAIN.map((_, i) => (
          <rect key={i} x={x(i) - iw / TRAIN.length / 2} y={0} width={iw / TRAIN.length} height={H} fill="transparent" onMouseEnter={() => setHover(i)} />
        ))}
        <text x={PAD.l} y={H - 3} fontSize="8.5" fill={t.muted} fontFamily={MONO}>
          step 0
        </text>
        <text x={W - PAD.r} y={H - 3} textAnchor="end" fontSize="8.5" fill={t.muted} fontFamily={MONO}>
          {stepsTotal.toLocaleString("en-US")}
        </text>
      </svg>

      <div style={{ display: "flex", gap: 12, fontFamily: MONO, fontSize: 9.5, color: t.muted }}>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 10, height: 2, background: t.accent }} />train
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 10, height: 0, borderTop: `2px dashed ${t.warn}` }} />validation
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginTop: 14, paddingTop: 12, borderTop: `1px solid ${t.line}` }}>
        {kv("Epoch", epoch.toFixed(1) + " / 5")}
        {kv("Step", `${step.toLocaleString("en-US")}`)}
        {kv("LR", "1.8e-5")}
        {kv("GPUs", "8× H100")}
        {kv("Tokens/s", "41.2K")}
        {kv("ETA", "1h 48m")}
      </div>
      <style>{`@keyframes tr{0%,100%{opacity:1}50%{opacity:.35}}`}</style>
    </div>
  );
}
