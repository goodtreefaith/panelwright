"use client";

// Leaderboard 3D — single file, no dependencies besides React 18+.
// Copy this file into your app as components/leaderboard-3d.tsx and render <Leaderboard3D />.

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

const PLAYERS = [
  { name: "Mara Reyes", pts: 9820, delta: 2, hue: 226 },
  { name: "Ken Okafor", pts: 9110, delta: 0, hue: 152 },
  { name: "Ada Lim", pts: 8760, delta: 1, hue: 38 },
  { name: "Tomás Cruz", pts: 7420, delta: -2, hue: 352 },
  { name: "Priya Nair", pts: 6980, delta: 3, hue: 14 },
];

const initials = (n: string) =>
  n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

export default function Leaderboard3D({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [first, second, third, ...rest] = PLAYERS;
  const podium = [second, first, third];

  return (
    <div
      style={{
        width: 356,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Top contributors</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, color: t.muted, }}>
          This month
        </span>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          gap: 7,
          marginTop: 18,
          height: 132,
          perspective: 700,
        }}
      >
        {podium.map((p, slot) => {
          const rank = slot === 1 ? 1 : slot === 0 ? 2 : 3;
          const height = rank === 1 ? 76 : rank === 2 ? 56 : 42;
          const isTop = rank === 1;
          const color = `hsl(${p.hue} 52% 52%)`;
          return (
            <div key={p.name} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 92 }}>
              {isTop && (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={t.warn} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 3 }} aria-label="First place">
                  <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z" />
                </svg>
              )}
              <div
                style={{
                  width: isTop ? 34 : 28,
                  height: isTop ? 34 : 28,
                  borderRadius: 999,
                  background: color,
                  color: "#fff",
                  display: "grid",
                  placeItems: "center",
                  fontSize: isTop ? 12 : 10,
                  fontWeight: 700,
                  border: `2px solid ${t.bg}`,
                }}
              >
                {initials(p.name)}
              </div>
              <div style={{ fontSize: 9.5, marginTop: 4, color: t.ink2, textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", width: "100%" }}>
                {p.name.split(" ")[0]}
              </div>
              <div
                style={{
                  width: "100%",
                  height,
                  marginTop: 5,
                  borderRadius: "5px 5px 0 0",
                  background: isTop ? color : t.panel,
                  borderTop: `1px solid ${isTop ? color : t.line}`,
                  borderLeft: `1px solid ${isTop ? color : t.line}`,
                  borderRight: `1px solid ${isTop ? color : t.line}`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  paddingTop: 6,
                  boxSizing: "border-box",
                  transform: isTop ? "translateZ(14px)" : "none",
                  position: "relative",
                }}
              >
                <span
                  style={{
                    fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
                    fontSize: 9,
                    fontWeight: 700,
                    color: isTop ? "#fff" : t.muted,
                    background: isTop ? "rgba(255,255,255,.22)" : t.bg,
                    borderRadius: 3,
                    padding: "0 4px",
                    lineHeight: "13px",
                  }}
                >
                  {rank}
                </span>
                <span
                  style={{
                    marginTop: "auto",
                    paddingBottom: 7,
                    fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
                    fontSize: 10.5,
                    color: isTop ? "#fff" : t.ink2,
                    fontVariantNumeric: "tabular-nums",
                    fontWeight: 550,
                  }}
                >
                  {(p.pts / 1000).toFixed(1)}k
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 12, display: "grid", gap: 1 }}>
        {rest.map((p, i) => (
          <div
            key={p.name}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 10.5,
              padding: "5px 2px",
              borderTop: i === 0 ? `1px solid ${t.line}` : "none",
            }}
          >
            <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.muted, width: 12 }}>{i + 4}</span>
            <span
              style={{
                width: 18,
                height: 18,
                borderRadius: 999,
                background: `hsl(${p.hue} 52% 52%)`,
                color: "#fff",
                display: "grid",
                placeItems: "center",
                fontSize: 7.5,
                fontWeight: 700,
              }}
            >
              {initials(p.name)}
            </span>
            <span style={{ color: t.ink2 }}>{p.name}</span>
            <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.muted }}>
              {p.pts.toLocaleString()}
            </span>
            <span style={{ width: 24, textAlign: "right", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 9.5, color: p.delta > 0 ? t.ok : p.delta < 0 ? t.bad : t.muted }}>
              {p.delta === 0 ? (
                "–"
              ) : (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
                  <svg width="7" height="7" viewBox="0 0 10 10" fill="currentColor" aria-label={p.delta > 0 ? "up" : "down"}>
                    <path d={p.delta > 0 ? "M5 1l4 7H1z" : "M5 9L1 2h8z"} />
                  </svg>
                  {Math.abs(p.delta)}
                </span>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
