"use client";

// Load Test — single file, no dependencies besides React 18+.
// Copy this file into your app as components/load-test.tsx and render <LoadTest />.

import { useEffect, useState } from "react";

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

const RPS: number[] = [120, 240, 480, 720, 960, 1200, 1480, 1760, 2040, 2300, 2520, 2640, 2700, 2720, 2740, 2730, 2750, 2760];
const P95: number[] = [88, 92, 96, 104, 112, 124, 142, 168, 214, 296, 410, 548, 640, 702, 748, 770, 786, 792];
const ERR: number[] = [0, 0, 0, 0, 0.01, 0.02, 0.03, 0.05, 0.09, 0.2, 0.4, 0.7, 1.1, 1.4, 1.6, 1.7, 1.8, 1.8];
const VU: number[] = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000];

const W = 328;
const H = 110;

export default function LoadTest({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [n, setN] = useState(RPS.length);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setN((c) => {
        if (c >= RPS.length) return 6;
        return c + 1;
      });
    }, 900);
    return () => clearInterval(id);
  }, [running]);

  const rps = RPS.slice(0, n);
  const p95 = P95.slice(0, n);
  const maxR = Math.max(...RPS) || 1;
  const maxP = Math.max(...P95) || 1;
  const x = (i: number) => (i / (RPS.length - 1 || 1)) * W;
  const yR = (v: number) => H - 4 - (v / maxR) * (H - 12);
  const yP = (v: number) => H - 4 - (v / maxP) * (H - 12);

  const rpsPts = rps.map((v, i) => `${x(i).toFixed(1)},${yR(v).toFixed(1)}`);
  const p95Pts = p95.map((v, i) => `${x(i).toFixed(1)},${yP(v).toFixed(1)}`).join(" ");
  const i = n - 1;
  const errColor = ERR[i] > 1 ? t.bad : ERR[i] > 0.1 ? t.warn : t.ok;

  const label = { fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase" as const, fontFamily: MONO, color: t.muted };

  return (
    <div
      style={{
        width: 380,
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
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: 999,
            background: running ? t.accent : t.muted,
            boxShadow: running ? `0 0 0 3px ${t.accent}22` : "none",
            animation: running ? "lt 1.6s ease-in-out infinite" : "none",
          }}
        />
        <span style={{ fontWeight: 600, fontSize: 13 }}>Load test</span>
        <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, border: `1px solid ${t.line}`, borderRadius: 4, padding: "1px 5px" }}>
          POST /v1/checkout
        </span>
        <button
          aria-label={running ? "Pause test" : "Resume test"}
          onClick={() => setRunning((r) => !r)}
          style={{
            marginLeft: "auto",
            border: `1px solid ${t.line}`,
            background: "transparent",
            color: running ? t.accent : t.ink2,
            borderRadius: 5,
            fontFamily: MONO,
            fontSize: 9.5,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            padding: "2px 7px",
            cursor: "pointer",
          }}
        >
          {running ? "running" : "paused"}
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginTop: 14 }}>
        <div>
          <div style={label}>RPS</div>
          <div style={{ fontFamily: MONO, fontSize: 15, fontWeight: 600, marginTop: 3, fontVariantNumeric: "tabular-nums" }}>{RPS[i].toLocaleString("en-US")}</div>
        </div>
        <div>
          <div style={label}>p95</div>
          <div style={{ fontFamily: MONO, fontSize: 15, fontWeight: 600, marginTop: 3, color: P95[i] > 500 ? t.warn : t.ink, fontVariantNumeric: "tabular-nums" }}>
            {P95[i]}
            <span style={{ fontSize: 9.5, color: t.muted }}>ms</span>
          </div>
        </div>
        <div>
          <div style={label}>Errors</div>
          <div style={{ fontFamily: MONO, fontSize: 15, fontWeight: 600, marginTop: 3, color: errColor, fontVariantNumeric: "tabular-nums" }}>{ERR[i].toFixed(1)}%</div>
        </div>
        <div>
          <div style={label}>VUs</div>
          <div style={{ fontFamily: MONO, fontSize: 15, fontWeight: 600, marginTop: 3, fontVariantNumeric: "tabular-nums" }}>{VU[i].toLocaleString("en-US")}</div>
        </div>
      </div>

      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display: "block", marginTop: 14, background: t.panel, borderRadius: 8, border: `1px solid ${t.line}` }}>
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke={t.line} strokeWidth="1" strokeDasharray="2 3" />
        ))}
        <polyline points={`0,${H} ${rpsPts.join(" ")} ${x(n - 1)},${H}`} fill={t.accent} opacity="0.12" />
        <polyline points={rpsPts.join(" ")} fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={p95Pts} fill="none" stroke={t.warn} strokeWidth="1.6" strokeDasharray="4 3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={x(i)} cy={yR(RPS[i])} r="3" fill={t.bg} stroke={t.accent} strokeWidth="2" />
      </svg>

      <div style={{ display: "flex", gap: 14, marginTop: 8, fontFamily: MONO, fontSize: 9.5, color: t.muted }}>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 10, height: 2, background: t.accent }} />requests/s
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 10, borderTop: `2px dashed ${t.warn}` }} />p95 latency
        </span>
        <span style={{ marginLeft: "auto", fontVariantNumeric: "tabular-nums" }}>
          {String(Math.floor((i * 10) / 60)).padStart(2, "0")}:{String((i * 10) % 60).padStart(2, "0")} / 03:00
        </span>
      </div>

      <style>{`@keyframes lt{0%,100%{opacity:1}50%{opacity:.35}}`}</style>
    </div>
  );
}
