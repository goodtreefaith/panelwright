"use client";

// Sunburst — single file, no dependencies besides React 18+.
// Copy this file into your app as components/sunburst.tsx and render <Sunburst />.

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

const MONO = "ui-monospace, monospace";

type Child = { name: string; value: number };
type Group = { name: string; color: string; children: Child[] };

const TREE: Group[] = [
  { name: "Engineering", color: "#4b5bd6", children: [{ name: "Platform", value: 14 }, { name: "Product", value: 22 }, { name: "Mobile", value: 9 }] },
  { name: "Go-to-market", color: "#3f9aa8", children: [{ name: "Sales", value: 16 }, { name: "Marketing", value: 8 }] },
  { name: "Operations", color: "#b8791a", children: [{ name: "Finance", value: 6 }, { name: "People", value: 5 }, { name: "Legal", value: 3 }] },
  { name: "Support", color: "#1f8a5b", children: [{ name: "Tier 1", value: 11 }, { name: "Tier 2", value: 6 }] },
];

export default function Sunburst({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<{ g: number; c: number | null } | null>(null);

  const size = 220;
  const cx = size / 2;
  const r0 = 34;
  const r1 = 66;
  const r2 = 104;
  const total = TREE.reduce((a, g) => a + g.children.reduce((s, c) => s + c.value, 0), 0) || 1;
  const pt = (r: number, a: number) => `${(cx + Math.cos(a) * r).toFixed(2)},${(cx + Math.sin(a) * r).toFixed(2)}`;
  const arc = (ri: number, ro: number, a0: number, a1: number) => {
    const large = a1 - a0 > Math.PI ? 1 : 0;
    return `M ${pt(ro, a0)} A ${ro} ${ro} 0 ${large} 1 ${pt(ro, a1)} L ${pt(ri, a1)} A ${ri} ${ri} 0 ${large} 0 ${pt(ri, a0)} Z`;
  };

  let cursor = -Math.PI / 2;
  const segs: { g: number; c: number | null; d: string; color: string; op: number }[] = [];
  TREE.forEach((g, gi) => {
    const gv = g.children.reduce((a, c) => a + c.value, 0);
    const ga0 = cursor;
    const ga1 = cursor + (gv / total) * Math.PI * 2;
    segs.push({ g: gi, c: null, d: arc(r0, r1 - 1.5, ga0 + 0.008, ga1 - 0.008), color: g.color, op: 1 });
    let ca = ga0;
    g.children.forEach((c, ci) => {
      const next = ca + (c.value / total) * Math.PI * 2;
      segs.push({ g: gi, c: ci, d: arc(r1 + 1.5, r2, ca + 0.008, next - 0.008), color: g.color, op: 0.55 });
      ca = next;
    });
    cursor = ga1;
  });

  const label = hover === null ? null : hover.c === null ? TREE[hover.g].name : TREE[hover.g].children[hover.c].name;
  const value = hover === null ? total : hover.c === null ? TREE[hover.g].children.reduce((a, c) => a + c.value, 0) : TREE[hover.g].children[hover.c].value;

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
        display: "flex",
        gap: 12,
        alignItems: "center",
      }}
    >
      <svg width={size} height={size} style={{ flexShrink: 0, marginLeft: -22, marginRight: -22 }} onMouseLeave={() => setHover(null)}>
        {segs.map((s, i) => {
          const dim = hover !== null && hover.g !== s.g;
          let op = s.op;
          if (hover !== null && !dim) {
            if (hover.c === null) op = s.c === null ? 1 : 0.8;
            else op = s.c === hover.c ? 1 : s.c === null ? 0.85 : 0.45;
          }
          return (
            <path
              key={i}
              d={s.d}
              fill={s.color}
              opacity={dim ? 0.18 : op}
              onMouseEnter={() => setHover({ g: s.g, c: s.c })}
              style={{ transition: "opacity 0.15s ease", cursor: "default" }}
            />
          );
        })}
        <text x={cx} y={cx - 1} textAnchor="middle" fontSize="17" fontWeight="600" fill={t.ink} fontFamily={MONO}>{value}</text>
        <text x={cx} y={cx + 11} textAnchor="middle" fontSize="8" fill={t.muted} fontFamily={MONO}>{label === null ? "people" : label.slice(0, 12)}</text>
      </svg>

      <div style={{ display: "grid", gap: 7, flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Headcount</div>
        {TREE.map((g, gi) => {
          const gv = g.children.reduce((a, c) => a + c.value, 0);
          return (
            <div
              key={g.name}
              onMouseEnter={() => setHover({ g: gi, c: null })}
              onMouseLeave={() => setHover(null)}
              style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, opacity: hover === null || hover.g === gi ? 1 : 0.4, transition: "opacity 0.15s ease" }}
            >
              <span style={{ width: 8, height: 8, borderRadius: 2, background: g.color, flexShrink: 0 }} />
              <span style={{ color: t.ink2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{g.name}</span>
              <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{gv}</span>
            </div>
          );
        })}
        <div style={{ fontSize: 10, color: t.muted, marginTop: 2 }}>Inner: department · Outer: team</div>
      </div>
    </div>
  );
}
