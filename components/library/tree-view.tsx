"use client";

// Tree View — single file, no dependencies besides React 18+.
// Copy this file into your app as components/tree-view.tsx and render <TreeView />.

import { useState } from "react";
import type { ReactElement } from "react";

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

type Node = { id: string; name: string; size?: string; children?: Node[] };

const TREE: Node[] = [
  {
    id: "src",
    name: "src",
    children: [
      {
        id: "components",
        name: "components",
        children: [
          { id: "button", name: "Button.tsx", size: "2.1 KB" },
          { id: "modal", name: "Modal.tsx", size: "4.8 KB" },
          { id: "tabs", name: "Tabs.tsx", size: "3.3 KB" },
        ],
      },
      {
        id: "lib",
        name: "lib",
        children: [
          { id: "api", name: "api.ts", size: "6.0 KB" },
          { id: "utils", name: "utils.ts", size: "1.4 KB" },
        ],
      },
      { id: "app", name: "App.tsx", size: "3.9 KB" },
      { id: "main", name: "main.tsx", size: "0.4 KB" },
    ],
  },
  { id: "public", name: "public", children: [{ id: "fav", name: "favicon.svg", size: "1.1 KB" }] },
  { id: "pkg", name: "package.json", size: "1.8 KB" },
  { id: "readme", name: "README.md", size: "2.6 KB" },
];

function Chevron({ open, color }: { open: boolean; color: string }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" style={{ transform: open ? "rotate(90deg)" : "rotate(0deg)", transition: "transform 0.15s ease", flexShrink: 0, color }}>
      <path d="M3.5 2 L6.5 5 L3.5 8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function TreeView({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [open, setOpen] = useState<Set<string>>(new Set(["src", "components"]));
  const [sel, setSel] = useState<string>("modal");

  const toggle = (id: string) =>
    setOpen((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const row = (n: Node, depth: number): ReactElement[] => {
    const isDir = !!n.children;
    const isOpen = open.has(n.id);
    const active = sel === n.id;
    const ext = n.name.split(".").pop() ?? "";
    const fileColor = ext === "tsx" ? t.accent : ext === "ts" ? "#3f9aa8" : ext === "json" ? t.warn : t.muted;
    const out: ReactElement[] = [
      <button
        key={n.id}
        role="treeitem"
        aria-label={n.name}
        aria-expanded={isDir ? isOpen : undefined}
        aria-selected={active}
        onClick={() => (isDir ? toggle(n.id) : setSel(n.id))}
        style={{
          width: "100%",
          height: 26,
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: `0 8px 0 ${8 + depth * 16}px`,
          border: "none",
          borderRadius: 6,
          background: active ? `${t.accent}1f` : "transparent",
          color: active ? t.ink : t.ink2,
          fontSize: 12,
          fontFamily: "inherit",
          cursor: "pointer",
          textAlign: "left",
        }}
      >
        {isDir ? <Chevron open={isOpen} color={t.muted} /> : <span style={{ width: 10 }} />}
        {isDir ? (
          <svg width="14" height="14" viewBox="0 0 14 14" style={{ flexShrink: 0 }}>
            <path d="M1.5 3.5 H5.5 L7 5 H12.5 V11.5 H1.5 Z" fill={isOpen ? t.accent : t.muted} opacity={isOpen ? 0.85 : 0.5} />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 14 14" style={{ flexShrink: 0 }}>
            <path d="M3 1.5 H8.5 L11 4 V12.5 H3 Z" fill="none" stroke={fileColor} strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M8.5 1.5 V4 H11" fill="none" stroke={fileColor} strokeWidth="1.2" strokeLinejoin="round" />
          </svg>
        )}
        <span style={{ flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", fontWeight: active || isDir ? 550 : 400 }}>{n.name}</span>
        {n.size && (
          <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 9.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{n.size}</span>
        )}
        {isDir && n.children && (
          <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 9.5, color: t.muted }}>{n.children.length}</span>
        )}
      </button>,
    ];
    if (isDir && isOpen && n.children) n.children.forEach((c) => out.push(...row(c, depth + 1)));
    return out;
  };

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Explorer</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: "ui-monospace, monospace" }}>
          acme-web · main
        </span>
      </div>

      <div role="tree" aria-label="Project files" style={{ marginTop: 10, display: "grid", gap: 1 }}>
        {TREE.flatMap((n) => row(n, 0))}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 12, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontFamily: "ui-monospace, monospace", fontSize: 10, color: t.muted }}>
        <button
          aria-label="Expand all"
          onClick={() => setOpen(new Set(["src", "components", "lib", "public"]))}
          style={{ border: "none", background: "transparent", color: t.ink2, cursor: "pointer", padding: 0, fontFamily: "inherit", fontSize: 10 }}
        >
          Expand all
        </button>
        <span>·</span>
        <button
          aria-label="Collapse all"
          onClick={() => setOpen(new Set())}
          style={{ border: "none", background: "transparent", color: t.ink2, cursor: "pointer", padding: 0, fontFamily: "inherit", fontSize: 10 }}
        >
          Collapse all
        </button>
        <span style={{ marginLeft: "auto" }}>{sel}</span>
      </div>
    </div>
  );
}
