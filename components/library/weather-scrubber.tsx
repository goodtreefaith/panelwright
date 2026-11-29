"use client";

// Weather Scrubber — single file, no dependencies besides React 18+.
// Copy this file into your app as components/weather-scrubber.tsx and render <WeatherScrubber />.

import { useRef, useState } from "react";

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

type Cond = "sun" | "cloud" | "rain";
type Hour = { h: number; temp: number; cond: Cond; rain: number };

const HOURS: Hour[] = [
  { h: 6, temp: 24, cond: "cloud", rain: 10 }, { h: 7, temp: 25, cond: "sun", rain: 5 },
  { h: 8, temp: 27, cond: "sun", rain: 5 }, { h: 9, temp: 28, cond: "sun", rain: 5 },
  { h: 10, temp: 30, cond: "sun", rain: 8 }, { h: 11, temp: 31, cond: "sun", rain: 10 },
  { h: 12, temp: 32, cond: "cloud", rain: 15 }, { h: 13, temp: 33, cond: "cloud", rain: 25 },
  { h: 14, temp: 32, cond: "rain", rain: 55 }, { h: 15, temp: 30, cond: "rain", rain: 70 },
  { h: 16, temp: 29, cond: "rain", rain: 60 }, { h: 17, temp: 28, cond: "cloud", rain: 35 },
  { h: 18, temp: 27, cond: "cloud", rain: 20 }, { h: 19, temp: 26, cond: "cloud", rain: 15 },
  { h: 20, temp: 25, cond: "cloud", rain: 10 },
];

const fmtHour = (h: number) => `${((h + 11) % 12) + 1}${h < 12 ? " AM" : " PM"}`;
const LABEL: Record<Cond, string> = { sun: "Sunny", cloud: "Partly cloudy", rain: "Showers" };

function Glyph({ cond, size, color, rainColor }: { cond: Cond; size: number; color: string; rainColor: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {cond === "sun" && (
        <g stroke={color}>
          <circle cx="12" cy="12" r="4.2" fill={color} fillOpacity="0.25" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <line key={i} x1={12 + Math.cos(a) * 7} y1={12 + Math.sin(a) * 7} x2={12 + Math.cos(a) * 9.5} y2={12 + Math.sin(a) * 9.5} />;
          })}
        </g>
      )}
      {cond !== "sun" && <path d="M7 17.5a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6 1.3A3.4 3.4 0 0 1 17 17.5z" stroke={color} fill={color} fillOpacity="0.2" />}
      {cond === "rain" && <path d="M9 20l-1 2M13 20l-1 2M17 20l-1 2" stroke={rainColor} />}
    </svg>
  );
}

export default function WeatherScrubber({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [idx, setIdx] = useState(4);
  const ref = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);

  const w = 290;
  const h = 110;
  const n = HOURS.length;
  const lo = 22;
  const hi = 35;
  const x = (i: number) => (i / (n - 1 || 1)) * w;
  const y = (v: number) => h - 14 - ((v - lo) / (hi - lo || 1)) * (h - 34);
  const pts = HOURS.map((p, i) => [x(i), y(p.temp)] as const);
  const line = pts.map((p, i) => {
    if (i === 0) return `M ${p[0]} ${p[1]}`;
    const q = pts[i - 1];
    const mx = (q[0] + p[0]) / 2;
    return `C ${mx} ${q[1]} ${mx} ${p[1]} ${p[0]} ${p[1]}`;
  }).join(" ");

  const setFromX = (clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const f = Math.max(0, Math.min(1, (clientX - r.left) / (r.width || 1)));
    setIdx(Math.round(f * (n - 1)));
  };

  const cur = HOURS[idx];
  const feels = cur.temp + (cur.cond === "rain" ? 3 : 4);

  return (
    <div
      style={{
        width: 330,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
            Cebu City · {fmtHour(cur.h)}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 2, marginTop: 2 }}>
            <span style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.05em", fontVariantNumeric: "tabular-nums", lineHeight: 1.05 }}>{cur.temp}</span>
            <span style={{ fontSize: 18, color: t.muted }}>°C</span>
          </div>
          <div style={{ fontSize: 11.5, color: t.muted, marginTop: 2 }}>
            {LABEL[cur.cond]} · feels like <span style={{ color: t.ink2, fontFamily: MONO }}>{feels}°</span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", color: cur.cond === "sun" ? t.warn : t.ink2 }}>
          <Glyph cond={cur.cond} size={52} color={cur.cond === "sun" ? t.warn : t.ink2} rainColor={t.accent} />
        </div>
      </div>

      <svg
        ref={ref}
        width={w}
        height={h + 16}
        role="slider"
        aria-label="Hour of day"
        aria-valuemin={HOURS[0].h}
        aria-valuemax={HOURS[n - 1].h}
        aria-valuenow={cur.h}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") setIdx((i) => Math.min(n - 1, i + 1));
          if (e.key === "ArrowLeft") setIdx((i) => Math.max(0, i - 1));
        }}
        onPointerDown={(e) => {
          dragging.current = true;
          (e.currentTarget as SVGSVGElement).setPointerCapture?.(e.pointerId);
          setFromX(e.clientX);
        }}
        onPointerMove={(e) => dragging.current && setFromX(e.clientX)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        style={{ display: "block", marginTop: 12, touchAction: "none", cursor: "ew-resize", outline: "none", overflow: "visible" }}
      >
        <defs>
          <linearGradient id="ws-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={t.warn} stopOpacity="0.28" />
            <stop offset="100%" stopColor={t.warn} stopOpacity="0" />
          </linearGradient>
        </defs>
        {HOURS.map((p, i) =>
          p.rain >= 50 ? <rect key={i} x={x(i) - w / (n - 1) / 2} y="0" width={w / (n - 1)} height={h} fill={t.accent} opacity="0.08" /> : null,
        )}
        <path d={`${line} L ${w} ${h} L 0 ${h} Z`} fill="url(#ws-fill)" />
        <path d={line} fill="none" stroke={t.warn} strokeWidth="2.2" strokeLinecap="round" />
        <line x1={x(idx)} x2={x(idx)} y1={y(cur.temp)} y2={h} stroke={t.ink} strokeWidth="1" strokeDasharray="3 3" />
        <circle cx={x(idx)} cy={y(cur.temp)} r="6.5" fill={t.bg} stroke={t.warn} strokeWidth="2.6" style={{ filter: "drop-shadow(0 1px 3px rgba(0,0,0,.25))" }} />
        {[0, 3, 6, 9, 12, 14].map((i) => (
          <text key={i} x={x(i)} y={h + 14} textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"} fontSize="9" fontFamily={MONO} fill={i === idx ? t.ink : t.muted}>
            {fmtHour(HOURS[i].h)}
          </text>
        ))}
      </svg>

      <div style={{ display: "flex", gap: 8, marginTop: 10, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontSize: 10.5, color: t.muted }}>
        <span>Rain <span style={{ fontFamily: MONO, color: cur.rain >= 50 ? t.accent : t.ink2, fontVariantNumeric: "tabular-nums" }}>{cur.rain}%</span></span>
        <span style={{ marginLeft: "auto" }}>High <span style={{ fontFamily: MONO, color: t.ink2 }}>33°</span> · Low <span style={{ fontFamily: MONO, color: t.ink2 }}>24°</span></span>
      </div>
    </div>
  );
}
