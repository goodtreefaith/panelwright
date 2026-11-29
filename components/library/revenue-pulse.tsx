"use client";

// Revenue Pulse — single file, no dependencies besides React 18+.
// Copy this file into your app as components/revenue-pulse.tsx and render <RevenuePulse />.

import { useMemo, useState, type ReactNode } from "react";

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
    accentGlow: `0 0 20px hsl(${a.h} ${a.s * 100}% 62% / 0.33)`,
    tint: (alpha: number, l = dark ? 66 : 46) => `hsl(${a.h} ${a.s * 100}% ${l}% / ${alpha})`,
    ok: dark ? "#3ddc97" : "#12855a",
    warn: dark ? "#f0b354" : "#a86a10",
    bad: dark ? "#f2705f" : "#bf4132",
  };
}
type Kit = ReturnType<typeof kit>;

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

function Card({ t, w = 352, children }: { t: Kit; w?: number; children: ReactNode }) {
  return (
    <div
      style={{
        width: w,
        background: t.dark
          ? `radial-gradient(120% 80% at 50% -20%, ${t.tint(0.08)}, transparent 60%), radial-gradient(110% 45% at 50% 125%, ${t.tint(0.1)}, transparent 70%), ${t.bg}`
          : t.bg,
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
      {children}
    </div>
  );
}

function Head({ t, icon, title, right }: { t: Kit; icon: ReactNode; title: string; right?: ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {icon}
      </svg>
      <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>{title}</span>
      {right && <div style={{ marginLeft: "auto" }}>{right}</div>}
    </div>
  );
}

function Seg<K extends string>({ t, opts, value, onChange }: { t: Kit; opts: readonly { k: K; label: string }[]; value: K; onChange: (k: K) => void }) {
  return (
    <div style={{ display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
      {opts.map((o) => (
        <button
          key={o.k}
          onClick={() => onChange(o.k)}
          aria-pressed={value === o.k}
          style={{
            border: 0,
            borderRadius: 5,
            padding: "3px 7px",
            font: "inherit",
            fontSize: 9.5,
            cursor: "pointer",
            background: value === o.k ? t.raised : "transparent",
            color: value === o.k ? t.ink : t.muted,
            boxShadow: value === o.k ? `0 1px 0 ${t.lineStrong}` : "none",
            transition: "background .14s ease, color .14s ease",
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const RANGES = [
  { k: "7", label: "7D" },
  { k: "30", label: "30D" },
  { k: "90", label: "90D" },
] as const;
type Range = (typeof RANGES)[number]["k"];

// Daily net revenue for 180 days, deterministic.
const DAILY: number[] = (() => {
  let s = 7311;
  const out: number[] = [];
  for (let i = 0; i < 180; i++) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const r = s / 4294967296;
    out.push(3600 + i * 8.4 + Math.sin(i / 2.6) * 380 + Math.sin(i / 9) * 520 + (r - 0.5) * 520);
  }
  return out;
})();

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const TODAY = new Date(2026, 10, 28);
function dayLabel(back: number) {
  const d = new Date(TODAY.getTime() - back * 86400000);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

function curve(pts: [number, number][]) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2;
    d += ` C${mx},${y0} ${mx},${y1} ${x1},${y1}`;
  }
  return d;
}

export default function RevenuePulse({
  theme = "dark",
  accent = { h: 152, s: 0.68, v: 0.8 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [range, setRange] = useState<Range>("30");
  const [hover, setHover] = useState<number | null>(null);

  const n = Number(range);
  const cur = useMemo(() => DAILY.slice(DAILY.length - n), [n]);
  const prev = useMemo(() => DAILY.slice(DAILY.length - 2 * n, DAILY.length - n), [n]);
  const total = Math.round(cur.reduce((a, b) => a + b, 0));
  const prevTotal = prev.reduce((a, b) => a + b, 0);
  const delta = (total / (prevTotal || 1) - 1) * 100;
  const best = cur.reduce((bi, v, i) => (v > cur[bi] ? i : bi), 0);

  const W = 320;
  const H = 96;
  const lo = Math.min(...cur);
  const hi = Math.max(...cur);
  const span = hi - lo || 1;
  const pts: [number, number][] = cur.map((v, i) => [(i / (n - 1 || 1)) * W, 8 + (1 - (v - lo) / span) * (H - 22)]);
  const line = curve(pts);
  const shown = hover ?? n - 1;
  const [hx, hy] = pts[shown];

  const ticks = Math.min(n, 60);

  return (
    <Card t={t}>
      <Head
        t={t}
        icon={
          <>
            <circle cx="12" cy="12" r="9" />
            <path d="M14.5 9.2c-.4-.8-1.4-1.2-2.5-1.2-1.4 0-2.5.7-2.5 1.8 0 2.5 5 1.3 5 3.9 0 1.1-1.1 1.8-2.5 1.8-1.2 0-2.2-.5-2.6-1.4M12 6.5V8m0 8v1.5" />
          </>
        }
        title="Net revenue"
        right={<Seg t={t} opts={RANGES} value={range} onChange={(k) => { setRange(k); setHover(null); }} />}
      />

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 14 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
          ${total.toLocaleString()}
        </span>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: "3px 7px",
            borderRadius: 7,
            fontFamily: MONO,
            fontSize: 10,
            fontWeight: 600,
            color: delta >= 0 ? t.ok : t.bad,
            background: delta >= 0 ? (t.dark ? "rgba(61,220,151,0.12)" : "rgba(18,133,90,0.1)") : t.dark ? "rgba(242,112,95,0.12)" : "rgba(191,65,50,0.1)",
            border: `1px solid ${delta >= 0 ? (t.dark ? "rgba(61,220,151,0.28)" : "rgba(18,133,90,0.25)") : t.dark ? "rgba(242,112,95,0.28)" : "rgba(191,65,50,0.25)"}`,
          }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d={delta >= 0 ? "M3 17l6-6 4 4 8-8M15 7h6v6" : "M3 7l6 6 4-4 8 8M15 17h6v-6"} />
          </svg>
          {delta >= 0 ? "+" : ""}
          {delta.toFixed(1)}%
        </span>
      </div>
      <div style={{ marginTop: 7, fontSize: 10.5, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums", height: 14 }}>
        {hover === null ? (
          <>vs the previous {n} days</>
        ) : (
          <>
            <span style={{ color: t.ink2 }}>{dayLabel(n - 1 - hover)}</span> · <span style={{ color: t.accent }}>${Math.round(cur[hover]).toLocaleString()}</span> · prev ${Math.round(prev[hover]).toLocaleString()}
          </>
        )}
      </div>

      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ display: "block", marginTop: 10, overflow: "visible", cursor: "crosshair" }}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - r.left) / (r.width || 1)) * W;
          setHover(Math.max(0, Math.min(n - 1, Math.round((x / W) * (n - 1)))));
        }}
        onMouseLeave={() => setHover(null)}
        role="img"
        aria-label={`Net revenue, last ${n} days`}
      >
        <defs>
          <linearGradient id="rp-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={t.accent} stopOpacity={t.dark ? 0.38 : 0.28} />
            <stop offset="100%" stopColor={t.accent} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${line} L${W},${H} L0,${H} Z`} fill="url(#rp-fill)" />
        <path d={line} fill="none" stroke={t.accent} strokeWidth="1.8" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 5px ${t.tint(0.5)})` }} />
        {hover !== null && <line x1={hx} x2={hx} y1={0} y2={H} stroke={t.lineStrong} strokeDasharray="2 3" />}
        <circle cx={hx} cy={hy} r="3.4" fill={t.bg} stroke={t.accent} strokeWidth="1.8" style={{ filter: `drop-shadow(0 0 5px ${t.tint(0.7)})` }} />
      </svg>

      {/* tick ruler */}
      <svg width={W} height="8" style={{ display: "block", marginTop: 4 }} aria-hidden>
        {Array.from({ length: ticks }, (_, i) => {
          const major = i % 5 === 0;
          return <line key={i} x1={(i / (ticks - 1 || 1)) * (W - 1) + 0.5} x2={(i / (ticks - 1 || 1)) * (W - 1) + 0.5} y1={major ? 0 : 3} y2={8} stroke={t.lineStrong} strokeWidth="1" />;
        })}
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5, fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", color: t.muted }}>
        <span>{dayLabel(n - 1)}</span>
        <span>{dayLabel(Math.floor((n - 1) / 2))}</span>
        <span>Today</span>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 11, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontFamily: MONO, fontSize: 9.5, color: t.muted }}>
        <span>Avg/day</span>
        <b style={{ color: t.ink, fontWeight: 600 }}>${Math.round(total / n).toLocaleString()}</b>
        <span style={{ marginLeft: "auto" }}>Best</span>
        <b style={{ color: t.accent, fontWeight: 600 }}>
          {dayLabel(n - 1 - best)} · ${Math.round(cur[best]).toLocaleString()}
        </b>
      </div>
    </Card>
  );
}
