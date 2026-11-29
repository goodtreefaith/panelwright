"use client";

// Conversion Funnel — single file, no dependencies besides React 18+.
// Copy this file into your app as components/conversion-funnel.tsx and render <ConversionFunnel />.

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

const STEPS = [
  { label: "Visited pricing", count: 24810 },
  { label: "Started signup", count: 9142 },
  { label: "Verified email", count: 6230 },
  { label: "Created workspace", count: 4180 },
  { label: "Invited a teammate", count: 1864 },
  { label: "Upgraded to paid", count: 742 },
];

export default function ConversionFunnel({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const top = STEPS[0].count;
  const bottom = STEPS[STEPS.length - 1].count;
  const overall = (bottom / top) * 100;

  return (
    <div
      style={{
        width: 352,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Signup funnel</div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "baseline", gap: 5 }}>
          <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-0.02em", color: t.accent, fontVariantNumeric: "tabular-nums" }}>
            {overall.toFixed(2)}%
          </span>
          <span style={{ fontSize: 10, color: t.muted }}>end-to-end</span>
        </div>
      </div>
      <div style={{ fontSize: 10.5, color: t.muted, marginTop: 2 }}>last 30 days · 24,810 entries</div>

      <div style={{ marginTop: 16, display: "grid", gap: 3 }}>
        {STEPS.map((s, i) => {
          const width = (s.count / top) * 100;
          const prevCount = i === 0 ? s.count : STEPS[i - 1].count;
          const drop = i === 0 ? 0 : ((prevCount - s.count) / prevCount) * 100;
          const shade = 1 - i * 0.13;
          return (
            <div key={s.label}>
              <div style={{ display: "flex", alignItems: "baseline", fontSize: 10.5, marginBottom: 3 }}>
                <span style={{ color: t.ink2 }}>{s.label}</span>
                <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.muted, fontSize: 10 }}>
                  {s.count.toLocaleString()}
                </span>
                {i > 0 && (
                  <span style={{ width: 44, textAlign: "right", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: drop > 50 ? t.bad : t.warn, fontSize: 9.5 }}>
                    −{drop.toFixed(1)}%
                  </span>
                )}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div
                  style={{
                    height: 26,
                    width: `${Math.max(width, 6)}%`,
                    background: `color-mix(in srgb, ${t.accent} ${shade * 100}%, ${t.panel})`,
                    borderRadius: 5,
                    display: "flex",
                    alignItems: "center",
                    paddingLeft: 8,
                    boxSizing: "border-box",
                    fontSize: 9.5,
                    color: i < 3 ? t.bg : t.ink,
                    fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
                    fontVariantNumeric: "tabular-nums",
                    transition: "width 0.3s ease",
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  {width >= 18 ? `${((s.count / top) * 100).toFixed(1)}%` : ""}
                </div>
                {width < 18 && (
                  <span style={{ fontSize: 9.5, color: t.ink2, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontVariantNumeric: "tabular-nums" }}>
                    {((s.count / top) * 100).toFixed(1)}%
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 14,
          paddingTop: 11,
          borderTop: `1px solid ${t.line}`,
          display: "flex",
          gap: 14,
          fontSize: 10.5,
          color: t.muted,
        }}
      >
        <span>
          Biggest drop:{" "}
          <b style={{ color: t.ink2, fontWeight: 550 }}>visited → signup</b>
        </span>
        <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.bad }}>
          −63.2%
        </span>
      </div>
    </div>
  );
}
