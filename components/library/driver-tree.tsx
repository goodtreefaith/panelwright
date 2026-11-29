"use client";

// Driver Tree — single file, no dependencies besides React 18+.
// Copy this file into your app as components/driver-tree.tsx and render <DriverTree />.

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

type Node = { id: string; label: string; value: string; delta: number; op?: "×" | "+" | "−"; children?: Node[] };

// Revenue = Traffic × Conversion × AOV; each decomposed further
const TREE: Node = {
  id: "rev",
  label: "Revenue",
  value: "$228.4k",
  delta: 6.7,
  children: [
    {
      id: "traffic",
      label: "Sessions",
      value: "52.0k",
      delta: 4.1,
      op: "×",
      children: [
        { id: "organic", label: "Organic", value: "14.3k", delta: 11.8 },
        { id: "paid", label: "Paid + other", value: "37.7k", delta: 1.6, op: "+" },
      ],
    },
    {
      id: "conv",
      label: "Conversion",
      value: "3.4%",
      delta: 1.9,
      op: "×",
      children: [
        { id: "visit-signup", label: "Visit → signup", value: "6.1%", delta: 3.4 },
        { id: "signup-paid", label: "Signup → paid", value: "55.7%", delta: -1.2, op: "×" },
      ],
    },
    {
      id: "aov",
      label: "Avg order",
      value: "$129",
      delta: 0.6,
      op: "×",
      children: [
        { id: "seats", label: "Seats / order", value: "4.2", delta: 2.4 },
        { id: "price", label: "Price / seat", value: "$30.7", delta: -1.7, op: "×" },
      ],
    },
  ],
};

// Small stroke arrow used for trend deltas (0 = up, 180 = down).
function Arrow({ deg = 0, size = 9 }: { deg?: number; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 10 10"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      style={{ display: "inline-block", verticalAlign: "-1px", transform: `rotate(${deg}deg)`, flexShrink: 0 }}
    >
      <path d="M5 8.5V1.8M2 4.6l3-3 3 3" />
    </svg>
  );
}

export default function DriverTree({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [open, setOpen] = useState<string[]>(["traffic", "conv", "aov"]);
  const [sel, setSel] = useState<string>("signup-paid");

  const toggle = (id: string) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));

  // find worst leaf
  const leaves: Node[] = [];
  const walk = (n: Node) => (n.children ? n.children.forEach(walk) : leaves.push(n));
  walk(TREE);
  const worst = leaves.reduce((a, b) => (b.delta < a.delta ? b : a), leaves[0]);

  const deltaColor = (d: number) => (d >= 0 ? t.ok : t.bad);

  const renderRow = (n: Node, depth: number) => {
    const hasKids = Boolean(n.children && n.children.length);
    const isOpen = open.includes(n.id);
    const isSel = sel === n.id;
    return (
      <div key={n.id}>
        <div style={{ display: "flex", alignItems: "center", marginLeft: depth * 18, position: "relative" }}>
          {depth > 0 && (
            <>
              <span aria-hidden style={{ position: "absolute", left: -12, top: -12, height: 24, width: 1, background: t.line }} />
              <span aria-hidden style={{ position: "absolute", left: -12, top: 12, width: 10, height: 1, background: t.line }} />
            </>
          )}
          <button
            aria-label={hasKids ? `${isOpen ? "Collapse" : "Expand"} ${n.label}` : `Select ${n.label}`}
            onClick={() => {
              setSel(n.id);
              if (hasKids) toggle(n.id);
            }}
            style={{
              all: "unset",
              boxSizing: "border-box",
              cursor: "pointer",
              flex: 1,
              minWidth: 0,
              display: "flex",
              alignItems: "center",
              gap: 7,
              padding: depth === 0 ? "9px 10px" : "6px 9px",
              borderRadius: 8,
              background: depth === 0 ? t.panel : isSel ? t.panel : "transparent",
              border: `1px solid ${isSel ? t.accent : depth === 0 ? t.line : "transparent"}`,
              transition: "background .12s ease",
            }}
          >
            {n.op && (
              <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted, width: 10, textAlign: "center" }}>{n.op}</span>
            )}
            <span style={{ fontSize: depth === 0 ? 12 : 11.5, fontWeight: depth <= 1 ? 600 : 450, color: depth <= 1 ? t.ink : t.ink2, flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {n.label}
              {hasKids && (
                <svg width={8} height={8} viewBox="0 0 10 10" fill="none" stroke={t.muted} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ marginLeft: 6, verticalAlign: "0px", transform: isOpen ? "rotate(90deg)" : "none", transition: "transform .12s ease" }}>
                  <path d="M3.5 2l3 3-3 3" />
                </svg>
              )}
            </span>
            <span style={{ fontFamily: MONO, fontSize: depth === 0 ? 14 : 11, fontWeight: 600, color: t.ink, fontVariantNumeric: "tabular-nums" }}>{n.value}</span>
            <span style={{ width: 46, textAlign: "right", fontFamily: MONO, fontSize: 10, color: deltaColor(n.delta), fontVariantNumeric: "tabular-nums" }}>
              <Arrow deg={n.delta >= 0 ? 0 : 180} /> {Math.abs(n.delta).toFixed(1)}%
            </span>
          </button>
        </div>
        {hasKids && isOpen && <div style={{ display: "grid", gap: 4, marginTop: 4 }}>{n.children?.map((c) => renderRow(c, depth + 1))}</div>}
      </div>
    );
  };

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Why did revenue move?</div>
        <div style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: MONO }}>Nov vs Oct</div>
      </div>

      <div style={{ display: "grid", gap: 4, marginTop: 12 }}>{renderRow(TREE, 0)}</div>

      <div style={{ display: "flex", marginTop: 13, paddingTop: 11, borderTop: `1px solid ${t.line}`, fontSize: 10.5, color: t.muted }}>
        <span>
          Weakest driver: <b style={{ color: t.ink2, fontWeight: 550 }}>{worst.label}</b>
        </span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, color: t.bad, fontVariantNumeric: "tabular-nums" }}>−{Math.abs(worst.delta).toFixed(1)}%</span>
      </div>
    </div>
  );
}
