"use client";

// Compass Dial — single file, no dependencies besides React 18+.
// Copy this file into your app as components/compass-dial.tsx and render <CompassDial />.

import { useRef, useState, type PointerEvent as PE } from "react";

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

const POINTS: [number, string, string][] = [
  [0, "N", "North"],
  [45, "NE", "Northeast"],
  [90, "E", "East"],
  [135, "SE", "Southeast"],
  [180, "S", "South"],
  [225, "SW", "Southwest"],
  [270, "W", "West"],
  [315, "NW", "Northwest"],
];

const norm = (n: number) => ((n % 360) + 360) % 360;

function describe(h: number) {
  const a = norm(h);
  let best = 0;
  let dist = 999;
  POINTS.forEach((p, i) => {
    const d = Math.min(Math.abs(a - p[0]), 360 - Math.abs(a - p[0]));
    if (d < dist) {
      dist = d;
      best = i;
    }
  });
  return { abbr: POINTS[best][1], name: POINTS[best][2] };
}

export default function CompassDial({
  theme = "dark",
  accent = { h: 222, s: 0.67, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [heading, setHeading] = useState(312);
  const [locked, setLocked] = useState(false);
  const [drag, setDrag] = useState(false);
  const last = useRef(0);
  const info = describe(heading);
  const shown = Math.round(norm(heading));

  const angleOf = (e: PE<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
  };

  const release = () => {
    setDrag(false);
    setHeading((h) => {
      const a = norm(h);
      let best = a;
      let dist = 8;
      for (const p of POINTS) {
        const d = Math.min(Math.abs(a - p[0]), 360 - Math.abs(a - p[0]));
        if (d < dist) {
          dist = d;
          best = p[0];
        }
      }
      return best;
    });
  };

  const cx = 110;
  const cy = 112;
  const pt = (deg: number, rad: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad];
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
        position: "relative",
        overflow: "hidden",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(120% 80% at 50% -20%, hsl(${accent.h} ${accent.s * 100}% 66% / 0.1), transparent 60%)` }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="m12 7 2 5-2 5-2-5 2-5Z" fill={t.accent} />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Heading</span>
        <button
          type="button"
          aria-pressed={locked}
          onClick={() => setLocked((v) => !v)}
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 5,
            border: `1px solid ${locked ? t.accent : t.line}`,
            borderRadius: 8,
            background: locked ? t.accentSoft : t.raised,
            color: locked ? t.accent : t.ink2,
            font: "inherit",
            fontSize: 11,
            fontWeight: 650,
            padding: "4px 8px",
            cursor: "pointer",
          }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            {locked ? <><rect x="6" y="11" width="12" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></> : <><rect x="6" y="11" width="12" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 7.5-2" /></>}
          </svg>
          {locked ? "Locked" : "Lock"}
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12, position: "relative" }}>
        <span style={{ fontSize: 36, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{shown}°</span>
        <span style={{ fontSize: 18, fontWeight: 700, color: t.accent }}>{info.abbr}</span>
        <span style={{ marginLeft: "auto", fontSize: 12.5, color: t.ink2 }}>{info.name}</span>
      </div>

      <div
        role="slider"
        tabIndex={0}
        aria-label="Heading"
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={shown}
        aria-disabled={locked}
        onPointerDown={(e) => {
          if (locked) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          last.current = angleOf(e);
          setDrag(true);
        }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId) || locked) return;
          const a = angleOf(e);
          let d = a - last.current;
          if (d > 180) d -= 360;
          if (d < -180) d += 360;
          last.current = a;
          setHeading((h) => norm(h + d));
        }}
        onPointerUp={release}
        onKeyDown={(e) => {
          if (locked) return;
          const step = e.shiftKey ? 10 : 1;
          const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? step : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -step : 0;
          if (!d) return;
          e.preventDefault();
          setHeading((h) => norm(h + d));
        }}
        style={{ position: "relative", margin: "4px auto 0", width: 220, height: 220, cursor: locked ? "default" : "grab", touchAction: "none", outline: "none" }}
      >
        <svg width="220" height="220" viewBox="0 0 220 220" aria-hidden>
          <polygon points={`${cx - 6},16 ${cx + 6},16 ${cx},26`} fill={t.ink} />
          <circle cx={cx} cy={cy} r="90" fill={t.sunken} stroke={t.line} />
          <g style={{ transform: `rotate(${-heading}deg)`, transformOrigin: `${cx}px ${cy}px`, transition: drag ? "none" : "transform .18s ease" }}>
            {Array.from({ length: 72 }).map((_, i) => {
              const deg = i * 5;
              const major = deg % 30 === 0;
              const [x0, y0] = pt(deg, major ? 74 : 78);
              const [x1, y1] = pt(deg, 86);
              return <line key={deg} x1={x0} y1={y0} x2={x1} y2={y1} stroke={major ? t.ink2 : t.lineStrong} strokeWidth={major ? 1.4 : 1} />;
            })}
            {Array.from({ length: 12 }).map((_, i) => {
              const deg = i * 30;
              const card = POINTS.find((p) => p[0] === deg);
              const [x, y] = pt(deg, card ? 58 : 60);
              return (
                <text
                  key={deg}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${heading} ${x} ${y})`}
                  fill={card?.[1] === "N" ? t.accent : t.ink}
                  fontSize={card ? 13 : 8}
                  fontFamily={card ? SANS : MONO}
                  fontWeight={card ? 700 : 500}
                >
                  {card ? card[1] : String(deg)}
                </text>
              );
            })}
          </g>
          <circle cx={cx} cy={cy} r="24" fill={t.bg} stroke={t.line} />
          <polygon points={`${cx},${cy - 28} ${cx - 6},${cy + 2} ${cx + 6},${cy + 2}`} fill={t.accent} />
          <polygon points={`${cx},${cy + 22} ${cx - 5},${cy + 2} ${cx + 5},${cy + 2}`} fill={t.ink2} />
          <circle cx={cx} cy={cy} r="3" fill={t.ink} />
        </svg>
      </div>

      <div style={{ display: "flex", justifyContent: "center", position: "relative" }}>
        <div style={{ display: "flex", gap: 2, padding: 3, borderRadius: 10, background: t.sunken, border: `1px solid ${t.line}` }}>
          {(["N", "E", "S", "W"] as const).map((k) => {
            const deg = { N: 0, E: 90, S: 180, W: 270 }[k];
            const on = info.abbr === k && Math.min(Math.abs(norm(heading) - deg), 360 - Math.abs(norm(heading) - deg)) < 1;
            return (
              <button
                key={k}
                type="button"
                aria-label={`Head ${k}`}
                disabled={locked}
                onClick={() => setHeading(deg)}
                style={{
                  width: 32,
                  height: 26,
                  border: 0,
                  borderRadius: 7,
                  background: on ? t.raised : "transparent",
                  color: on ? t.accent : t.ink2,
                  font: "inherit",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: locked ? "default" : "pointer",
                  boxShadow: on ? `0 1px 0 ${t.lineStrong}` : "none",
                }}
              >
                {k}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
