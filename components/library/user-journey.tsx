"use client";

// User Journey — single file, no dependencies besides React 18+.
// Copy this file into your app as components/user-journey.tsx and render <UserJourney />.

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

function tone(a: Accent, l: number, alpha?: number) {
  return alpha === undefined
    ? `hsl(${a.h} ${a.s * 100}% ${l}%)`
    : `hsl(${a.h} ${a.s * 100}% ${l}% / ${alpha})`;
}

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type NodeId =
  | "search"
  | "social"
  | "direct"
  | "home"
  | "pricing"
  | "blog"
  | "signed"
  | "left";

type Col = "source" | "landing" | "outcome";

type Flow = { from: NodeId; to: NodeId; value: number; lit: boolean };

const FLOWS: Flow[] = [
  { from: "search", to: "home", value: 2400, lit: true },
  { from: "search", to: "pricing", value: 1100, lit: false },
  { from: "search", to: "blog", value: 600, lit: false },
  { from: "social", to: "home", value: 850, lit: true },
  { from: "social", to: "pricing", value: 850, lit: false },
  { from: "social", to: "blog", value: 500, lit: false },
  { from: "direct", to: "home", value: 650, lit: true },
  { from: "direct", to: "pricing", value: 550, lit: false },
  { from: "direct", to: "blog", value: 600, lit: false },
  { from: "home", to: "signed", value: 2100, lit: true },
  { from: "home", to: "left", value: 1800, lit: false },
  { from: "pricing", to: "signed", value: 130, lit: true },
  { from: "pricing", to: "left", value: 2370, lit: false },
  { from: "blog", to: "left", value: 1700, lit: false },
];

const LABEL: Record<NodeId, string> = {
  search: "Search",
  social: "Social",
  direct: "Direct",
  home: "Home",
  pricing: "Pricing",
  blog: "Blog",
  signed: "Signed up",
  left: "Left",
};

const ACCENT_NODE = new Set<NodeId>(["search", "social", "direct", "home", "signed"]);

function sumFrom(id: NodeId) {
  return FLOWS.filter((f) => f.from === id).reduce((s, f) => s + f.value, 0);
}
function sumTo(id: NodeId) {
  return FLOWS.filter((f) => f.to === id).reduce((s, f) => s + f.value, 0);
}

const TOTAL = sumFrom("search") + sumFrom("social") + sumFrom("direct");
const SIGNED = sumTo("signed");

const GAP = 6;
const TOP = 2;
const BAND = 142;
const SCALE = (BAND - GAP * 2) / (TOTAL || 1);

const BAR: Record<Col, number> = { source: 64, landing: 158, outcome: 246 };
const BAR_W = 6;
const VB_W = 326;
const VB_H = TOP + BAND + 4;

type Laid = { id: NodeId; label: string; value: number; col: Col; y: number; h: number };
type Ribbon = Flow & { x0: number; x1: number; y0: number; h0: number; y1: number; h1: number };

function stack(ids: NodeId[], col: Col, valueOf: (id: NodeId) => number): Laid[] {
  const heights = ids.map((id) => valueOf(id) * SCALE);
  const used = heights.reduce((s, h) => s + h, 0) + GAP * Math.max(0, ids.length - 1);
  let y = TOP + (BAND - used) / 2;
  return ids.map((id, i) => {
    const h = heights[i];
    const node = { id, label: LABEL[id], value: valueOf(id), col, y, h };
    y += h + GAP;
    return node;
  });
}

function build() {
  const nodes = [
    ...stack(["search", "social", "direct"], "source", sumFrom),
    ...stack(["home", "pricing", "blog"], "landing", sumTo),
    ...stack(["signed", "left"], "outcome", sumTo),
  ];
  const byId: Record<string, Laid> = {};
  const outY: Record<string, number> = {};
  const inY: Record<string, number> = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
    outY[n.id] = n.y;
    inY[n.id] = n.y;
  });
  const ribbons: Ribbon[] = FLOWS.map((f) => {
    const a = byId[f.from];
    const b = byId[f.to];
    const h0 = (f.value / (a.value || 1)) * a.h;
    const h1 = (f.value / (b.value || 1)) * b.h;
    const y0 = outY[f.from];
    const y1 = inY[f.to];
    outY[f.from] += h0;
    inY[f.to] += h1;
    return {
      ...f,
      x0: BAR[a.col] + BAR_W,
      x1: BAR[b.col],
      y0,
      h0,
      y1,
      h1,
    };
  });
  return { nodes, ribbons };
}

const LAYOUT = build();

function commas(n: number) {
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function ribbonPath(r: Ribbon) {
  const c = (r.x0 + r.x1) / 2;
  const y0b = r.y0 + r.h0;
  const y1b = r.y1 + r.h1;
  return `M ${r.x0} ${r.y0} C ${c} ${r.y0}, ${c} ${r.y1}, ${r.x1} ${r.y1} L ${r.x1} ${y1b} C ${c} ${y1b}, ${c} ${y0b}, ${r.x0} ${y0b} Z`;
}

function flowKey(f: Flow) {
  return `${f.from}>${f.to}`;
}

function nodeRelated(hover: string | null, id: string) {
  if (!hover) return true;
  if (hover === id) return true;
  return FLOWS.some((f) => {
    if (hover === flowKey(f)) return f.from === id || f.to === id;
    return (f.from === hover && f.to === id) || (f.to === hover && f.from === id);
  });
}

function ribbonRelated(hover: string | null, f: Flow) {
  if (!hover) return true;
  if (hover === flowKey(f)) return true;
  return hover === f.from || hover === f.to;
}

export default function UserJourney({
  theme = "dark",
  accent = { h: 341, s: 0.73, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [hover, setHover] = useState<string | null>(null);

  const pct = ((SIGNED / (TOTAL || 1)) * 100).toFixed(1);
  const caption = describe(hover);

  const paint = [...LAYOUT.ribbons].sort((a, b) => rank(a) - rank(b));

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
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% -20%, ${tone(accent, 66, 0.08)}, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle cx="6" cy="7" r="2.2" />
            <circle cx="6" cy="17" r="2.2" />
            <circle cx="18" cy="12" r="2.2" />
            <path d="M8.2 7H12a4 4 0 0 1 4 3.2" />
            <path d="M8.2 17H12a4 4 0 0 0 4-3.2" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>User journey</span>
          <span
            style={{
              marginLeft: "auto",
              fontFamily: MONO,
              fontSize: 9,
              letterSpacing: "0.12em",
              color: t.muted,
              textTransform: "uppercase",
            }}
          >
            Last 30 days
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
            {pct}%
          </span>
          <span style={{ fontSize: 12.5, color: t.ink2 }}>reached signed up</span>
        </div>
        <div style={{ marginTop: 2, minHeight: 16, fontSize: 11.5, color: hover ? t.ink2 : t.muted }}>
          {caption}
        </div>

        <svg
          width="100%"
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          role="img"
          aria-label={`User journey, ${pct} percent signed up`}
          style={{ display: "block", marginTop: 8, overflow: "visible" }}
          onMouseLeave={() => setHover(null)}
        >
          {paint.map((r) => {
            const related = ribbonRelated(hover, r);
            const hero = r.from === "home" && r.to === "signed";
            const litOpacity = Math.min(0.94, 0.4 + (r.value / 2400) * 0.5);
            const opacity = related ? (r.lit ? litOpacity : 1) : 0.06;
            return (
              <path
                key={flowKey(r)}
                d={ribbonPath(r)}
                fill={r.lit ? t.accent : t.dark ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.16)"}
                opacity={opacity}
                onMouseEnter={() => setHover(flowKey(r))}
                style={{
                  cursor: "pointer",
                  transition: "opacity .15s ease",
                  filter: hero && related ? `drop-shadow(0 0 7px ${tone(accent, 62, 0.7)})` : undefined,
                }}
              />
            );
          })}

          {LAYOUT.nodes.map((n) => {
            const related = nodeRelated(hover, n.id);
            const accented = ACCENT_NODE.has(n.id);
            const hero = n.id === "home" || n.id === "signed";
            const fade = n.id === "social" ? 0.72 : n.id === "direct" ? 0.55 : 1;
            return (
              <g key={n.id} onMouseEnter={() => setHover(n.id)} style={{ cursor: "pointer" }}>
                <rect x={BAR[n.col] - 7} y={n.y} width={BAR_W + 14} height={n.h} fill="transparent" />
                <rect
                  x={BAR[n.col]}
                  y={n.y}
                  width={BAR_W}
                  height={Math.max(n.h, 1)}
                  rx={2}
                  fill={accented ? t.accent : t.muted}
                  opacity={related ? (accented ? fade : 0.9) : 0.18}
                  style={{
                    filter: hero && related ? `drop-shadow(0 0 5px ${tone(accent, 62, 0.8)})` : undefined,
                  }}
                />
              </g>
            );
          })}

          {LAYOUT.nodes.filter((n) => n.col === "source").map((n) => {
            const mid = n.y + n.h / 2;
            const related = nodeRelated(hover, n.id);
            return (
              <g key={`l-${n.id}`} opacity={related ? 1 : 0.3} onMouseEnter={() => setHover(n.id)} style={{ cursor: "pointer" }}>
                <text x={BAR.source - 8} y={mid - 1} textAnchor="end" fill={t.ink} fontFamily={SANS} fontSize={11} fontWeight={600}>
                  {n.label}
                </text>
                <text
                  x={BAR.source - 8}
                  y={mid + 12}
                  textAnchor="end"
                  fill={t.muted}
                  fontFamily={MONO}
                  fontSize={9}
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {commas(n.value)}
                </text>
              </g>
            );
          })}

          {LAYOUT.nodes.filter((n) => n.col === "landing").map((n) => {
            const related = nodeRelated(hover, n.id);
            return (
              <text
                key={`l-${n.id}`}
                x={BAR.landing + BAR_W + 6}
                y={n.y + n.h / 2}
                dominantBaseline="middle"
                fill={n.id === "home" ? t.ink : t.ink2}
                fontFamily={SANS}
                fontSize={10.5}
                fontWeight={n.id === "home" ? 650 : 500}
                stroke={t.bg}
                strokeWidth={4}
                paintOrder="stroke"
                opacity={related ? 1 : 0.3}
                onMouseEnter={() => setHover(n.id)}
                style={{ cursor: "pointer" }}
              >
                {n.label}
              </text>
            );
          })}

          {LAYOUT.nodes.filter((n) => n.col === "outcome").map((n) => {
            const mid = n.y + n.h / 2;
            const related = nodeRelated(hover, n.id);
            const hot = n.id === "signed";
            return (
              <g key={`l-${n.id}`} opacity={related ? 1 : 0.3} onMouseEnter={() => setHover(n.id)} style={{ cursor: "pointer" }}>
                <text
                  x={BAR.outcome + BAR_W + 8}
                  y={mid - 1}
                  fill={hot ? t.accent : t.ink}
                  fontFamily={SANS}
                  fontSize={11}
                  fontWeight={600}
                >
                  {n.label}
                </text>
                <text
                  x={BAR.outcome + BAR_W + 8}
                  y={mid + 12}
                  fill={hot ? t.accent : t.muted}
                  fontFamily={MONO}
                  fontSize={9}
                  opacity={hot ? 0.85 : 1}
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {commas(n.value)}
                </text>
              </g>
            );
          })}
        </svg>

        <div
          style={{
            display: "flex",
            marginTop: 2,
            fontFamily: MONO,
            fontSize: 9,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: t.muted,
          }}
        >
          <span style={{ width: "32%" }}>Source</span>
          <span style={{ width: "36%", textAlign: "center" }}>Landing</span>
          <span style={{ width: "32%", textAlign: "right", color: t.accent }}>Outcome</span>
        </div>
      </div>
    </div>
  );
}

function rank(r: Flow) {
  if (r.from === "home" && r.to === "signed") return 2;
  return r.lit ? 1 : 0;
}

function describe(hover: string | null) {
  if (!hover) return `${commas(TOTAL)} visits in this period`;
  if (hover.includes(">")) {
    const [a, b] = hover.split(">") as [NodeId, NodeId];
    const f = FLOWS.find((x) => x.from === a && x.to === b);
    return `${LABEL[a]} → ${LABEL[b]} · ${commas(f?.value ?? 0)} visits`;
  }
  const id = hover as NodeId;
  const node = LAYOUT.nodes.find((n) => n.id === id);
  return `${LABEL[id]} · ${commas(node?.value ?? 0)} visits`;
}
