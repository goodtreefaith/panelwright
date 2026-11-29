"use client";

// Workflow Graph — single file, no dependencies besides React 18+.
// Copy this file into your app as components/workflow-graph.tsx and render <WorkflowGraph />.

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

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

type Status = "ok" | "running" | "idle" | "failed";
type Node = { id: string; kind: string; title: string; sub: string; x: number; y: number; status: Status };
type Edge = { from: string; to: string; label?: string };

const NW = 112;
const NH = 52;

const NODES: Node[] = [
  { id: "trigger", kind: "trigger", title: "New ticket", sub: "zendesk.created", x: 8, y: 14, status: "ok" },
  { id: "cond", kind: "condition", title: "Priority = P1?", sub: "ticket.priority", x: 8, y: 106, status: "ok" },
  { id: "action", kind: "action", title: "Page on-call", sub: "pagerduty.trigger", x: 8, y: 198, status: "running" },
  { id: "slack", kind: "action", title: "Post to #incidents", sub: "slack.message", x: 190, y: 106, status: "idle" },
  { id: "out", kind: "output", title: "Log result", sub: "warehouse.insert", x: 190, y: 198, status: "idle" },
];

const EDGES: Edge[] = [
  { from: "trigger", to: "cond" },
  { from: "cond", to: "action", label: "yes" },
  { from: "cond", to: "slack", label: "always" },
  { from: "action", to: "out" },
  { from: "slack", to: "out" },
];

export default function WorkflowGraph({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sel, setSel] = useState<string>("action");

  const byId: Record<string, Node> = {};
  NODES.forEach((n) => {
    byId[n.id] = n;
  });

  const dot = (s: Status) => (s === "ok" ? t.ok : s === "running" ? t.accent : s === "failed" ? t.bad : t.muted);

  const path = (e: Edge) => {
    const a = byId[e.from];
    const b = byId[e.to];
    const ax = a.x + NW / 2;
    const ay = a.y + NH;
    const bx = b.x + NW / 2;
    const by = b.y;
    if (a.y === b.y) {
      return `M ${a.x + NW} ${a.y + NH / 2} L ${b.x} ${b.y + NH / 2}`;
    }
    if (ax === bx) return `M ${ax} ${ay} L ${bx} ${by}`;
    if (by - ay < 20 && b.x > a.x) return `M ${a.x + NW} ${a.y + NH / 2} C ${a.x + NW + 30} ${a.y + NH / 2}, ${bx} ${by - 30}, ${bx} ${by}`;
    const my = (ay + by) / 2;
    return `M ${ax} ${ay} C ${ax} ${my}, ${bx} ${my}, ${bx} ${by}`;
  };

  const kindColor = (k: string) => (k === "trigger" ? t.ok : k === "condition" ? t.warn : k === "output" ? t.ink2 : t.accent);
  const selected = byId[sel];

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>Escalation flow</span>
        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 5, fontFamily: MONO, fontSize: 10, color: t.muted }}>
          <span style={{ width: 6, height: 6, borderRadius: 999, background: t.accent, animation: "wg 1.6s ease-in-out infinite" }} />
          running
        </span>
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 12,
          height: 258,
          background: t.panel,
          border: `1px solid ${t.line}`,
          borderRadius: 10,
          backgroundImage: `radial-gradient(${t.line} 1px, transparent 1px)`,
          backgroundSize: "14px 14px",
        }}
      >
        <svg width="100%" height="100%" viewBox="0 0 308 258" style={{ position: "absolute", inset: 0 }}>
          <defs>
            <marker id="wg-arrow" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 0 L8 4 L0 8 z" fill={t.muted} />
            </marker>
          </defs>
          {EDGES.map((e, i) => {
            const active = byId[e.from].status !== "idle" && byId[e.to].status !== "idle";
            return (
              <g key={i}>
                <path
                  d={path(e)}
                  fill="none"
                  stroke={active ? t.accent : t.muted}
                  strokeWidth="1.5"
                  strokeDasharray={active ? "none" : "4 3"}
                  markerEnd="url(#wg-arrow)"
                  opacity={active ? 0.9 : 0.6}
                />
              </g>
            );
          })}
        </svg>

        {NODES.map((n) => (
          <button
            key={n.id}
            aria-label={`Select node ${n.title}`}
            onClick={() => setSel(n.id)}
            style={{
              position: "absolute",
              left: n.x,
              top: n.y,
              width: NW,
              height: NH,
              boxSizing: "border-box",
              background: t.bg,
              border: `1.5px solid ${sel === n.id ? t.accent : t.line}`,
              borderRadius: 9,
              padding: "6px 9px",
              textAlign: "left",
              cursor: "pointer",
              color: "inherit",
              fontFamily: SANS,
              boxShadow: sel === n.id ? `0 0 0 3px ${t.accent}22` : "none",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 2,
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <span style={{ width: 6, height: 6, borderRadius: 999, background: dot(n.status), flexShrink: 0 }} />
              <span style={{ fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: MONO, color: kindColor(n.kind) }}>{n.kind}</span>
            </span>
            <span style={{ fontSize: 11, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.title}</span>
          </button>
        ))}
      </div>

      <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8, fontFamily: MONO, fontSize: 10.5, color: t.muted }}>
        <span style={{ width: 6, height: 6, borderRadius: 999, background: dot(selected.status) }} />
        <span style={{ color: t.ink2 }}>{selected.sub}</span>
        <span style={{ marginLeft: "auto", textTransform: "uppercase", letterSpacing: "0.08em", fontSize: 9.5, color: dot(selected.status) }}>
          {selected.status}
        </span>
      </div>

      <style>{`@keyframes wg{0%,100%{opacity:1}50%{opacity:.3}}`}</style>
    </div>
  );
}
