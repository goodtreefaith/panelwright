"use client";

// Rate Limit — single file, no dependencies besides React 18+.
// Copy this file into your app as components/rate-limit.tsx and render <RateLimit />.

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

const BUCKETS = [
  { label: "Requests", key: "rpm", limit: "5,000", used: "4,612", unit: "/min", pct: 92 },
  { label: "Tokens", key: "tpm", limit: "2.0M", used: "1.18M", unit: "/min", pct: 59 },
  { label: "Concurrent", key: "conc", limit: "128", used: "41", unit: " streams", pct: 32 },
  { label: "Uploads", key: "up", limit: "300", used: "297", unit: "/hr", pct: 99 },
];

export default function RateLimit({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];

  const tint = (p: number) => (p >= 95 ? t.bad : p >= 85 ? t.warn : t.ok);

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Rate limits</div>
        <span
          style={{
            fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
            fontSize: 9,
            color: t.warn,
            border: `1px solid ${t.warn}55`,
            background: `${t.warn}12`,
            borderRadius: 4,
            padding: "1px 5px",
          }}
        >
          approaching
        </span>
        <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 9.5, color: t.muted }}>
          org_8842
        </span>
      </div>

      <div style={{ marginTop: 14, display: "grid", gap: 12 }}>
        {BUCKETS.map((b) => {
          const c = tint(b.pct);
          return (
            <div key={b.key}>
              <div style={{ display: "flex", alignItems: "baseline", fontSize: 10.5, marginBottom: 4 }}>
                <span style={{ color: t.ink2 }}>{b.label}</span>
                <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                  <b style={{ color: c, fontWeight: 580 }}>{b.used}</b> / {b.limit}
                  <span style={{ color: t.muted }}>{b.unit}</span>
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <div style={{ flex: 1, height: 5, borderRadius: 999, background: t.panel, overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${b.pct}%`,
                      height: "100%",
                      borderRadius: 999,
                      background: c,
                      transition: "width 0.4s ease",
                    }}
                  />
                </div>
                <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 9, color: t.muted, width: 26, textAlign: "right" }}>
                  {b.pct}%
                </span>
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
          alignItems: "center",
          gap: 8,
        }}
      >
        <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 9.5, color: t.muted }}>
          window resets in
        </span>
        <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10.5, color: t.ink2, fontWeight: 550 }}>
          00:38
        </span>
        <button
          aria-label="Raise rate limits"
          style={{
            marginLeft: "auto",
            border: `1px solid ${t.line}`,
            background: "transparent",
            borderRadius: 6,
            padding: "3px 8px",
            fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
            fontSize: 10.5,
            fontWeight: 500,
            color: t.accent,
            cursor: "pointer",
          }}
        >
          Raise limits
        </button>
      </div>
    </div>
  );
}
