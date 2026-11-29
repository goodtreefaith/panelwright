"use client";

// Sunburst — single file, no dependencies besides React 18+.
// Copy this file into your app as components/sunburst.tsx and render <Sunburst />.

import { useState } from "react";

type Accent = { h: number; s: number; v: number };

function kit(theme: "light" | "dark", a: Accent) {
  const A = (l: number, s = a.s * 100) => `hsl(${a.h} ${s}% ${l}%)`;
  const dark = theme === "dark";
  return {
    dark,
    bg: dark ? "#181818" : "#ffffff",
    raised: dark ? "#202020" : "#f6f6f5",
    sunken: dark ? "#141414" : "#fafafa",
    ink: dark ? "#f5f5f4" : "#101010",
    ink2: dark ? "#a3a3a1" : "#4a4a48",
    muted: dark ? "#6f6f6d" : "#8a8a86",
    line: dark ? "rgba(255,255,255,0.075)" : "rgba(0,0,0,0.085)",
    lineStrong: dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.16)",
    accent: A(dark ? 66 : 46),
    accentSoft: A(dark ? 22 : 92),
    accentGlow: `0 0 20px ${A(62)}55`,
    ok: dark ? "#3ddc97" : "#12855a",
    warn: dark ? "#f0b354" : "#a86a10",
    bad: dark ? "#f2705f" : "#bf4132",
  };
}

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Node = { name: string; value: number; children?: Node[] };

const TREE: Node[] = [
  { name: "Compute", value: 7360, children: [{ name: "EC2", value: 3100 }, { name: "Lambda", value: 2460 }, { name: "Fargate", value: 1800 }] },
  { name: "Storage", value: 6020, children: [{ name: "S3", value: 3520 }, { name: "EBS", value: 2500 }] },
  { name: "AI", value: 5800, children: [{ name: "Inference", value: 3600 }, { name: "Training", value: 2200 }] },
  { name: "Network", value: 3120, children: [{ name: "Transfer", value: 1900 }, { name: "DNS", value: 1220 }] },
];

const TOTAL = TREE.reduce((s, n) => s + n.value, 0);

type Seg = { name: string; value: number; a0: number; a1: number; group: string; depth: number; index: number };

function layout(nodes: Node[], a0: number, a1: number, gap: number, depth: number, group: string) {
  const sum = nodes.reduce((s, n) => s + n.value, 0) || 1;
  const segs: Seg[] = [];
  let a = a0;
  nodes.forEach((n, index) => {
    const span = ((a1 - a0) * n.value) / sum;
    segs.push({ name: n.name, value: n.value, a0: a + gap, a1: a + span - gap, group: depth === 0 ? n.name : group, depth, index });
    a += span;
  });
  return segs;
}

function slice(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const p = (r: number, a: number) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  const [x0, y0] = p(r1, a0);
  const [x1, y1] = p(r1, a1);
  const [x2, y2] = p(r0, a1);
  const [x3, y3] = p(r0, a0);
  return `M ${x0} ${y0} A ${r1} ${r1} 0 ${large} 1 ${x1} ${y1} L ${x2} ${y2} A ${r0} ${r0} 0 ${large} 0 ${x3} ${y3} Z`;
}

const money = (n: number) => `$${n.toLocaleString()}`;

export default function Sunburst({
  theme = "dark",
  accent = { h: 222, s: 0.68, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100) => `hsl(${accent.h} ${s}% ${l}%)`;
  const [drill, setDrill] = useState<string | null>(null);
  const [cursor, setCursor] = useState(0);

  const root = drill ? TREE.find((n) => n.name === drill) : null;
  const innerNodes = root?.children ?? TREE;
  const inner = layout(innerNodes, -Math.PI / 2, Math.PI * 1.5, 0.02, 0, root?.name ?? "");
  const outer: Seg[] = [];
  if (!root) {
    TREE.forEach((group) => {
      const parent = inner.find((s) => s.name === group.name);
      if (!parent || !group.children) return;
      outer.push(...layout(group.children, parent.a0 - 0.02, parent.a1 + 0.02, 0.012, 1, group.name));
    });
  }
  const flat = [...inner, ...outer];
  const active = flat[Math.min(cursor, Math.max(0, flat.length - 1))] ?? flat[0];
  const shownAmount = active ? active.value : (root ? root.value : TOTAL);

  const size = 230;
  const cx = size / 2;
  const cy = size / 2;

  const tone = (seg: Seg, hero: boolean) => {
    if (hero) return t.accent;
    const base = t.dark ? 58 - seg.depth * 8 - seg.index * 7 : 42 - seg.index * 4;
    return A(Math.max(28, base));
  };

  const move = (dir: number) => setCursor((c) => (c + dir + flat.length) % (flat.length || 1));

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinejoin="round" aria-hidden>
          <path d="M7 18h11a4 4 0 0 0 .2-8 5.5 5.5 0 0 0-10.5 1.5A3.4 3.4 0 0 0 7 18Z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Cloud spend</span>
        {drill && (
          <button type="button" onClick={() => { setDrill(null); setCursor(0); }} style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 11, cursor: "pointer" }}>
            Back
          </button>
        )}
      </div>

      <div
        style={{ position: "relative", display: "grid", placeItems: "center", marginTop: 6, outline: "none" }}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); move(1); }
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); move(-1); }
          if (e.key === "Enter" && active && active.depth === 0 && !drill) { setDrill(active.name); setCursor(0); }
          if (e.key === "Escape" || e.key === "Backspace") { setDrill(null); setCursor(0); }
        }}
      >
        <svg width={size} height={size} role="img" aria-label={`Cloud spend sunburst, total ${money(TOTAL)}`}>
          {outer.map((seg, i) => {
            const hero = active?.name === seg.name && active.depth === 1;
            return (
              <path
                key={seg.name}
                d={slice(cx, cy, 86, 108, seg.a0, seg.a1)}
                fill={tone(seg, hero || (cursor === 0 && i === 0 && !drill))}
                opacity={hero ? 1 : 0.9}
                style={{ cursor: "pointer", filter: hero || (i === 0 && cursor === 0) ? `drop-shadow(0 0 6px ${t.accent}aa)` : undefined }}
                onMouseEnter={() => setCursor(inner.length + i)}
                onClick={() => setCursor(inner.length + i)}
              />
            );
          })}
          {inner.map((seg, i) => {
            const hero = active?.name === seg.name && active.depth === 0;
            const r0 = drill ? 64 : 58;
            const r1 = drill ? 104 : 82;
            return (
              <path
                key={seg.name}
                d={slice(cx, cy, r0, r1, seg.a0, seg.a1)}
                fill={tone(seg, hero)}
                style={{ cursor: "pointer", filter: hero ? `drop-shadow(0 0 6px ${t.accent}88)` : undefined }}
                onMouseEnter={() => setCursor(i)}
                onClick={() => { if (!drill) { setDrill(seg.name); setCursor(0); } else setCursor(i); }}
              />
            );
          })}
          <circle cx={cx} cy={cy} r={drill ? 56 : 50} fill={t.dark ? "#141414" : "#fbfbfa"} stroke={t.line} style={{ cursor: drill ? "pointer" : "default" }} onClick={() => { if (drill) { setDrill(null); setCursor(0); } }} />
          <text x={cx} y={cy - 16} textAnchor="middle" fontSize="8" fontFamily={MONO} fill={t.muted} letterSpacing="0.12em">
            {active ? active.name.toUpperCase() : "TOTAL"}
          </text>
          <text x={cx} y={cy + 8} textAnchor="middle" fontSize="20" fontWeight="600" fill={t.ink} fontFamily={SANS} letterSpacing="-0.03em">
            {money(shownAmount)}
          </text>
          <text x={cx} y={cy + 26} textAnchor="middle" fontSize="10" fill={t.muted} fontFamily={SANS}>
            {drill ? drill : "4 groups"}
          </text>
        </svg>
      </div>

      <p style={{ position: "relative", margin: "4px 8px 0", textAlign: "center", fontSize: 11.5, lineHeight: 1.4, color: t.muted }}>
        {drill ? "Click the center or press escape to go back." : "Hover or use the arrow keys to read a segment. Click a group to open it."}
      </p>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 18px", marginTop: 12 }}>
        {TREE.map((g, i) => {
          const pct = Math.round((g.value / TOTAL) * 100);
          const on = drill === g.name || active?.group === g.name;
          return (
            <button
              key={g.name}
              type="button"
              onClick={() => { setDrill(g.name); setCursor(0); }}
              style={{ display: "flex", alignItems: "center", gap: 6, border: 0, background: "transparent", color: t.ink, font: "inherit", fontSize: 12.5, cursor: "pointer", padding: 0, textAlign: "left" }}
            >
              <span style={{ width: 8, height: 8, borderRadius: 2, background: i === 0 ? t.accent : A(t.dark ? 56 - i * 8 : 48), boxShadow: i === 0 ? t.accentGlow : "none" }} />
              <span style={{ color: on ? t.ink : t.ink2 }}>{g.name}</span>
              <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: t.muted }}>{pct}%</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
