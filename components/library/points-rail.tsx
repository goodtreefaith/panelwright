"use client";

// Points Rail — single file, no dependencies besides React 18+.
// Copy this file into your app as components/points-rail.tsx and render <PointsRail />.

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

const MILESTONES = [
  { label: "First post", pts: 50, done: true, note: "Nov 2" },
  { label: "Refer a friend", pts: 150, done: true, note: "Nov 9" },
  { label: "5-day streak", pts: 300, done: true, note: "Nov 18" },
  { label: "Publish a template", pts: 500, done: false, note: "next" },
  { label: "1k followers", pts: 800, done: false, note: "" },
  { label: "Top contributor", pts: 1500, done: false, note: "" },
];

export default function PointsRail({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const earned = MILESTONES.filter((m) => m.done).reduce((a, m) => a + m.pts, 0);
  const total = MILESTONES.reduce((a, m) => a + m.pts, 0);
  const lastDone = MILESTONES.filter((m) => m.done).length;
  const lineH = 30;

  return (
    <div
      style={{
        width: 316,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Points</div>
        <span style={{ marginLeft: "auto", fontFamily: "ui-monospace, monospace", fontSize: 12, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
          {earned.toLocaleString()}
          <span style={{ color: t.muted, fontWeight: 400 }}> / {total.toLocaleString()}</span>
        </span>
      </div>

      <div style={{ height: 4, borderRadius: 999, background: t.panel, marginTop: 7, overflow: "hidden" }}>
        <div
          style={{
            width: `${(earned / total) * 100}%`,
            height: "100%",
            borderRadius: 999,
            background: `linear-gradient(90deg, ${t.accent}, ${t.ok})`,
          }}
        />
      </div>

      <div style={{ marginTop: 15, position: "relative" }}>
        <div
          style={{
            position: "absolute",
            left: 7,
            top: 9,
            bottom: 9,
            width: 2,
            background: t.line,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 7,
            top: 9,
            height: `${(earned / total) * 100}%`,
            width: 2,
            background: t.accent,
            transition: "height 0.4s ease",
          }}
        />

        <div style={{ display: "grid", gap: 0 }}>
          {MILESTONES.map((m, i) => {
            const isNext = i === lastDone;
            return (
              <div
                key={m.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "5px 0",
                  minHeight: lineH,
                }}
              >
                <div
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 999,
                    flexShrink: 0,
                    background: m.done ? t.accent : t.bg,
                    border: `2px solid ${m.done ? t.accent : isNext ? t.accent : t.line}`,
                    display: "grid",
                    placeItems: "center",
                    position: "relative",
                    zIndex: 1,
                    boxShadow: isNext ? `0 0 0 3px ${t.accent}20` : "none",
                  }}
                >
                  {m.done && (
                    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m20 6-11 11-5-5" />
                    </svg>
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 10.5,
                      color: m.done ? t.ink2 : isNext ? t.ink : t.muted,
                      fontWeight: isNext ? 550 : 400,
                      textDecoration: m.done ? "none" : "none",
                    }}
                  >
                    {m.label}
                  </div>
                  {m.note && (
                    <div style={{ fontSize: 8.5, color: isNext ? t.accent : t.muted, fontFamily: "ui-monospace, monospace" }}>
                      {m.note}
                    </div>
                  )}
                </div>
                <span
                  style={{
                    fontFamily: "ui-monospace, monospace",
                    fontSize: 9.5,
                    color: m.done ? t.accent : t.muted,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  +{m.pts}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
