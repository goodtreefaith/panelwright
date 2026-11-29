"use client";

// Bezier Editor — single file, no dependencies besides React 18+.
// Copy this file into your app as components/bezier-editor.tsx and render <BezierEditor />.

import { useEffect, useRef, useState, type KeyboardEvent as KE, type PointerEvent as PE } from "react";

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

const PRESETS: { name: string; v: [number, number, number, number] }[] = [
  { name: "Ease", v: [0.25, 0.1, 0.25, 1] },
  { name: "In", v: [0.42, 0, 1, 1] },
  { name: "Out", v: [0, 0, 0.58, 1] },
  { name: "In-out", v: [0.42, 0, 0.58, 1] },
  { name: "Back", v: [0.34, 1.3, 0.64, 1] },
  { name: "Snap", v: [0.85, 0, 0.15, 1] },
];

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

function bezierY(x: number, x1: number, y1: number, x2: number, y2: number) {
  let t = clamp(x, 0, 1);
  for (let i = 0; i < 6; i++) {
    const u = 1 - t;
    const bx = 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t;
    const dx = 3 * u * u * x1 + 6 * u * t * (x2 - x1) + 3 * t * t * (1 - x2);
    t = clamp(t - (bx - x) / (dx || 1), 0, 1);
  }
  const u = 1 - t;
  return 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t;
}

function curveD(x1: number, y1: number, x2: number, y2: number, map: (x: number, y: number) => [number, number]) {
  let d = "";
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    const u = 1 - t;
    const x = 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t;
    const y = 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t;
    const [px, py] = map(x, y);
    d += `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  return d;
}

export default function BezierEditor({
  theme = "dark",
  accent = { h: 19, s: 0.87, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const on = t.dark ? "#0a0a0a" : "#ffffff";
  const [pts, setPts] = useState<[number, number, number, number]>([0.34, 1.3, 0.64, 1]);
  const [dur, setDur] = useState(900);
  const [prog, setProg] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [x1, y1, x2, y2] = pts;

  const hit = PRESETS.find((p) => p.v.every((n, i) => Math.abs(n - pts[i]) < 0.02));
  const label = hit?.name ?? "Custom";
  const css = `cubic-bezier(${x1.toFixed(2)}, ${y1.toFixed(2)}, ${x2.toFixed(2)}, ${y2.toFixed(2)})`;

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / (dur || 1));
      setProg(p);
      if (p < 1) raf = requestAnimationFrame(tick);
      else setPlaying(false);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, dur]);

  const W = 148;
  const H = 118;
  const y0 = -0.35;
  const y1v = 1.55;
  const map = (x: number, y: number): [number, number] => [
    x * W,
    ((y1v - y) / (y1v - y0 || 1)) * H,
  ];

  const yours = clamp(bezierY(prog, x1, y1, x2, y2), 0, 1);

  const setHandle = (which: 0 | 1, x: number, y: number) => {
    setPts((p) => {
      const n: [number, number, number, number] = [...p];
      n[which * 2] = clamp(x, 0, 1);
      n[which * 2 + 1] = clamp(y, -0.45, 1.65);
      return n;
    });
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
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background: `radial-gradient(120% 80% at 50% -20%, hsl(${accent.h} ${accent.s * 100}% 66% / 0.08), transparent 60%)`,
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M4 18c4-1 6-10 8-10s4 8 8 6" />
          <circle cx="4" cy="18" r="1.4" fill={t.accent} stroke="none" />
          <circle cx="20" cy="14" r="1.4" fill={t.accent} stroke="none" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Easing</span>
        <span
          style={{
            marginLeft: "auto",
            borderRadius: 999,
            padding: "3px 9px",
            fontSize: 10,
            fontWeight: 650,
            background: t.accent,
            color: on,
            boxShadow: t.accentGlow,
          }}
        >
          {label}
        </span>
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 12, position: "relative" }}>
        <Graph
          t={t}
          w={W}
          h={H}
          map={map}
          pts={pts}
          d={curveD(x1, y1, x2, y2, map)}
          onHandle={setHandle}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>PRESETS</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 5, marginTop: 6 }}>
            {PRESETS.map((p) => {
              const onP = hit?.name === p.name;
              return (
                <button
                  key={p.name}
                  type="button"
                  aria-pressed={onP}
                  onClick={() => {
                    setPts(p.v);
                    setPlaying(false);
                    setProg(1);
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    border: `1px solid ${onP ? t.accent : t.line}`,
                    borderRadius: 8,
                    background: onP ? t.accentSoft : t.raised,
                    color: onP ? t.accent : t.ink2,
                    font: "inherit",
                    fontSize: 10.5,
                    fontWeight: 600,
                    padding: "5px 6px",
                    cursor: "pointer",
                    boxShadow: onP ? t.accentGlow : "none",
                  }}
                >
                  <Mini p={p.v} color={onP ? t.accent : t.muted} />
                  {p.name}
                </button>
              );
            })}
          </div>
          <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted, marginTop: 10 }}>HANDLES</div>
          {[
            [x1, y1, 1],
            [x2, y2, 0.55],
          ].map(([a, b, o], i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4, fontFamily: MONO, fontSize: 11, fontVariantNumeric: "tabular-nums" }}>
              <span style={{ width: 7, height: 7, borderRadius: 99, background: t.accent, opacity: o }} />
              {a.toFixed(2)}, {b.toFixed(2)}
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          marginTop: 12,
          position: "relative",
          background: t.sunken,
          border: `1px solid ${t.line}`,
          borderRadius: 12,
          padding: "10px 10px 8px",
        }}
      >
        <Track t={t} kicker="YOURS" f={yours} hot />
        <div style={{ height: 8 }} />
        <Track t={t} kicker="LINEAR" f={prog} hot={false} />
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
          <button
            type="button"
            aria-label={playing ? "Pause preview" : "Play preview"}
            onClick={() => {
              if (playing) setPlaying(false);
              else {
                setProg(0);
                setPlaying(true);
              }
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              border: 0,
              borderRadius: 999,
              padding: "6px 12px",
              background: t.accent,
              color: on,
              font: "inherit",
              fontSize: 11,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: t.accentGlow,
            }}
          >
            {playing ? (
              <svg width="9" height="9" viewBox="0 0 12 12" aria-hidden>
                <rect x="1" y="1" width="3.2" height="10" rx="0.6" fill={on} />
                <rect x="7.8" y="1" width="3.2" height="10" rx="0.6" fill={on} />
              </svg>
            ) : (
              <svg width="9" height="9" viewBox="0 0 12 12" aria-hidden>
                <path d="M2 1.2v9.6L11 6 2 1.2Z" fill={on} />
              </svg>
            )}
            {playing ? "Pause" : "Play"}
          </button>
          <Dur t={t} value={dur} onChange={setDur} />
          <span style={{ fontFamily: MONO, fontSize: 11, fontVariantNumeric: "tabular-nums", color: t.ink2, minWidth: 48, textAlign: "right" }}>
            {dur} ms
          </span>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, position: "relative" }}>
        <span style={{ fontFamily: MONO, fontSize: 10.5, color: t.ink2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {css.length > 32 ? `${css.slice(0, 30)}…` : css}
        </span>
        <button
          type="button"
          aria-label="Copy cubic bezier"
          onClick={() => {
            navigator.clipboard?.writeText(css).catch(() => undefined);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1200);
          }}
          style={{
            marginLeft: "auto",
            flex: "none",
            display: "flex",
            alignItems: "center",
            gap: 4,
            border: `1px solid ${t.line}`,
            borderRadius: 7,
            background: t.raised,
            color: copied ? t.accent : t.ink,
            font: "inherit",
            fontSize: 10,
            fontWeight: 650,
            padding: "4px 8px",
            cursor: "pointer",
          }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
            <rect x="8" y="8" width="12" height="12" rx="2" />
            <path d="M4 16V6a2 2 0 0 1 2-2h10" />
          </svg>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}

function Mini({ p, color }: { p: [number, number, number, number]; color: string }) {
  const d = curveD(p[0], p[1], p[2], p[3], (x, y) => [2 + x * 12, 13 - clamp(y, -0.2, 1.3) / 1.5 * 11]);
  return (
    <svg width="16" height="14" viewBox="0 0 16 14" aria-hidden>
      <path d={d} fill="none" stroke={color} strokeWidth="1.4" />
    </svg>
  );
}

function Graph({
  t,
  w,
  h,
  map,
  pts,
  d,
  onHandle,
}: {
  t: ReturnType<typeof kit>;
  w: number;
  h: number;
  map: (x: number, y: number) => [number, number];
  pts: [number, number, number, number];
  d: string;
  onHandle: (which: 0 | 1, x: number, y: number) => void;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const drag = useRef<0 | 1 | null>(null);
  const [x1, y1, x2, y2] = pts;
  const [ax, ay] = map(0, 0);
  const [bx, by] = map(1, 1);
  const [p1x, p1y] = map(x1, y1);
  const [p2x, p2y] = map(x2, y2);

  const at = (e: PE<SVGSVGElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r || drag.current === null) return;
    const x = (e.clientX - r.left) / (r.width || 1);
    const y = 1.55 - ((e.clientY - r.top) / (r.height || 1)) * 1.9;
    onHandle(drag.current, x, y);
  };

  const key = (which: 0 | 1) => (e: KE<SVGCircleElement>) => {
    const step = e.shiftKey ? 0.05 : 0.01;
    const dx = e.key === "ArrowRight" ? step : e.key === "ArrowLeft" ? -step : 0;
    const dy = e.key === "ArrowUp" ? step : e.key === "ArrowDown" ? -step : 0;
    if (!dx && !dy) return;
    e.preventDefault();
    onHandle(which, pts[which * 2] + dx, pts[which * 2 + 1] + dy);
  };

  return (
    <svg
      ref={ref}
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      style={{ flex: "none", background: t.sunken, borderRadius: 10, border: `1px solid ${t.line}`, touchAction: "none" }}
      onPointerMove={at}
      onPointerUp={() => (drag.current = null)}
    >
      {[0.25, 0.5, 0.75, 1].map((g) => {
        const [x] = map(g, 0);
        const [, y] = map(0, g);
        return (
          <g key={g} stroke={t.line} strokeWidth="1">
            {g <= 1 && <line x1={x} y1={0} x2={x} y2={h} />}
            {g <= 1 && y >= 0 && y <= h && <line x1={0} y1={y} x2={w} y2={y} />}
          </g>
        );
      })}
      <line x1={ax} y1={ay} x2={bx} y2={by} stroke={t.lineStrong} strokeDasharray="2 3" />
      <line x1={ax} y1={ay} x2={p1x} y2={p1y} stroke={t.accent} strokeOpacity="0.45" />
      <line x1={bx} y1={by} x2={p2x} y2={p2y} stroke={t.accent} strokeOpacity="0.45" />
      <path d={d} fill="none" stroke={t.accent} strokeWidth="2" />
      <circle cx={ax} cy={ay} r="3.2" fill="#fff" />
      <circle cx={bx} cy={by} r="3.2" fill="#fff" />
      {([0, 1] as const).map((which) => {
        const [cx, cy] = map(pts[which * 2], pts[which * 2 + 1]);
        return (
          <circle
            key={which}
            cx={cx}
            cy={cy}
            r="6"
            fill={t.accent}
            stroke="#fff"
            strokeWidth="1.5"
            style={{ cursor: "grab", filter: which === 0 ? `drop-shadow(0 0 5px ${t.accent})` : undefined }}
            tabIndex={0}
            role="slider"
            aria-label={which === 0 ? "First control point" : "Second control point"}
            aria-valuetext={`${pts[which * 2].toFixed(2)}, ${pts[which * 2 + 1].toFixed(2)}`}
            onPointerDown={(e) => {
              drag.current = which;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onKeyDown={key(which)}
          />
        );
      })}
    </svg>
  );
}

function Track({ t, kicker, f, hot }: { t: ReturnType<typeof kit>; kicker: string; f: number; hot: boolean }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "52px 1fr", alignItems: "center", gap: 6 }}>
      <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: hot ? t.accent : t.muted }}>{kicker}</span>
      <div style={{ position: "relative", height: 16 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 7, height: 2, background: hot ? t.accent : t.lineStrong, opacity: hot ? 0.85 : 1 }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 3, display: "flex", justifyContent: "space-between" }}>
          {Array.from({ length: 21 }).map((_, i) => (
            <span key={i} style={{ width: 1, height: i % 5 === 0 ? 10 : 6, background: t.lineStrong }} />
          ))}
        </div>
        <div
          style={{
            position: "absolute",
            top: 2,
            left: `calc(${f * 100}% - 6px)`,
            width: 12,
            height: 12,
            borderRadius: 99,
            background: hot ? "#fff" : t.ink2,
            boxShadow: hot ? `0 0 0 3px ${t.accentSoft}, 0 1px 4px rgba(0,0,0,0.45)` : "none",
          }}
        />
      </div>
    </div>
  );
}

function Dur({ t, value, onChange }: { t: ReturnType<typeof kit>; value: number; onChange: (n: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const min = 200;
  const max = 1600;
  const f = (value - min) / (max - min || 1);
  const move = (e: PE<HTMLDivElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const n = min + clamp((e.clientX - r.left) / (r.width || 1), 0, 1) * (max - min);
    onChange(Math.round(n / 50) * 50);
  };
  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label="Duration"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && move(e)}
      onKeyDown={(e) => {
        const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 50 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -50 : 0;
        if (!d) return;
        e.preventDefault();
        onChange(clamp(value + d, min, max));
      }}
      style={{ position: "relative", flex: 1, height: 18, cursor: "pointer", touchAction: "none" }}
    >
      <div style={{ position: "absolute", left: 0, right: 0, top: 8, height: 3, borderRadius: 2, background: t.lineStrong }} />
      <div style={{ position: "absolute", left: 0, top: 8, height: 3, width: `${f * 100}%`, borderRadius: 2, background: t.accent }} />
      <div style={{ position: "absolute", top: 3, left: `calc(${f * 100}% - 6px)`, width: 12, height: 12, borderRadius: 99, background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,0.45)" }} />
    </div>
  );
}
