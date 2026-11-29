"use client";

// Cohort Retention — single file, no dependencies besides React 18+.
// Copy this file into your app as components/cohort-retention.tsx and render <CohortRetention />.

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

const UNITS = [
  { k: "pct", label: "Percent" },
  { k: "users", label: "Users" },
] as const;
type Unit = (typeof UNITS)[number]["k"];

const COHORTS: { label: string; people: number; r: number[] }[] = [
  { label: "Sep 29", people: 1800, r: [100, 59.4, 51.6, 44.9, 39.1, 34.1, 29.8, 26.2] },
  { label: "Oct 6", people: 2231, r: [100, 63.8, 55.4, 48.2, 42.0, 36.7, 32.1] },
  { label: "Oct 13", people: 2662, r: [100, 68.2, 59.2, 51.5, 44.9, 39.2] },
  { label: "Oct 20", people: 2193, r: [100, 60.5, 52.5, 45.7, 39.8] },
  { label: "Oct 27", people: 2624, r: [100, 64.9, 56.4, 49.0] },
  { label: "Nov 3", people: 2155, r: [100, 69.3, 60.2] },
  { label: "Nov 10", people: 2586, r: [100, 61.6] },
  { label: "Nov 17", people: 2117, r: [100] },
];
const WEEKS = 8;

export default function CohortRetention({
  theme = "dark",
  accent = { h: 192, s: 0.79, v: 0.92 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [unit, setUnit] = useState<Unit>("pct");
  const [col, setCol] = useState(4);
  const [hov, setHov] = useState<{ r: number; c: number } | null>(null);

  const avg = (c: number) => {
    const vals = COHORTS.filter((x) => x.r.length > c).map((x) => x.r[c]);
    return vals.reduce((a, b) => a + b, 0) / (vals.length || 1);
  };
  const focusCol = hov ? hov.c : col;
  const headline = avg(focusCol);
  const n = COHORTS.filter((x) => x.r.length > focusCol).length;

  const grid = "36px 34px repeat(8, 1fr)";
  const micro = { fontFamily: MONO, fontSize: 8, letterSpacing: "0.1em", textTransform: "uppercase" as const };

  return (
    <Card t={t} w={380}>
      <Head
        t={t}
        icon={
          <>
            <rect x="3.5" y="3.5" width="7" height="7" rx="1.6" />
            <rect x="13.5" y="3.5" width="7" height="7" rx="1.6" />
            <rect x="3.5" y="13.5" width="7" height="7" rx="1.6" />
            <rect x="13.5" y="13.5" width="7" height="7" rx="1.6" />
          </>
        }
        title="Weekly retention"
        right={<Seg t={t} opts={UNITS} value={unit} onChange={setUnit} />}
      />

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 14 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{headline.toFixed(1)}%</span>
        <span style={{ fontSize: 11, color: t.ink2 }}>still active in W{focusCol}</span>
      </div>
      <div style={{ marginTop: 7, fontSize: 10.5, color: t.muted, fontFamily: MONO }}>Average across {n} cohorts</div>

      {/* grid */}
      <div style={{ marginTop: 14 }} onMouseLeave={() => setHov(null)}>
        <div style={{ display: "grid", gridTemplateColumns: grid, columnGap: 3, alignItems: "center", marginBottom: 5 }}>
          <span style={{ ...micro, color: t.muted }}>Cohort</span>
          <span style={{ ...micro, color: t.muted }}>People</span>
          {Array.from({ length: WEEKS }, (_, c) => (
            <button
              key={c}
              onClick={() => setCol(c)}
              aria-pressed={focusCol === c}
              style={{ ...micro, border: 0, background: "transparent", padding: 0, cursor: "pointer", textAlign: "center", color: focusCol === c ? t.ink : t.muted, fontWeight: focusCol === c ? 700 : 400 }}
            >
              W{c}
            </button>
          ))}
        </div>

        {COHORTS.map((row, ri) => (
          <div key={row.label} style={{ display: "grid", gridTemplateColumns: grid, columnGap: 3, alignItems: "center", marginBottom: 3 }}>
            <span style={{ fontSize: 9.5, color: hov?.r === ri ? t.ink : t.ink2, fontWeight: 500 }}>{row.label}</span>
            <span style={{ fontFamily: MONO, fontSize: 9, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{row.people.toLocaleString()}</span>
            {Array.from({ length: WEEKS }, (_, c) => {
              const v = row.r[c];
              if (v === undefined)
                return (
                  <span key={c} style={{ textAlign: "center", fontFamily: MONO, fontSize: 9, color: t.muted, opacity: 0.55 }}>
                    —
                  </span>
                );
              const shown = unit === "pct" ? (v === 100 ? "100" : v.toFixed(1)) : Math.round((v / 100) * row.people).toLocaleString();
              const intensity = c === 0 ? 1 : 0.2 + (v / 100) * 0.62;
              const isHov = hov?.r === ri && hov.c === c;
              const inCross = hov !== null && (hov.r === ri || hov.c === c);
              return (
                <button
                  key={c}
                  onMouseEnter={() => setHov({ r: ri, c })}
                  onFocus={() => setHov({ r: ri, c })}
                  onBlur={() => setHov(null)}
                  aria-label={`${row.label}, week ${c}: ${v}% retained`}
                  style={{
                    height: 17,
                    border: 0,
                    padding: 0,
                    borderRadius: 4,
                    cursor: "default",
                    fontFamily: MONO,
                    fontSize: 8.5,
                    fontWeight: 700,
                    fontVariantNumeric: "tabular-nums",
                    color: c === 0 ? (t.dark ? "#0a0a0a" : "#ffffff") : t.ink,
                    background: c === 0 ? t.accent : t.tint(intensity * (t.dark ? 0.55 : 0.5), t.dark ? 52 : 46),
                    opacity: hov === null || inCross ? 1 : 0.55,
                    boxShadow: isHov ? `0 0 0 1px ${t.accent}, ${t.accentGlow}` : c === 0 ? "inset 0 1px 0 rgba(255,255,255,0.25)" : "none",
                    transition: "opacity .12s ease",
                  }}
                >
                  {shown}
                </button>
              );
            })}
          </div>
        ))}

        <div style={{ display: "grid", gridTemplateColumns: grid, columnGap: 3, alignItems: "center", marginTop: 8, paddingTop: 8, borderTop: `1px solid ${t.line}` }}>
          <span style={{ ...micro, color: t.muted, gridColumn: "1 / span 2" }}>Average</span>
          {Array.from({ length: WEEKS }, (_, c) => (
            <span key={c} style={{ textAlign: "center", fontFamily: MONO, fontSize: 9, fontVariantNumeric: "tabular-nums", color: focusCol === c ? t.accent : t.muted, fontWeight: focusCol === c ? 700 : 400 }}>
              {Math.round(avg(c))}%
            </span>
          ))}
        </div>
      </div>
    </Card>
  );
}
