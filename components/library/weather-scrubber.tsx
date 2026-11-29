"use client";

// Weather Scrubber — single file, no dependencies besides React 18+.
// Copy this file into your app as components/weather-scrubber.tsx and render <WeatherScrubber />.

import { useRef, useState, type PointerEvent } from "react";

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

const TEMPS = [9, 8.2, 7.4, 6.6, 6, 6.3, 7.4, 9.2, 11.4, 14, 16.6, 19, 21, 20.5, 19.6, 18.4, 17, 15.4, 13.6, 12, 10.6, 9.6, 8.8, 8.2];
const RAIN = [12, 14, 16, 18, 16, 14, 12, 10, 8, 12, 16, 18, 20, 24, 30, 36, 42, 34, 26, 18, 14, 12, 10, 10];
const WIND = [14, 12, 11, 10, 9, 10, 12, 14, 16, 17, 18, 18, 18, 20, 22, 20, 17, 15, 13, 12, 11, 13, 15, 14];
const NOW = 12;
const LABELS = [0, 6, 12, 18, 23];

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

function fmtHour(h: number) {
  const suffix = h < 12 ? "AM" : "PM";
  const hr = h % 12 === 0 ? 12 : h % 12;
  return `${hr} ${suffix}`;
}

function condOf(h: number) {
  if (h < 6 || h >= 21) return "Night";
  if (h >= 16 && h <= 18) return "Rain";
  if (h >= 10 && h <= 15) return "Cloudy";
  return "Clear";
}

export default function WeatherScrubber({
  theme = "dark",
  accent = { h: 40, s: 0.8, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [idx, setIdx] = useState(NOW);
  const plot = useRef<SVGSVGElement>(null);
  const gid = `ws-${Math.round(accent.h)}`;

  const W = 328;
  const plotH = 72;
  const x = (i: number) => 2 + (i / (TEMPS.length - 1 || 1)) * (W - 4);
  const y = (v: number) => 6 + (1 - (v - 4) / (23 - 4 || 1)) * (plotH - 14);
  const pts = TEMPS.map((v, i) => [x(i), y(v)] as const);
  const line = pts
    .map((p, i) => {
      if (i === 0) return `M ${p[0]} ${p[1]}`;
      const q = pts[i - 1];
      const mx = (q[0] + p[0]) / 2;
      return `C ${mx} ${q[1]} ${mx} ${p[1]} ${p[0]} ${p[1]}`;
    })
    .join(" ");

  const fromX = (clientX: number) => {
    const r = plot.current?.getBoundingClientRect();
    if (!r) return;
    const f = clamp((clientX - r.left) / (r.width || 1), 0, 1);
    setIdx(clamp(Math.round(f * (TEMPS.length - 1)), 0, TEMPS.length - 1));
  };
  const drag = (e: PointerEvent<SVGSVGElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    fromX(e.clientX);
  };

  const hour = idx;
  const temp = Math.round(TEMPS[idx] ?? 0);
  const cond = condOf(hour);
  const sun = sunAt(hour);
  const cx = x(idx);
  const cy = y(TEMPS[idx] ?? 0);

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: "16px 16px 12px",
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        position: "relative",
        overflow: "hidden",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 110, background: `radial-gradient(90% 100% at 50% 120%, ${t.accent}33, transparent 68%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <SunCloud color={t.accent} />
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Lisbon</span>
        <button
          onClick={() => setIdx(NOW)}
          style={{
            marginLeft: "auto",
            border: 0,
            background: "transparent",
            color: idx === NOW ? t.accent : t.muted,
            fontFamily: MONO,
            fontSize: 9,
            letterSpacing: "0.12em",
            cursor: "pointer",
            padding: 0,
          }}
        >
          NOW
        </button>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "flex-start", marginTop: 8 }}>
        <div>
          <div style={{ fontSize: 42, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 0.95, fontVariantNumeric: "tabular-nums" }}>{temp}°</div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6, color: t.ink2, fontSize: 13 }}>
            <CondIcon kind={cond} color={t.ink2} />
            {cond}
          </div>
        </div>
        <svg width="132" height="58" viewBox="0 0 132 58" style={{ marginLeft: "auto", marginTop: 4 }} aria-hidden>
          <line x1="10" y1="46" x2="122" y2="46" stroke={t.lineStrong} />
          <path d={arcPath()} fill="none" stroke={t.accent} strokeOpacity="0.45" strokeDasharray="2 3" strokeWidth="1.4" />
          <g transform={`translate(${sun.x} ${sun.y})`}>
            <circle r="5" fill={t.accent} />
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i / 8) * Math.PI * 2;
              return <line key={i} x1={Math.cos(a) * 7.5} y1={Math.sin(a) * 7.5} x2={Math.cos(a) * 10} y2={Math.sin(a) * 10} stroke={t.accent} strokeWidth="1.2" strokeLinecap="round" />;
            })}
          </g>
          <text x="14" y="56" fill={t.muted} fontSize="8" fontFamily={MONO}>6 AM</text>
          <text x="96" y="56" fill={t.muted} fontSize="8" fontFamily={MONO}>8 PM</text>
        </svg>
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, marginTop: 12 }}>
        {[
          ["Rain", `${RAIN[idx]}%`],
          ["Wind", `${WIND[idx]} km/h`],
          ["High", "22°"],
          ["Low", "6°"],
        ].map(([k, v]) => (
          <div key={k} style={{ background: t.raised, border: `1px solid ${t.line}`, borderRadius: 10, padding: "7px 8px" }}>
            <div style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.1em", color: t.muted, textTransform: "uppercase" }}>{k}</div>
            <div style={{ marginTop: 3, fontSize: 12, fontWeight: 640, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{v}</div>
          </div>
        ))}
      </div>

      <svg
        ref={plot}
        width="100%"
        height={plotH + 22}
        viewBox={`0 0 ${W} ${plotH + 22}`}
        role="slider"
        aria-label="Hour"
        aria-valuemin={0}
        aria-valuemax={23}
        aria-valuenow={hour}
        aria-valuetext={fmtHour(hour)}
        tabIndex={0}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          fromX(e.clientX);
        }}
        onPointerMove={drag}
        onKeyDown={(e) => {
          const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!dir) return;
          e.preventDefault();
          setIdx((i) => clamp(i + dir, 0, 23));
        }}
        style={{ display: "block", marginTop: 8, cursor: "ew-resize", touchAction: "none", outline: "none" }}
      >
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={t.accent} stopOpacity="0.35" />
            <stop offset="100%" stopColor={t.accent} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${line} L ${x(23)} ${plotH} L ${x(0)} ${plotH} Z`} fill={`url(#${gid})`} />
        <path d={line} fill="none" stroke={t.accent} strokeWidth="2" strokeLinejoin="round" />
        <line x1={cx} x2={cx} y1={cy} y2={plotH} stroke={t.accent} strokeWidth="1.2" />
        <circle cx={cx} cy={cy} r="5" fill={t.accent} stroke={t.bg} strokeWidth="2" />
        {LABELS.map((i) => (
          <text
            key={i}
            x={x(i)}
            y={plotH + 16}
            textAnchor={i === 0 ? "start" : i === 23 ? "end" : "middle"}
            fill={i === idx ? t.ink : t.muted}
            fontSize="9"
            fontFamily={MONO}
          >
            {fmtHour(i)}
          </text>
        ))}
      </svg>
    </div>
  );
}

function arcPath() {
  const pts: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = Math.PI * (1 - i / 24);
    const x = 64 + Math.cos(a) * 50;
    const y = 46 - Math.sin(a) * 28;
    pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

function sunAt(hour: number) {
  const f = clamp((hour - 6) / (20 - 6 || 1), 0, 1);
  const a = Math.PI * (1 - f);
  return { x: 64 + Math.cos(a) * 50, y: 46 - Math.sin(a) * 28 };
}

function SunCloud({ color }: { color: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
      <circle cx="9" cy="9" r="3" fill={color} />
      <path d="M8 18.5h8.2a3.2 3.2 0 0 0 .4-6.4 4.6 4.6 0 0 0-8.8 1.2 2.8 2.8 0 0 0 .2 5.2z" fill={color} />
    </svg>
  );
}

function CondIcon({ kind, color }: { kind: string; color: string }) {
  if (kind === "Clear") {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.7" aria-hidden>
        <circle cx="12" cy="12" r="3.2" />
        <path d="M12 4v2M12 18v2M4 12h2M18 12h2M6.5 6.5l1.4 1.4M16.1 16.1l1.4 1.4M17.5 6.5 16.1 7.9M7.9 16.1 6.5 17.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "Rain") {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" aria-hidden>
        <path d="M7 15a4 4 0 0 1-.3-8 5 5 0 0 1 9.6 1.4A3 3 0 0 1 17 15z" />
        <path d="M9 17l-1 2M13 17l-1 2M17 17l-1 2" />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.7" aria-hidden>
      <path d="M7 16.5a4 4 0 0 1-.3-8 5.2 5.2 0 0 1 10 1.5 3.1 3.1 0 0 1 .6 6.5z" />
    </svg>
  );
}
