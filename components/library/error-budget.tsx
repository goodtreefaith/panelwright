"use client";

// Error Budget — single file, no dependencies besides React 18+.
// Copy this file into your app as components/error-budget.tsx and render <ErrorBudget />.

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f7f6f3", ink: "#141312", ink2: "#4a4741",
    muted: "#8a857c", line: "#e4e0d8", accent: "#4b5bd6", ok: "#1f8a5b",
    warn: "#b8791a", bad: "#c0453a",
  },
  dark: {
    bg: "#171716", panel: "#201f1e", ink: "#f4f2ed", ink2: "#c4c0b8",
    muted: "#8a857c", line: "#2e2c29", accent: "#8b95ff", ok: "#4ecf9a",
    warn: "#e0ac54", bad: "#f07d70",
  },
};

const MONO = "ui-monospace, monospace";
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

const SLO = 99.9;
const WINDOW_MIN = 43200; // 30 days
const BUDGET_MIN = WINDOW_MIN * (1 - SLO / 100); // 43.2 minutes
const CONSUMED_PCT = 62;

type Alert = { at: number; label: string; burn: string };

const ALERTS: Alert[] = [
  { at: 50, label: "Page owner", burn: "2× burn" },
  { at: 75, label: "Freeze deploys", burn: "6× burn" },
  { at: 100, label: "SLO breached", burn: "14.4× burn" },
];

export default function ErrorBudget({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];

  const remaining = BUDGET_MIN * (1 - CONSUMED_PCT / 100);
  const barColor = CONSUMED_PCT >= 75 ? t.bad : CONSUMED_PCT >= 50 ? t.warn : t.ok;
  const burn = 1.4;
  const daysLeft = 11;
  // burn 1.0× spends exactly 100% of the budget over the 30-day window
  const projected = Math.round(CONSUMED_PCT + burn * (daysLeft / 30) * 100);

  const label = { fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase" as const, fontFamily: MONO, color: t.muted };

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>Error budget</span>
        <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, border: `1px solid ${t.line}`, borderRadius: 4, padding: "1px 5px" }}>
          checkout-api · {SLO}%
        </span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted }}>30d rolling</span>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 14 }}>
        <span style={{ fontSize: 34, fontWeight: 600, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums", color: barColor }}>
          {CONSUMED_PCT}%
        </span>
        <span style={{ fontSize: 11.5, color: t.muted }}>consumed</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
          {remaining.toFixed(1)}m of {BUDGET_MIN.toFixed(1)}m left
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 14, marginBottom: 26 }}>
        <div style={{ height: 12, borderRadius: 999, background: t.panel, border: `1px solid ${t.line}`, overflow: "hidden" }}>
          <div style={{ width: `${CONSUMED_PCT}%`, height: "100%", background: barColor, borderRadius: 999 }} />
        </div>
        {ALERTS.slice(0, 2).map((a) => (
          <div key={a.at} style={{ position: "absolute", left: `${a.at}%`, top: -4, height: 20, borderLeft: `1.5px dashed ${t.muted}` }}>
            <span
              style={{
                position: "absolute",
                top: 22,
                left: 0,
                transform: "translateX(-50%)",
                fontFamily: MONO,
                fontSize: 9,
                color: t.muted,
                whiteSpace: "nowrap",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {a.at}%
            </span>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, paddingTop: 12, borderTop: `1px solid ${t.line}` }}>
        <div>
          <div style={label}>Burn rate</div>
          <div style={{ fontFamily: MONO, fontSize: 15, fontWeight: 600, marginTop: 3, color: burn > 1 ? t.warn : t.ok, fontVariantNumeric: "tabular-nums" }}>
            {burn.toFixed(1)}×
          </div>
        </div>
        <div>
          <div style={label}>Days left</div>
          <div style={{ fontFamily: MONO, fontSize: 15, fontWeight: 600, marginTop: 3, fontVariantNumeric: "tabular-nums" }}>{daysLeft}</div>
        </div>
        <div>
          <div style={label}>Projected</div>
          <div style={{ fontFamily: MONO, fontSize: 15, fontWeight: 600, marginTop: 3, color: projected >= 100 ? t.bad : t.ink, fontVariantNumeric: "tabular-nums" }}>
            {projected}%
          </div>
        </div>
      </div>

      <div style={{ ...label, marginTop: 14, marginBottom: 4 }}>Alert thresholds</div>
      {ALERTS.map((a) => {
        const hit = CONSUMED_PCT >= a.at;
        return (
          <div
            key={a.at}
            style={{ display: "grid", gridTemplateColumns: "10px 1fr auto auto", alignItems: "center", gap: 8, padding: "6px 0", borderTop: `1px solid ${t.line}` }}
          >
            <span style={{ width: 7, height: 7, borderRadius: 999, background: hit ? t.bad : t.line }} />
            <span style={{ fontSize: 11.5, color: hit ? t.ink : t.ink2 }}>{a.label}</span>
            <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>{a.burn}</span>
            <span style={{ fontFamily: MONO, fontSize: 10, color: t.ink2, fontVariantNumeric: "tabular-nums", width: 32, textAlign: "right" }}>{a.at}%</span>
          </div>
        );
      })}
    </div>
  );
}
