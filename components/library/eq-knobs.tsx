"use client";

// EQ Knobs — single file, no dependencies besides React 18+.
// Copy this file into your app as components/eq-knobs.tsx and render <EqKnobs />.

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const BANDS = [
  { hz: "80", freq: 80 },
  { hz: "400", freq: 400 },
  { hz: "1.5k", freq: 1500 },
  { hz: "5k", freq: 5000 },
  { hz: "12k", freq: 12000 },
];

const PRESETS: { name: string; v: number[] }[] = [
  { name: "Flat", v: [0, 0, 0, 0, 0] },
  { name: "Vocal", v: [-3, -1.5, 2, 4, 2.5] },
  { name: "Bass", v: [4.5, 3, 0.5, -1, -1.5] },
  { name: "Air", v: [-1, 0, 1.5, 3, 5] },
];

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}
function fmtDb(n: number) {
  const v = (Math.round(n * 10) / 10).toFixed(1);
  return n > 0 ? `+${v}` : v;
}
function pt(cx: number, cy: number, r: number, degFromUp: number) {
  const rad = ((degFromUp - 90) * Math.PI) / 180;
  return [cx + Math.cos(rad) * r, cy + Math.sin(rad) * r];
}
function arc(cx: number, cy: number, r: number, a0: number, a1: number) {
  const [x0, y0] = pt(cx, cy, r, a0);
  const [x1, y1] = pt(cx, cy, r, a1);
  const delta = a1 - a0;
  const large = Math.abs(delta) > 180 ? 1 : 0;
  const sweep = delta >= 0 ? 1 : 0;
  return `M ${x0} ${y0} A ${r} ${r} 0 ${large} ${sweep} ${x1} ${y1}`;
}
function xOf(freq: number, w: number) {
  const min = Math.log(40);
  const max = Math.log(18000);
  return ((Math.log(freq) - min) / (max - min || 1)) * w;
}
function smooth(pts: [number, number][]) {
  if (pts.length < 2) return "";
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    if (!p0 || !p1 || !p2 || !p3) continue;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}

export default function EqKnobs({
  theme = "dark",
  accent = { h: 146, s: 0.58, v: 0.84 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [gains, setGains] = useState<number[]>(PRESETS[1].v);
  const [bypass, setBypass] = useState(false);
  const drag = useRef<{ i: number; y: number; v: number } | null>(null);

  const activePreset = PRESETS.find((p) => p.v.every((v, i) => Math.abs(v - (gains[i] ?? 0)) < 0.05))?.name ?? null;
  const shown = bypass ? [0, 0, 0, 0, 0] : gains;

  const setGain = (i: number, v: number) => {
    setGains((prev) => prev.map((g, idx) => (idx === i ? Math.round(clamp(v, -6, 6) * 10) / 10 : g)));
  };

  const W = 312;
  const H = 78;
  const yOf = (db: number) => H - ((db + 6) / 12) * H;
  const pts: [number, number][] = [
    [0, yOf(shown[0] ?? 0)],
    ...BANDS.map((b, i) => [xOf(b.freq, W), yOf(shown[i] ?? 0)] as [number, number]),
    [W, yOf(shown[4] ?? 0)],
  ];

  const onKnobDown = (e: PointerEvent<HTMLDivElement>, i: number) => {
    if (bypass) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { i, y: e.clientY, v: gains[i] ?? 0 };
  };
  const onKnobMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const sens = e.shiftKey ? 0.02 : 0.06;
    setGain(d.i, d.v + (d.y - e.clientY) * sens);
  };
  const onKnobKey = (e: KeyboardEvent<HTMLDivElement>, i: number) => {
    if (bypass) return;
    const step = e.shiftKey ? 1 : 0.1;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") {
      e.preventDefault();
      setGain(i, (gains[i] ?? 0) + step);
    } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
      e.preventDefault();
      setGain(i, (gains[i] ?? 0) - step);
    } else if (e.key === "Home") {
      e.preventDefault();
      setGain(i, -6);
    } else if (e.key === "End") {
      e.preventDefault();
      setGain(i, 6);
    }
  };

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}
      <div
        aria-hidden
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 110,
          pointerEvents: "none",
          background: `radial-gradient(80% 100% at 50% 120%, hsl(${accent.h} ${accent.s * 100}% 46% / 0.18), transparent 70%)`,
        }}
      />

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <rect x="3" y="10" width="3" height="8" rx="0.6" />
          <rect x="8" y="6" width="3" height="12" rx="0.6" />
          <rect x="13" y="8" width="3" height="10" rx="0.6" />
          <rect x="18" y="4" width="3" height="14" rx="0.6" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Equalizer</span>
        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>BYPASS</span>
          <button
            type="button"
            aria-pressed={bypass}
            aria-label="Bypass equalizer"
            onClick={() => setBypass((v) => !v)}
            style={{
              width: 34,
              height: 18,
              borderRadius: 9,
              border: 0,
              padding: 2,
              cursor: "pointer",
              background: bypass ? t.accent : t.raised,
              boxShadow: `inset 0 0 0 1px ${t.line}`,
            }}
          >
            <span
              style={{
                display: "block",
                width: 14,
                height: 14,
                borderRadius: 7,
                background: "#fff",
                transform: bypass ? "translateX(16px)" : "translateX(0)",
                transition: "transform .15s ease",
                boxShadow: "0 1px 2px rgba(0,0,0,0.35)",
              }}
            />
          </button>
        </span>
      </div>

      <div
        style={{
          marginTop: 12,
          display: "flex",
          gap: 2,
          padding: 2,
          width: "fit-content",
          borderRadius: 7,
          background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
          border: `1px solid ${t.line}`,
          position: "relative",
        }}
      >
        {PRESETS.map((p) => {
          const on = activePreset === p.name;
          return (
            <button
              key={p.name}
              type="button"
              disabled={bypass}
              aria-pressed={on}
              onClick={() => setGains(p.v)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 9px",
                font: "inherit",
                fontSize: 10.5,
                fontWeight: 600,
                cursor: bypass ? "default" : "pointer",
                background: on ? t.raised : "transparent",
                color: on ? t.ink : t.muted,
                boxShadow: on ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {p.name}
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 12, position: "relative", opacity: bypass ? 0.45 : 1 }}>
        <svg width="100%" viewBox={`0 0 ${W} ${H + 16}`} role="img" aria-label="Equalizer curve">
          {[-6, 0, 6].map((db) => (
            <g key={db}>
              <line x1="18" y1={yOf(db)} x2={W} y2={yOf(db)} stroke={t.line} strokeDasharray={db === 0 ? "2 3" : "0"} />
              <text x="0" y={yOf(db) + 3} fill={t.muted} fontSize="8" fontFamily={MONO}>
                {db > 0 ? `+${db}` : db}
              </text>
            </g>
          ))}
          <path d={smooth(pts)} fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" />
          {BANDS.map((b, i) => (
            <circle key={b.hz} cx={xOf(b.freq, W)} cy={yOf(shown[i] ?? 0)} r="3.2" fill={t.bg} stroke={t.accent} strokeWidth="1.6" />
          ))}
          {[100, 1000, 10000].map((f) => (
            <text key={f} x={xOf(f, W)} y={H + 13} textAnchor="middle" fill={t.muted} fontSize="8" fontFamily={MONO}>
              {f >= 1000 ? `${f / 1000}k` : f}
            </text>
          ))}
        </svg>
      </div>

      <div style={{ marginTop: 6, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", position: "relative", opacity: bypass ? 0.45 : 1 }}>
        {BANDS.map((b, i) => {
          const value = gains[i] ?? 0;
          const ang = (value / 6) * 135;
          const [dx, dy] = pt(26, 26, 14, ang);
          return (
            <div key={b.hz} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div
                role="slider"
                tabIndex={bypass ? -1 : 0}
                aria-valuemin={-6}
                aria-valuemax={6}
                aria-valuenow={value}
                aria-valuetext={`${fmtDb(value)} decibels at ${b.hz}`}
                aria-label={`${b.hz} hertz`}
                onPointerDown={(e) => onKnobDown(e, i)}
                onPointerMove={onKnobMove}
                onPointerUp={() => {
                  drag.current = null;
                }}
                onKeyDown={(e) => onKnobKey(e, i)}
                style={{ width: 52, height: 52, touchAction: "none", cursor: bypass ? "default" : "ns-resize", outline: "none" }}
              >
                <svg width="52" height="52" viewBox="0 0 52 52">
                  <circle cx="26" cy="26" r="24" fill={t.sunken} stroke={t.line} />
                  <path d={arc(26, 26, 20, -135, 135)} fill="none" stroke={t.lineStrong} strokeWidth="2" strokeLinecap="round" />
                  {Math.abs(value) > 0.05 && (
                    <path d={arc(26, 26, 20, Math.min(0, ang), Math.max(0, ang))} fill="none" stroke={t.accent} strokeWidth="2.4" strokeLinecap="round" />
                  )}
                  <circle cx="26" cy="26" r="15" fill={t.raised} stroke={t.line} />
                  <circle cx={dx} cy={dy} r="2.4" fill={t.accent} style={{ filter: `drop-shadow(0 0 3px ${t.accent})` }} />
                </svg>
              </div>
              <div style={{ marginTop: 4, fontFamily: MONO, fontSize: 11, fontWeight: 650, fontVariantNumeric: "tabular-nums", color: value === 0 ? t.ink2 : t.ink }}>
                {fmtDb(value)}
              </div>
              <div style={{ fontFamily: MONO, fontSize: 9, color: t.muted }}>{b.hz}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
