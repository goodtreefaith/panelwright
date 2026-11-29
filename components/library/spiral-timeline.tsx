"use client";

// Spiral Timeline — single file, no dependencies besides React 18+.
// Copy this file into your app as components/spiral-timeline.tsx and render <SpiralTimeline />.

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

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SHAPE = [720, 640, 700, 610, 680, 340, 390];

const DAYS: number[] = [];
for (let i = 0; i < 43; i++) {
  const week = Math.floor(i / 7);
  const wobble = ((i * 17) % 36) - 18;
  DAYS.push(Math.round(SHAPE[i % 7] + week * 56 + wobble));
}
DAYS[42] = 1067;

const SIZE = 250;
const CX = 125;
const CY = 118;

export default function SpiralTimeline({
  theme = "dark",
  accent = { h: 147, s: 0.75, v: 0.87 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100) => `hsl(${accent.h} ${s}% ${l}%)`;
  const [turn, setTurn] = useState(7);
  const spokes = Array.from({ length: turn }, () => [] as { v: number; i: number }[]);
  DAYS.forEach((v, i) => spokes[i % turn].push({ v, i }));
  const sums = spokes.map((g) => g.reduce((s, d) => s + d.v, 0));
  const maxSum = Math.max(...sums) || 1;
  const latest = DAYS.length - 1;

  const seek = (clientX: number, el: HTMLDivElement) => {
    const rec = el.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (clientX - rec.left) / (rec.width || 1)));
    setTurn(Math.round(4 + p * 10));
  };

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 80% 110%, ${t.accent}22, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M12 12c0-2.2 1.6-3.6 3.6-3.6 2.2 0 3.8 1.8 3.8 4s-1.8 4.6-4.4 4.6c-3 0-5.4-2.4-5.4-5.4 0-3.4 2.8-6.2 6.4-6.2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Daily active teams</span>
        <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 8px", borderRadius: 999, border: `1px solid ${t.accent}`, color: t.accent, fontSize: 10, fontWeight: 600 }}>
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
            <path d="M2 5.2 4.1 7.3 8 3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          Repeats every {turn} days
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>1,067</span>
        <span style={{ fontSize: 12.5, color: t.ink2 }}>teams · Mon, Nov 2</span>
      </div>

      <svg width="100%" viewBox={`0 0 ${SIZE} 230`} style={{ display: "block" }} role="img" aria-label="Spiral of daily active teams, one spoke per day of the cycle">
        {[0.28, 0.48, 0.68, 0.88, 1].map((f) => (
          <circle key={f} cx={CX} cy={CY} r={16 + f * 78} fill="none" stroke={t.line} strokeDasharray="1.4 3.5" />
        ))}
        {spokes.map((group, s) => {
          const ang = -Math.PI / 2 + (s / turn) * Math.PI * 2;
          const cos = Math.cos(ang);
          const sin = Math.sin(ang);
          const totalLen = (sums[s] / maxSum) * 86;
          const sum = sums[s] || 1;
          let r = 18;
          const latestHere = group[group.length - 1]?.i === latest;
          return (
            <g key={s}>
              {group.map((d) => {
                const len = Math.max(3, (d.v / sum) * totalLen);
                const r0 = r;
                const r1 = r + len;
                r += len + 1.2;
                const hero = d.i === latest;
                const age = d.i / (latest || 1);
                return (
                  <line
                    key={d.i}
                    x1={CX + cos * r0}
                    y1={CY + sin * r0}
                    x2={CX + cos * r1}
                    y2={CY + sin * r1}
                    stroke={hero ? t.accent : A(t.dark ? 36 + age * 26 : 42)}
                    strokeWidth={hero ? 7 : 5.5}
                    strokeLinecap="round"
                    opacity={hero ? 1 : 0.35 + age * 0.5}
                    style={{ filter: hero ? `drop-shadow(0 0 6px ${t.accent})` : undefined }}
                  />
                );
              })}
              <text
                x={CX + cos * 112}
                y={CY + sin * 112 + 3}
                textAnchor="middle"
                fontSize="9"
                fontFamily={SANS}
                fill={latestHere ? t.ink : t.muted}
              >
                {WEEK[group[group.length - 1].i % 7]}
              </text>
            </g>
          );
        })}
        <circle cx={CX} cy={CY} r="16" fill={t.dark ? "#141414" : "#fbfbfa"} stroke={t.line} />
        <text x={CX} y={CY + 3} textAnchor="middle" fontSize="7" fontFamily={MONO} fill={t.muted} letterSpacing="0.08em">START</text>
      </svg>

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
          <span style={{ fontSize: 11.5, color: t.ink2 }}>Days per turn</span>
          <span style={{ fontFamily: MONO, fontSize: 13, fontVariantNumeric: "tabular-nums" }}>{turn}</span>
        </div>
        <div
          role="slider"
          aria-label="Days per turn"
          aria-valuemin={4}
          aria-valuemax={14}
          aria-valuenow={turn}
          tabIndex={0}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); seek(e.clientX, e.currentTarget); }}
          onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) seek(e.clientX, e.currentTarget); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") setTurn((v) => Math.min(14, v + 1));
            if (e.key === "ArrowLeft") setTurn((v) => Math.max(4, v - 1));
          }}
          style={{ position: "relative", height: 22, cursor: "pointer", touchAction: "none" }}
        >
          <div style={{ position: "absolute", left: 0, right: 0, top: 9, height: 4, borderRadius: 2, background: t.raised }} />
          <div style={{ position: "absolute", left: 0, top: 9, height: 4, width: `${((turn - 4) / 10) * 100}%`, borderRadius: 2, background: t.accent, boxShadow: t.accentGlow }} />
          <div style={{ position: "absolute", top: 6, bottom: 6, left: `${((turn - 4) / 10) * 100}%`, right: 0, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 4px)` }} />
          <div style={{ position: "absolute", top: 4, left: `calc(${((turn - 4) / 10) * 100}% - 7px)`, width: 14, height: 14, borderRadius: 99, background: "#f5f5f4", boxShadow: `0 0 0 3px ${t.bg}` }} />
        </div>
        <div style={{ marginTop: 8, fontSize: 11, color: t.muted }}>Each spoke is the same day of a {turn} day cycle.</div>
      </div>
    </div>
  );
}
