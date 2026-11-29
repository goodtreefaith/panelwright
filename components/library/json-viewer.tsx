"use client";

// JSON Viewer — single file, no dependencies besides React 18+.
// Copy this file into your app as components/json-viewer.tsx and render <JsonViewer />.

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

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

const DATA: Json = {
  id: "ord_8f3a21",
  status: "paid",
  amount: 12900,
  currency: "usd",
  customer: {
    id: "cus_Q92kx",
    email: "maya@northwind.io",
    verified: true,
  },
  items: [
    { sku: "team-seat", qty: 3, price: 3900 },
    { sku: "support-addon", qty: 1, price: 1200 },
  ],
  refunded: null,
};

type Line = { depth: number; key?: string; node: Json; path: string; kind: "open" | "close" | "leaf" | "collapsed"; comma: boolean };

function isObj(v: Json): v is { [k: string]: Json } {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function flatten(node: Json, collapsed: Record<string, boolean>, depth: number, path: string, key: string | undefined, comma: boolean, out: Line[]) {
  const container = Array.isArray(node) || isObj(node);
  if (!container) {
    out.push({ depth, key, node, path, kind: "leaf", comma });
    return;
  }
  if (collapsed[path]) {
    out.push({ depth, key, node, path, kind: "collapsed", comma });
    return;
  }
  out.push({ depth, key, node, path, kind: "open", comma });
  const entries: [string, Json][] = Array.isArray(node)
    ? node.map((v, i): [string, Json] => [String(i), v])
    : Object.entries(node as { [k: string]: Json });
  entries.forEach(([k, v], i) => {
    flatten(v, collapsed, depth + 1, `${path}.${k}`, Array.isArray(node) ? undefined : k, i < entries.length - 1, out);
  });
  out.push({ depth, node, path, kind: "close", comma });
}

export default function JsonViewer({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({ "$.items": true });
  const [copied, setCopied] = useState(false);

  const lines: Line[] = [];
  flatten(DATA, collapsed, 0, "$", undefined, false, lines);

  const copy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const valueEl = (v: Json) => {
    if (typeof v === "string") return <span style={{ color: t.ok }}>&quot;{v}&quot;</span>;
    if (typeof v === "number") return <span style={{ color: t.warn }}>{v}</span>;
    if (typeof v === "boolean") return <span style={{ color: t.accent }}>{String(v)}</span>;
    return <span style={{ color: t.muted }}>null</span>;
  };

  return (
    <div
      style={{
        width: 380,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px 10px 16px", background: t.panel, borderBottom: `1px solid ${t.line}` }}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>Response</span>
        <span style={{ fontFamily: MONO, fontSize: 10, color: t.ok }}>200 OK</span>
        <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>application/json</span>
        <button
          aria-label="Copy JSON"
          onClick={copy}
          style={{
            marginLeft: "auto",
            border: `1px solid ${t.line}`,
            background: "transparent",
            color: copied ? t.ok : t.ink2,
            borderRadius: 5,
            fontFamily: MONO,
            fontSize: 9.5,
            padding: "3px 7px",
            cursor: "pointer",
          }}
        >
          {copied ? "copied" : "copy"}
        </button>
      </div>

      <div style={{ padding: "10px 0", fontFamily: MONO, fontSize: 11, lineHeight: 1.75, background: theme === "dark" ? "#0e1214" : t.bg }}>
        {lines.map((l, i) => {
          const canFold = l.kind === "open" || l.kind === "collapsed";
          const isArr = Array.isArray(l.node);
          const o = isArr ? "[" : "{";
          const c = isArr ? "]" : "}";
          const size = isArr ? (l.node as Json[]).length : isObj(l.node) ? Object.keys(l.node).length : 0;
          return (
            <div key={`${l.path}-${l.kind}-${i}`} style={{ display: "flex", whiteSpace: "nowrap" }}>
              <span style={{ width: 30, textAlign: "right", paddingRight: 10, color: t.muted, opacity: 0.7, fontVariantNumeric: "tabular-nums", flexShrink: 0, userSelect: "none" }}>
                {i + 1}
              </span>
              <span style={{ width: 14, flexShrink: 0, display: "grid", placeItems: "center" }}>
                {canFold && (
                  <button
                    aria-label={l.kind === "open" ? `Collapse ${l.path}` : `Expand ${l.path}`}
                    onClick={() => setCollapsed((s) => ({ ...s, [l.path]: l.kind === "open" }))}
                    style={{ border: "none", background: "transparent", color: t.muted, cursor: "pointer", padding: 0, width: 14, height: 18, display: "grid", placeItems: "center" }}
                  >
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: l.kind === "open" ? "rotate(90deg)" : "none", transition: "transform .12s" }}>
                      <path d="m9 6 6 6-6 6" />
                    </svg>
                  </button>
                )}
              </span>
              <span style={{ paddingLeft: l.depth * 14, color: t.ink2 }}>
                {l.key !== undefined && <span style={{ color: t.accent }}>&quot;{l.key}&quot;</span>}
                {l.key !== undefined && <span style={{ color: t.muted }}>: </span>}
                {l.kind === "leaf" && valueEl(l.node)}
                {l.kind === "open" && <span style={{ color: t.muted }}>{o}</span>}
                {l.kind === "close" && <span style={{ color: t.muted }}>{c}</span>}
                {l.kind === "collapsed" && (
                  <span style={{ color: t.muted }}>
                    {o} <span style={{ opacity: 0.8 }}>… {size} {isArr ? "items" : "keys"}</span> {c}
                  </span>
                )}
                {l.comma && <span style={{ color: t.muted }}>,</span>}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
