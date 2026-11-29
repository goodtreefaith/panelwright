"use client";

// Error Budget — single file, no dependencies besides React 18+.
// Copy this file into your app as components/error-budget.tsx and render <ErrorBudget />.

import { useMemo, useState } from "react";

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

const SLOS = [99, 99.9, 99.95] as const;
const DAY = 19;
const WINDOW = 30;
const WINDOW_MIN = WINDOW * 24 * 60;

function mins(n: number) {
  if (n >= 60) {
    const h = Math.floor(n / 60);
    const m = Math.round(n % 60);
    return m ? `${h}h ${m}m` : `${h}h`;
  }
  return `${Math.max(0, Math.round(n))} min`;
}

export default function ErrorBudget({
  theme = "dark",
  accent = { h: 145, s: 0.54, v: 0.79 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [slo, setSlo] = useState<(typeof SLOS)[number]>(99.9);
  const [outage, setOutage] = useState(0);
  const budget = WINDOW_MIN * (1 - slo / 100);
  const baseLeft = budget * 0.5;
  const left = Math.max(0, baseLeft - outage);
  const leftPct = (left / (budget || 1)) * 100;
  const burn = 0.7;
  const daysLeft = WINDOW - DAY;
  const endPct = Math.max(0, leftPct - burn * (daysLeft / WINDOW) * 100);
  const runsOut = left <= 0 ? "Today" : endPct > 1 ? "After reset" : `Day ${DAY + Math.max(1, Math.round(daysLeft * (leftPct / (leftPct - endPct || 1))))}`;

  const chart = useMemo(() => {
    const w = 300;
    const h = 112;
    const pad = 8;
    const x = (day: number) => pad + ((day - 1) / (WINDOW - 1)) * (w - pad * 2);
    const y = (pct: number) => 8 + (1 - pct / 100) * (h - 22);
    const burned: number[] = [];
    for (let d = 1; d <= DAY; d += 1) {
      const ideal = 100 - ((d - 1) / (WINDOW - 1)) * 100;
      const eased = 100 - (100 - leftPct) * Math.pow((d - 1) / (DAY - 1 || 1), 0.85);
      burned.push(Math.min(ideal + 18, eased));
    }
    burned[0] = 100;
    burned[DAY - 1] = leftPct;
    const solid = burned.map((p, i) => `${i === 0 ? "M" : "L"} ${x(i + 1).toFixed(1)} ${y(p).toFixed(1)}`).join(" ");
    const area = `${solid} L ${x(DAY).toFixed(1)} ${y(0).toFixed(1)} L ${x(1).toFixed(1)} ${y(0).toFixed(1)} Z`;
    const forecast = `M ${x(DAY).toFixed(1)} ${y(leftPct).toFixed(1)} L ${x(WINDOW).toFixed(1)} ${y(endPct).toFixed(1)}`;
    const ideal = `M ${x(1).toFixed(1)} ${y(100).toFixed(1)} L ${x(WINDOW).toFixed(1)} ${y(0).toFixed(1)}`;
    return { w, h, solid, area, forecast, ideal, x, y, leftPct };
  }, [leftPct, endPct]);

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 15,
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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 70% at 50% 110%, ${t.accent}16, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="12" cy="13" r="7" />
          <path d="M12 10v4l2 1M9 4h6" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em", fontFamily: MONO }}>checkout-api</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
          {SLOS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setSlo(s);
                setOutage(0);
              }}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 6px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: slo === s ? t.raised : "transparent",
                color: slo === s ? t.ink : t.muted,
                boxShadow: slo === s ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {s}%
            </button>
          ))}
        </div>
      </div>
      <div style={{ position: "relative", marginTop: 3, fontSize: 11, color: t.muted }}>Availability SLO · day {DAY} of {WINDOW}</div>

      <div style={{ position: "relative", marginTop: 8, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{Math.round(leftPct)}%</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>of the budget left</span>
      </div>
      <div style={{ position: "relative", marginTop: 4, display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: leftPct >= 35 ? t.ok : t.warn }}>
        <span style={{ width: 6, height: 6, borderRadius: 99, background: "currentColor" }} />
        {leftPct >= 35 ? "Healthy, ahead of the ideal line" : "Burning faster than the ideal line"}
      </div>

      <svg width="100%" viewBox={`0 0 ${chart.w} ${chart.h}`} style={{ position: "relative", marginTop: 6 }} role="img" aria-label="Budget remaining">
        <path d={chart.area} fill={t.accent} opacity="0.22" />
        <path d={chart.ideal} fill="none" stroke={t.muted} strokeWidth="1" strokeDasharray="3 4" />
        <path d={chart.solid} fill="none" stroke={t.accent} strokeWidth="2" />
        <path d={chart.forecast} fill="none" stroke={t.accent} strokeWidth="1.6" strokeDasharray="2 3" opacity="0.7" />
        <circle cx={chart.x(DAY)} cy={chart.y(chart.leftPct)} r="4.5" fill={t.bg} stroke={t.accent} strokeWidth="2" style={{ filter: `drop-shadow(0 0 4px ${t.accent})` }} />
        <text x="4" y="14" fill={t.muted} fontSize="8" fontFamily={MONO}>100%</text>
        <text x="4" y={chart.h - 16} fill={t.muted} fontSize="8" fontFamily={MONO}>0%</text>
        <text x={chart.x(1)} y={chart.h - 2} fill={t.muted} fontSize="8" fontFamily={MONO}>day 1</text>
        <text x={chart.x(DAY)} y={chart.h - 2} textAnchor="middle" fill={t.ink} fontSize="8" fontFamily={MONO}>today</text>
        <text x={chart.x(WINDOW)} y={chart.h - 2} textAnchor="end" fill={t.muted} fontSize="8" fontFamily={MONO}>day 30</text>
      </svg>
      <div style={{ position: "relative", fontSize: 10.5, color: t.muted }}>
        <span style={{ borderTop: `1px dashed ${t.muted}`, display: "inline-block", width: 16, marginRight: 6, transform: "translateY(-3px)" }} />
        ideal burn, budget lasts the window
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
        {[
          ["BUDGET", mins(budget)],
          ["BURN · 24 H", `${burn}×`],
          ["RUNS OUT", runsOut],
        ].map(([k, v]) => (
          <div key={k}>
            <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted }}>{k}</div>
            <div style={{ marginTop: 3, fontSize: 14, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>{v}</div>
          </div>
        ))}
      </div>

      <div style={{ position: "relative", marginTop: 12, fontSize: 11.5, color: t.ink2 }}>What if today had an outage of</div>
      <div style={{ position: "relative", marginTop: 6, display: "flex", gap: 6 }}>
        {[5, 30, 120].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setOutage(m)}
            style={{
              flex: 1,
              height: 30,
              borderRadius: 8,
              border: `1px solid ${outage === m ? t.accent : t.line}`,
              background: outage === m ? t.accentSoft : "transparent",
              color: outage === m ? t.accent : t.ink,
              font: "inherit",
              fontSize: 12,
              cursor: "pointer",
            }}
          >
            + {m >= 60 ? `${m / 60} h` : `${m} min`}
          </button>
        ))}
      </div>
      <div style={{ position: "relative", marginTop: 8, fontSize: 10.5, color: t.muted }}>
        Your data stays as it is; this only adds minutes to today.
      </div>
    </div>
  );
}
