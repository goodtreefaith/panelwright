"use client";

// Embedding Map — single file, no dependencies besides React 18+.
// Copy this file into your app as components/embedding-map.tsx and render <EmbeddingMap />.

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

type Point = { x: number; y: number; label: string; cluster: number };

const CLUSTERS = [
  { name: "billing", color: "#4b5bd6" },
  { name: "onboarding", color: "#1f8a5b" },
  { name: "api errors", color: "#c0453a" },
  { name: "pricing", color: "#b8791a" },
];

const POINTS: Point[] = [
  { x: 22, y: 30, label: "invoice failed", cluster: 0 },
  { x: 30, y: 24, label: "card declined", cluster: 0 },
  { x: 18, y: 40, label: "refund status", cluster: 0 },
  { x: 34, y: 35, label: "proration", cluster: 0 },
  { x: 27, y: 19, label: "vat id", cluster: 0 },
  { x: 66, y: 26, label: "signup link", cluster: 1 },
  { x: 74, y: 33, label: "verify email", cluster: 1 },
  { x: 70, y: 18, label: "invite team", cluster: 1 },
  { x: 79, y: 42, label: "sso setup", cluster: 1 },
  { x: 60, y: 34, label: "workspace name", cluster: 1 },
  { x: 24, y: 74, label: "429 too many", cluster: 2 },
  { x: 33, y: 80, label: "401 unauthorized", cluster: 2 },
  { x: 19, y: 66, label: "timeout", cluster: 2 },
  { x: 29, y: 63, label: "webhook 500", cluster: 2 },
  { x: 38, y: 72, label: "rate limit", cluster: 2 },
  { x: 70, y: 72, label: "seat price", cluster: 3 },
  { x: 78, y: 80, label: "annual plan", cluster: 3 },
  { x: 64, y: 84, label: "enterprise quote", cluster: 3 },
  { x: 82, y: 66, label: "discount code", cluster: 3 },
];

export default function EmbeddingMap({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [active, setActive] = useState<number | null>(null);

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Embedding map</div>
        <span style={{ marginLeft: "auto", fontFamily: "ui-monospace, monospace", fontSize: 9.5, color: t.muted }}>
          1,284 chunks · 1536d
        </span>
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 12,
          height: 210,
          borderRadius: 10,
          border: `1px solid ${t.line}`,
          background:
            `radial-gradient(circle at 1px 1px, ${t.line} 1px, transparent 0) 0 0 / 12px 12px, ${t.panel}`,
          overflow: "hidden",
        }}
      >
        {POINTS.map((p, i) => {
          const c = CLUSTERS[p.cluster].color;
          const isActive = active === i;
          return (
            <div
              key={i}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              style={{
                position: "absolute",
                left: `${p.x}%`,
                top: `${p.y}%`,
                transform: "translate(-50%,-50%)",
                zIndex: isActive ? 3 : 1,
              }}
            >
              <div
                style={{
                  width: isActive ? 11 : 7,
                  height: isActive ? 11 : 7,
                  borderRadius: 999,
                  background: c,
                  border: `1.5px solid ${t.bg}`,
                  boxShadow: `0 0 0 1px ${c}66`,
                  cursor: "default",
                  transition: "width .12s ease, height .12s ease",
                }}
              />
              {isActive && (
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    bottom: 14,
                    transform: "translateX(-50%)",
                    background: t.ink,
                    color: t.bg,
                    fontSize: 8.5,
                    fontFamily: "ui-monospace, monospace",
                    padding: "2px 5px",
                    borderRadius: 4,
                    whiteSpace: "nowrap",
                  }}
                >
                  {p.label}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
        {CLUSTERS.map((c) => (
          <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 9.5 }}>
            <span style={{ width: 6, height: 6, borderRadius: 999, background: c.color }} />
            <span style={{ color: t.ink2 }}>{c.name}</span>
          </div>
        ))}
        <span style={{ marginLeft: "auto", fontFamily: "ui-monospace, monospace", fontSize: 9, color: t.muted }}>
          umap · n_neighbors 15
        </span>
      </div>
    </div>
  );
}
