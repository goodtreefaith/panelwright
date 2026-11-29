"use client";

// Network Graph — single file, no dependencies besides React 18+.
// Copy this file into your app as components/network-graph.tsx and render <NetworkGraph />.

import { useState } from "react";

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

type Node = { id: string; label: string; x: number; y: number; r: number; group: number };
type Edge = [string, string, number];

const GROUP_COLORS: string[] = ["#0a6c86", "#1b7f4c", "#9a6200"];
const GROUP_NAMES: string[] = ["Platform", "Data", "Edge"];

const NODES: Node[] = [
  { id: "api", label: "api-gateway", x: 156, y: 82, r: 15, group: 0 },
  { id: "auth", label: "auth", x: 66, y: 44, r: 9, group: 0 },
  { id: "bill", label: "billing", x: 54, y: 126, r: 10, group: 0 },
  { id: "queue", label: "queue", x: 156, y: 156, r: 11, group: 1 },
  { id: "pg", label: "postgres", x: 252, y: 130, r: 13, group: 1 },
  { id: "cache", label: "redis", x: 262, y: 56, r: 10, group: 1 },
  { id: "cdn", label: "cdn", x: 190, y: 22, r: 9, group: 2 },
  { id: "web", label: "web-app", x: 112, y: 20, r: 11, group: 2 },
  { id: "work", label: "workers", x: 84, y: 180, r: 9, group: 1 },
];

const EDGES: Edge[] = [
  ["web", "api", 3], ["cdn", "web", 2], ["cdn", "api", 1], ["api", "auth", 3],
  ["api", "bill", 2], ["api", "cache", 3], ["api", "pg", 3], ["api", "queue", 2],
  ["queue", "work", 2], ["work", "pg", 1], ["bill", "pg", 1], ["cache", "pg", 1],
  ["auth", "web", 1], ["bill", "work", 1],
];

export default function NetworkGraph({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<string | null>("api");

  const byId: Record<string, Node> = {};
  NODES.forEach((n) => {
    byId[n.id] = n;
  });
  const neighbors = new Set<string>();
  if (hover) {
    neighbors.add(hover);
    EDGES.forEach(([a, b]) => {
      if (a === hover) neighbors.add(b);
      if (b === hover) neighbors.add(a);
    });
  }
  const degree = hover ? EDGES.filter(([a, b]) => a === hover || b === hover).length : 0;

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Service dependencies</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          {NODES.length} nodes · {EDGES.length} edges
        </span>
      </div>

      <svg width={310} height={204} viewBox="0 0 310 204" style={{ display: "block", marginTop: 8 }}>
        {EDGES.map(([a, b, w]) => {
          const na = byId[a];
          const nb = byId[b];
          const lit = hover !== null && (a === hover || b === hover);
          return (
            <line
              key={`${a}-${b}`}
              x1={na.x}
              y1={na.y}
              x2={nb.x}
              y2={nb.y}
              stroke={lit ? t.accent : t.line}
              strokeWidth={lit ? w * 0.7 + 0.8 : w * 0.5 + 0.5}
              opacity={hover === null || lit ? 1 : 0.5}
              strokeLinecap="round"
              style={{ transition: "stroke 0.15s ease" }}
            />
          );
        })}
        {NODES.map((n) => {
          const on = hover === null || neighbors.has(n.id);
          const color = GROUP_COLORS[n.group];
          return (
            <g
              key={n.id}
              onMouseEnter={() => setHover(n.id)}
              onMouseLeave={() => setHover(null)}
              opacity={on ? 1 : 0.28}
              style={{ transition: "opacity 0.15s ease", cursor: "default" }}
            >
              <circle cx={n.x} cy={n.y} r={n.r + 3} fill={hover === n.id ? color : "transparent"} opacity="0.18" />
              <circle cx={n.x} cy={n.y} r={n.r} fill={color} stroke={t.bg} strokeWidth="2" />
              <text
                x={n.x}
                y={n.y + n.r + 11}
                textAnchor="middle"
                fontSize="9"
                fill={hover === n.id ? t.ink : t.ink2}
                fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'
              >
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 6 }}>
        {GROUP_NAMES.map((g, i) => (
          <span key={g} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: t.ink2 }}>
            <span style={{ width: 8, height: 8, borderRadius: 999, background: GROUP_COLORS[i] }} />
            {g}
          </span>
        ))}
        <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {hover ? `${byId[hover].label} · ${degree} links` : "hover a node"}
        </span>
      </div>
    </div>
  );
}
