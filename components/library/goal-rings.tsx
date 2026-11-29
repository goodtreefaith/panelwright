"use client";

// Goal Rings — single file, no dependencies besides React 18+.
// Copy this file into your app as components/goal-rings.tsx and render <GoalRings />.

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

const RINGS = [
  { label: "Revenue", pct: 82, color: "#0a6c86", value: "$41k / $50k" },
  { label: "New users", pct: 64, color: "#1b7f4c", value: "1,280 / 2,000" },
  { label: "Retention", pct: 91, color: "#9a6200", value: "91% / 90%" },
  { label: "NPS", pct: 47, color: "#b8322a", value: "47 / 100" },
];

export default function GoalRings({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const ringSize = 44;
  const offset = 9;

  return (
    <div
      style={{
        width: 320,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Q4 goals</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          62 days left
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 14 }}>
        {RINGS.map((r, i) => {
          const size = ringSize + 22;
          const stroke = 7;
          const rad = (size - stroke) / 2;
          const circ = 2 * Math.PI * rad;
          return (
            <div
              key={r.label}
              style={{
                border: `1px solid ${t.line}`,
                borderRadius: 10,
                padding: "11px 10px",
                background: t.panel,
                display: "flex",
                alignItems: "center",
                gap: 9,
              }}
            >
              <svg width={size} height={size} style={{ flexShrink: 0, transform: "rotate(-90deg)" }}>
                <circle cx={size / 2} cy={size / 2} r={rad} fill="none" stroke={t.line} strokeWidth={stroke} />
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={rad}
                  fill="none"
                  stroke={r.color}
                  strokeWidth={stroke}
                  strokeLinecap="round"
                  strokeDasharray={`${(circ * r.pct) / 100} ${circ}`}
                  style={{ transition: "stroke-dasharray 0.7s cubic-bezier(.2,.9,.2,1)" }}
                />
              </svg>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  {r.label}
                </div>
                <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>
                  {r.pct}%
                </div>
                <div style={{ fontSize: 9, color: t.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {r.value}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
