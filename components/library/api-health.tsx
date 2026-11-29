"use client";

// API Health — single file, no dependencies besides React 18+.
// Copy this file into your app as components/api-health.tsx and render <ApiHealth />.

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

type Row = {
  name: string;
  method: string;
  p50: number;
  p99: number;
  uptime: number;
  status: "ok" | "warn" | "down";
  spark: number[];
};

const ROWS: Row[] = [
  { name: "/v1/chat/completions", method: "POST", p50: 412, p99: 1280, uptime: 99.98, status: "ok", spark: [8, 9, 7, 10, 9, 11, 8, 9, 10, 9, 8, 9] },
  { name: "/v1/embeddings", method: "POST", p50: 88, p99: 240, uptime: 99.99, status: "ok", spark: [6, 6, 7, 6, 5, 6, 7, 6, 6, 7, 6, 6] },
  { name: "/v1/files", method: "GET", p50: 134, p99: 610, uptime: 99.71, status: "warn", spark: [5, 6, 7, 9, 12, 18, 22, 16, 11, 9, 8, 7] },
  { name: "/v1/batches", method: "POST", p50: 220, p99: 940, uptime: 99.4, status: "ok", spark: [7, 8, 7, 6, 7, 8, 9, 8, 7, 8, 7, 7] },
  { name: "/v1/models", method: "GET", p50: 41, p99: 96, uptime: 100, status: "ok", spark: [4, 4, 4, 5, 4, 4, 4, 4, 5, 4, 4, 4] },
  { name: "/v1/webhooks/retry", method: "PUT", p50: 640, p99: 2400, uptime: 98.2, status: "down", spark: [9, 12, 18, 26, 34, 41, 38, 30, 24, 20, 18, 17] },
];

const colorOf = (t: (typeof THEME)["light"], s: Row["status"]) =>
  s === "ok" ? t.ok : s === "warn" ? t.warn : t.bad;

export default function ApiHealth({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const overall = ROWS.filter((r) => r.status !== "ok").length === 0;

  return (
    <div
      style={{
        width: 380,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        fontSize: 12,
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          padding: "13px 15px",
          borderBottom: `1px solid ${t.line}`,
          display: "flex",
          alignItems: "center",
          gap: 9,
          background: t.panel,
        }}
      >
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: 999,
            background: overall ? t.ok : t.warn,
            boxShadow: `0 0 0 3px ${overall ? t.ok : t.warn}22`,
          }}
        />
        <span style={{ fontWeight: 600, fontSize: 13 }}>API health</span>
        <span style={{ color: t.muted, fontSize: 10.5, fontFamily: "ui-monospace, monospace" }}>
          last 24h
        </span>
        <span
          style={{
            marginLeft: "auto",
            fontFamily: "ui-monospace, monospace",
            fontSize: 10.5,
            color: t.muted,
          }}
        >
          6 endpoints
        </span>
      </div>

      <div style={{ padding: "4px 0" }}>
        {ROWS.map((r) => (
          <div
            key={r.name}
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 58px 54px 46px",
              alignItems: "center",
              gap: 8,
              padding: "8px 15px",
              borderTop: `1px solid ${t.line}`,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span
                  style={{
                    fontFamily: "ui-monospace, monospace",
                    fontSize: 9,
                    color: t.muted,
                    border: `1px solid ${t.line}`,
                    borderRadius: 3,
                    padding: "0 3px",
                  }}
                >
                  {r.method}
                </span>
                <span
                  style={{
                    fontSize: 11.5,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {r.name}
                </span>
              </div>
              <div style={{ color: t.muted, fontFamily: "ui-monospace, monospace", fontSize: 9.5, marginTop: 2 }}>
                p50 {r.p50}ms · p99 {r.p99}ms
              </div>
            </div>

            <Spark values={r.spark} color={colorOf(t, r.status)} />

            <span
              style={{
                fontFamily: "ui-monospace, monospace",
                fontSize: 10.5,
                color: r.status === "ok" ? t.ink2 : colorOf(t, r.status),
                textAlign: "right",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {r.uptime.toFixed(2)}%
            </span>

            <span
              style={{
                fontSize: 9.5,
                textAlign: "right",
                fontFamily: "ui-monospace, monospace",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: colorOf(t, r.status),
              }}
            >
              {r.status === "ok" ? "ok" : r.status === "warn" ? "degr" : "down"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Spark({ values, color }: { values: number[]; color: string }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const w = 58;
  const h = 18;
  const pts = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * w;
      const y = h - ((v - min) / (max - min || 1)) * (h - 2) - 1;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg width={w} height={h} style={{ display: "block" }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
