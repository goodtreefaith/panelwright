"use client";

// Conversion Funnel — single file, no dependencies besides React 18+.
// Copy this file into your app as components/conversion-funnel.tsx and render <ConversionFunnel />.

import { useState, type ReactNode } from "react";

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

const MODES = [
  { k: "step", label: "Step" },
  { k: "overall", label: "Overall" },
] as const;
type Mode = (typeof MODES)[number]["k"];

const STAGES = [
  { label: "Visited", n: 48210 },
  { label: "Signed up", n: 12480 },
  { label: "Activated", n: 6920 },
  { label: "Subscribed", n: 2140 },
];

export default function ConversionFunnel({
  theme = "dark",
  accent = { h: 343, s: 0.71, v: 1 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [mode, setMode] = useState<Mode>("step");
  const [hover, setHover] = useState<number | null>(null);

  const first = STAGES[0].n;
  const last = STAGES[STAGES.length - 1].n;
  const overall = (last / (first || 1)) * 100;
  const dropped = first - last;

  const W = 320;
  const H = 128;
  const barW = 28;
  const gap = (W - barW) / (STAGES.length - 1);
  const cx = (i: number) => barW / 2 + i * gap;
  const topY = (n: number) => H - Math.max(4, (n / (first || 1)) * (H - 2));

  const drops = STAGES.slice(1).map((s, i) => ({ from: STAGES[i].label, to: s.label, loss: (1 - s.n / (STAGES[i].n || 1)) * 100 }));
  const worst = drops.reduce((w, d) => (d.loss > w.loss ? d : w), drops[0]);

  return (
    <Card t={t}>
      <Head
        t={t}
        icon={<path d="M3 4h18l-7 8.5V19l-4 2v-8.5z" />}
        title="Trial funnel"
        right={<Seg t={t} opts={MODES} value={mode} onChange={setMode} />}
      />

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 14 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{overall.toFixed(2)}%</span>
        <span style={{ fontSize: 11, color: t.ink2 }}>end to end</span>
      </div>
      <div style={{ marginTop: 7, fontSize: 10.5, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{dropped.toLocaleString()} people dropped along the way</div>

      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block", marginTop: 14, overflow: "visible" }} role="img" aria-label="Funnel from visited to subscribed">
        <defs>
          <linearGradient id="cf-bar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={t.accent} />
            <stop offset="100%" stopColor={t.tint(0.7, t.dark ? 52 : 40)} />
          </linearGradient>
          {STAGES.slice(0, -1).map((_, i) => (
            <linearGradient key={i} id={`cf-rib-${i}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={t.accent} stopOpacity={t.dark ? 0.34 : 0.26} />
              <stop offset="100%" stopColor={t.accent} stopOpacity="0.04" />
            </linearGradient>
          ))}
        </defs>

        {/* ribbons */}
        {STAGES.slice(0, -1).map((s, i) => {
          const x0 = cx(i) + barW / 2;
          const x1 = cx(i + 1) - barW / 2;
          const y0 = topY(s.n);
          const y1 = topY(STAGES[i + 1].n);
          const m = (x0 + x1) / 2;
          return <path key={i} d={`M${x0},${y0} C${m},${y0} ${m},${y1} ${x1},${y1} L${x1},${H} L${x0},${H} Z`} fill={`url(#cf-rib-${i})`} opacity={hover === null || hover === i || hover === i + 1 ? 1 : 0.5} />;
        })}

        {/* ruler tracks + bars */}
        {STAGES.map((s, i) => {
          const x = cx(i) - barW / 2;
          const y = topY(s.n);
          const on = hover === i;
          return (
            <g key={s.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} style={{ cursor: "default" }}>
              {Array.from({ length: 22 }, (_, k) => (
                <line key={k} x1={x} x2={x + barW} y1={k * 6 + 0.5} y2={k * 6 + 0.5} stroke={t.lineStrong} strokeWidth="1" opacity={0.7} />
              ))}
              <rect x={x} y={y} width={barW} height={H - y} rx="5" fill="url(#cf-bar)" opacity={on || hover === null ? 1 : 0.55} style={{ filter: i === 0 || on ? `drop-shadow(0 0 7px ${t.tint(0.45)})` : "none" }} />
              <rect x={x - 6} y={0} width={barW + 12} height={H} fill="transparent" />
            </g>
          );
        })}
      </svg>

      <div style={{ display: "grid", gridTemplateColumns: `repeat(${STAGES.length}, 1fr)`, marginTop: 10, textAlign: "center" }}>
        {STAGES.map((s, i) => {
          const pct = mode === "step" ? (i === 0 ? 100 : (s.n / (STAGES[i - 1].n || 1)) * 100) : (s.n / (first || 1)) * 100;
          return (
            <div key={s.label} style={{ opacity: hover === null || hover === i ? 1 : 0.55, transition: "opacity .15s ease" }}>
              <div style={{ fontSize: 10.5, color: t.ink2 }}>{s.label}</div>
              <div style={{ marginTop: 5, fontSize: 12, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{s.n.toLocaleString()}</div>
              <div style={{ marginTop: 3, fontFamily: MONO, fontSize: 9.5, color: i === 0 ? t.muted : t.accent, fontVariantNumeric: "tabular-nums" }}>{pct.toFixed(1)}%</div>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 11, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontFamily: MONO, fontSize: 9.5, color: t.muted }}>
        <span>Biggest drop</span>
        <b style={{ color: t.accent, fontWeight: 600 }}>
          {worst.from} → {worst.to}
        </b>
        <span style={{ marginLeft: "auto" }}>
          <b style={{ color: t.bad, fontWeight: 600 }}>−{worst.loss.toFixed(1)}%</b>
        </span>
      </div>
    </Card>
  );
}
