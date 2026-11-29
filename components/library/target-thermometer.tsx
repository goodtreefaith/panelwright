"use client";

// Target Thermometer — single file, no dependencies besides React 18+.
// Copy this file into your app as components/target-thermometer.tsx and render <TargetThermometer />.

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

export default function TargetThermometer({
  theme = "light",
  value = 78,
  target = 100,
}: {
  theme?: "light" | "dark";
  value?: number;
  target?: number;
}) {
  const t = THEME[theme];
  const pct = Math.min(100, (value / target) * 100);
  const onTrack = pct >= 70;
  const color = pct >= 100 ? t.ok : onTrack ? t.warn : t.bad;

  const h = 168;
  const w = 26;
  const fillH = (pct / 100) * (h - 26);

  return (
    <div
      style={{
        width: 310,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
        display: "flex",
        gap: 16,
        alignItems: "center",
      }}
    >
      <div style={{ position: "relative", flexShrink: 0 }}>
        <svg width={w + 12} height={h}>
          {/* bulb */}
          <circle cx={(w + 12) / 2} cy={h - 16} r="16" fill={color} opacity="0.92" />
          <circle cx={(w + 12) / 2} cy={h - 16} r="9" fill={t.bg} opacity="0.22" />
          {/* tube */}
          <rect x={1} y="8" width={w} height={h - 32} rx={w / 2} fill={t.panel} stroke={t.line} />
          <rect
            x={1}
            y={h - 20 - fillH}
            width={w}
            height={fillH + 12}
            rx={w / 2}
            fill={color}
            style={{ transition: "y .6s cubic-bezier(.2,.9,.2,1), height .6s cubic-bezier(.2,.9,.2,1)" }}
          />
          {/* scale ticks */}
          {[0, 25, 50, 75, 100].map((p) => {
            const y = 8 + (1 - p / 100) * (h - 46);
            return (
              <g key={p}>
                <line x1={w + 4} y1={y} x2={w + 10} y2={y} stroke={t.line} />
                <text
                  x={w + 13}
                  y={y + 3}
                  fontSize="7.5"
                  fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'
                  fill={t.muted}
                >
                  {p}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.12em", color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          Quarterly target
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 5, marginTop: 3 }}>
          <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.035em", fontVariantNumeric: "tabular-nums" }}>
            {value}
          </span>
          <span style={{ fontSize: 12, color: t.muted }}>/ {target}</span>
        </div>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            marginTop: 6,
            fontSize: 9.5,
            fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
            color,
            border: `1px solid ${color}55`,
            background: `${color}12`,
            borderRadius: 4,
            padding: "2px 6px",
          }}
        >
          {onTrack ? "on track" : "behind pace"} · {pct.toFixed(0)}%
        </div>

        <div style={{ marginTop: 14, display: "grid", gap: 6, fontSize: 10.5 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: t.muted }}>Closed</span>
            <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.ink2 }}>{value}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: t.muted }}>Remaining</span>
            <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.ink2 }}>{Math.max(0, target - value)}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: t.muted }}>Days left</span>
            <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.ink2 }}>23</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: t.muted }}>Needed / day</span>
            <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.ink2 }}>
              {((target - value) / 23).toFixed(1)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
