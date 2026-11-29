"use client";

// Usage Meters — single file, no dependencies besides React 18+.
// Copy this file into your app as components/usage-meters.tsx and render <UsageMeters />.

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
        <div style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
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
                <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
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
