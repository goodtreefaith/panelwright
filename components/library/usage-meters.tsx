"use client";

// Usage Meters — single file, no dependencies besides React 18+.
// Copy this file into your app as components/usage-meters.tsx and render <UsageMeters />.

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

const METERS = [
  { label: "Seats", used: 34, limit: 50, unit: "members" },
  { label: "Storage", used: 182, limit: 250, unit: "GB" },
  { label: "API requests", used: 842000, limit: 1000000, unit: "req" },
  { label: "Bandwidth", used: 96, limit: 100, unit: "GB" },
];

const fmt = (n: number, unit: string) =>
  unit === "req" ? `${(n / 1000).toFixed(0)}k` : n.toLocaleString();

export default function UsageMeters({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];

  return (
    <div
      style={{
        width: 344,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Workspace usage</div>
        <div style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: "ui-monospace, monospace" }}>
          billing period Nov 1–30
        </div>
      </div>

      <div style={{ display: "grid", gap: 13, marginTop: 15 }}>
        {METERS.map((m) => {
          const pct = Math.min(100, (m.used / m.limit) * 100);
          const color = pct >= 95 ? t.bad : pct >= 80 ? t.warn : t.ok;
          return (
            <div key={m.label}>
              <div style={{ display: "flex", alignItems: "baseline", fontSize: 11.5, marginBottom: 5 }}>
                <span style={{ color: t.ink2 }}>{m.label}</span>
                <span style={{ marginLeft: "auto", fontFamily: "ui-monospace, monospace", fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                  <b style={{ color: pct >= 80 ? color : t.ink, fontWeight: 550 }}>
                    {fmt(m.used, m.unit)}
                  </b>{" "}
                  / {fmt(m.limit, m.unit)} {m.unit}
                </span>
              </div>
              <div
                style={{
                  height: 8,
                  borderRadius: 999,
                  background: t.panel,
                  overflow: "hidden",
                  position: "relative",
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    background: color,
                    borderRadius: 999,
                    transition: "width 0.4s ease",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: "80%",
                    top: 0,
                    bottom: 0,
                    width: 1,
                    background: t.line,
                  }}
                />
              </div>
              <div style={{ marginTop: 3, fontSize: 9.5, color: pct >= 95 ? t.bad : pct >= 80 ? t.warn : t.muted }}>
                {pct.toFixed(0)}% used{pct >= 80 ? ` · approaching limit` : ""}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
