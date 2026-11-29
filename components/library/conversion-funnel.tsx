"use client";

// Conversion Funnel — single file, no dependencies besides React 18+.
// Copy this file into your app as components/conversion-funnel.tsx and render <ConversionFunnel />.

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
                <span style={{ marginLeft: "auto", fontFamily: "ui-monospace, monospace", color: t.muted, fontSize: 10 }}>
                  {s.count.toLocaleString()}
                </span>
                {i > 0 && (
                  <span style={{ width: 44, textAlign: "right", fontFamily: "ui-monospace, monospace", color: drop > 50 ? t.bad : t.warn, fontSize: 9.5 }}>
                    −{drop.toFixed(1)}%
                  </span>
                )}
              </div>
              <div
                style={{
                  height: 26,
                  width: `${Math.max(width, 6)}%`,
                  background: `color-mix(in srgb, ${t.accent} ${shade * 100}%, ${t.panel})`,
                  borderRadius: 5,
                  display: "flex",
                  alignItems: "center",
                  paddingLeft: 8,
                  fontSize: 9.5,
                  color: i < 3 ? "#fff" : t.ink,
                  fontFamily: "ui-monospace, monospace",
                  transition: "width 0.3s ease",
                  overflow: "hidden",
                  whiteSpace: "nowrap",
                }}
              >
                {(s.count / top * 100).toFixed(1)}%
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
        <span style={{ marginLeft: "auto", fontFamily: "ui-monospace, monospace", color: t.bad }}>
          −63.2%
        </span>
      </div>
    </div>
  );
}
