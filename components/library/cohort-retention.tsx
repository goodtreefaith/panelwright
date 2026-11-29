"use client";

// Cohort Retention — single file, no dependencies besides React 18+.
// Copy this file into your app as components/cohort-retention.tsx and render <CohortRetention />.

import { useState } from "react";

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

const COHORTS: { label: string; size: number; values: (number | null)[] }[] = [
  { label: "Sep 01", size: 412, values: [100, 72, 61, 54, 48, 44, 41, 39] },
  { label: "Sep 08", size: 388, values: [100, 74, 63, 56, 51, 46, 43, null] },
  { label: "Sep 15", size: 441, values: [100, 69, 58, 52, 47, 42, null, null] },
  { label: "Sep 22", size: 502, values: [100, 78, 66, 59, 53, null, null, null] },
  { label: "Sep 29", size: 476, values: [100, 81, 70, 62, null, null, null, null] },
  { label: "Oct 06", size: 519, values: [100, 84, 74, null, null, null, null, null] },
  { label: "Oct 13", size: 561, values: [100, 86, null, null, null, null, null, null] },
];

export default function CohortRetention({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<string | null>(null);
  const weeks = 8;

  return (
    <div
      style={{
        width: 372,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Weekly retention</div>
        <div style={{ marginLeft: "auto", fontSize: 10, color: t.muted }}>week 0 = signup</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "52px repeat(8, 1fr)", gap: 3, marginTop: 12 }}>
        <div />
        {Array.from({ length: weeks }, (_, i) => (
          <div key={i} style={{ fontSize: 9, color: t.muted, textAlign: "center", fontFamily: "ui-monospace, monospace" }}>
            W{i}
          </div>
        ))}

        {COHORTS.map((c) => (
          <RowKey key={c.label}>
            <div
              style={{
                fontSize: 9.5,
                color: t.muted,
                fontFamily: "ui-monospace, monospace",
                display: "flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              {c.label}
            </div>
            {c.values.map((v, i) => {
              const id = `${c.label}-${i}`;
              if (v === null)
                return (
                  <div
                    key={id}
                    style={{
                      height: 24,
                      borderRadius: 4,
                      border: `1px dashed ${t.line}`,
                      opacity: 0.5,
                    }}
                  />
                );
              const intensity = v / 100;
              return (
                <div
                  key={id}
                  onMouseEnter={() => setHover(id)}
                  onMouseLeave={() => setHover(null)}
                  title={`${c.label} · week ${i} · ${v}% of ${c.size} users`}
                  style={{
                    height: 24,
                    borderRadius: 4,
                    display: "grid",
                    placeItems: "center",
                    background: `color-mix(in srgb, ${t.accent} ${intensity * 88}%, ${t.panel})`,
                    color: intensity > 0.55 ? "#fff" : t.ink2,
                    fontSize: 9,
                    fontFamily: "ui-monospace, monospace",
                    fontVariantNumeric: "tabular-nums",
                    cursor: "default",
                    outline: hover === id ? `1.5px solid ${t.ink}` : "none",
                    transition: "transform 0.1s ease",
                    transform: hover === id ? "scale(1.06)" : "none",
                  }}
                >
                  {v}
                </div>
              );
            })}
          </RowKey>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 13, paddingTop: 11, borderTop: `1px solid ${t.line}` }}>
        <span style={{ fontSize: 9.5, color: t.muted, fontFamily: "ui-monospace, monospace" }}>0%</span>
        <div
          style={{
            flex: 1,
            height: 4,
            borderRadius: 999,
            background: `linear-gradient(90deg, ${t.panel}, ${t.accent})`,
          }}
        />
        <span style={{ fontSize: 9.5, color: t.muted, fontFamily: "ui-monospace, monospace" }}>100%</span>
        <span style={{ marginLeft: 8, fontSize: 10.5, color: t.ink2 }}>
          avg W4 <b style={{ color: t.ink }}>51.4%</b>
        </span>
      </div>
    </div>
  );
}

function RowKey({ children }: { children: React.ReactNode }) {
  return <div style={{ display: "contents" }}>{children}</div>;
}
