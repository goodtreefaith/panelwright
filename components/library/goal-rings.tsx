"use client";

// Goal Rings — single file, no dependencies besides React 18+.
// Copy this file into your app as components/goal-rings.tsx and render <GoalRings />.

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

const RINGS = [
  { label: "Revenue", pct: 82, color: "#4b5bd6", value: "$41k / $50k" },
  { label: "New users", pct: 64, color: "#1f8a5b", value: "1,280 / 2,000" },
  { label: "Retention", pct: 91, color: "#b8791a", value: "91% / 90%" },
  { label: "NPS", pct: 47, color: "#c0453a", value: "47 / 100" },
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
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: "ui-monospace, monospace" }}>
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
                <div style={{ fontSize: 10, color: t.muted, fontFamily: "ui-monospace, monospace", textTransform: "uppercase", letterSpacing: "0.06em" }}>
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
