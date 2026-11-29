"use client";

// Network Graph — single file, no dependencies besides React 18+.
// Copy this file into your app as components/network-graph.tsx and render <NetworkGraph />.

import { useEffect, useRef, useState } from "react";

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

type Cat = "client" | "service" | "async" | "data";

type GNode = {
  id: string;
  cat: Cat;
  r: number;
  x: number;
  y: number;
  pin: boolean;
};

const VW = 328;
const VH = 196;

const SEED_NODES: GNode[] = [
  { id: "vector-db", cat: "data", r: 6.5, x: 36, y: 112, pin: false },
  { id: "search", cat: "service", r: 8, x: 86, y: 58, pin: false },
  { id: "postgres", cat: "data", r: 8, x: 112, y: 122, pin: false },
  { id: "llm", cat: "async", r: 8, x: 158, y: 34, pin: false },
  { id: "api", cat: "service", r: 16, x: 176, y: 104, pin: false },
  { id: "worker", cat: "async", r: 7, x: 148, y: 150, pin: false },
  { id: "auth", cat: "service", r: 8, x: 214, y: 58, pin: false },
  { id: "queue", cat: "async", r: 7.5, x: 232, y: 90, pin: false },
  { id: "redis", cat: "data", r: 7, x: 246, y: 136, pin: false },
  { id: "web", cat: "client", r: 11, x: 292, y: 72, pin: false },
  { id: "billing", cat: "service", r: 7, x: 186, y: 176, pin: false },
];

const LINKS: [string, string][] = [
  ["web", "api"],
  ["web", "queue"],
  ["queue", "api"],
  ["api", "auth"],
  ["api", "llm"],
  ["api", "postgres"],
  ["api", "worker"],
  ["api", "redis"],
  ["api", "billing"],
  ["auth", "llm"],
  ["search", "llm"],
  ["search", "postgres"],
  ["search", "vector-db"],
  ["postgres", "worker"],
  ["worker", "billing"],
];

function mulberry32(seed: number) {
  let s = seed;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function relax(nodes: GNode[], energy: number, free: boolean) {
  const next = nodes.map((n) => ({ ...n }));
  const byId = new Map(next.map((n) => [n.id, n]));
  for (const [aId, bId] of LINKS) {
    const a = byId.get(aId);
    const b = byId.get(bId);
    if (!a || !b) continue;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy) || 1;
    const rest = free ? 62 : dist;
    const k = ((dist - rest) / dist) * 0.12 * energy;
    if (!a.pin && free) {
      a.x += dx * k;
      a.y += dy * k;
    }
    if (!b.pin && free) {
      b.x -= dx * k;
      b.y -= dy * k;
    }
  }
  for (let i = 0; i < next.length; i++) {
    for (let j = i + 1; j < next.length; j++) {
      const a = next[i];
      const b = next[j];
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 1;
      const min = a.r + b.r + 16;
      if (dist < min) {
        const push = ((min - dist) / dist) * 0.35;
        if (!a.pin) {
          a.x -= dx * push;
          a.y -= dy * push;
        }
        if (!b.pin) {
          b.x += dx * push;
          b.y += dy * push;
        }
      }
    }
  }
  for (const n of next) {
    if (n.pin) continue;
    if (free) {
      n.x += (VW / 2 - n.x) * 0.02 * energy;
      n.y += (VH / 2 - n.y) * 0.02 * energy;
    }
    n.x = Math.max(n.r + 8, Math.min(VW - n.r - 8, n.x));
    n.y = Math.max(n.r + 6, Math.min(VH - n.r - 14, n.y));
  }
  return next;
}

const OPACITY: Record<Cat, number> = { client: 0.95, service: 0.72, async: 0.5, data: 0.38 };

export default function NetworkGraph({
  theme = "dark",
  accent = { h: 221, s: 0.66, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [nodes, setNodes] = useState<GNode[]>(SEED_NODES);
  const [gen, setGen] = useState(0);
  const [free, setFree] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [focus, setFocus] = useState(0);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (gen === 0) return;
    let energy = 1;
    let id = 0;
    const step = () => {
      energy *= 0.94;
      setNodes((prev) => relax(prev, energy, true));
      if (energy > 0.12) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [gen]);

  const local = (e: { clientX: number; clientY: number }) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const p = pt.matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  };

  const neighbors = new Set<string>();
  if (hover) {
    neighbors.add(hover);
    for (const [a, b] of LINKS) {
      if (a === hover) neighbors.add(b);
      if (b === hover) neighbors.add(a);
    }
  }

  const byId = new Map(nodes.map((n) => [n.id, n]));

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
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="6" cy="7" r="2" />
          <circle cx="17" cy="6" r="2" />
          <circle cx="12" cy="16" r="2" />
          <path d="M8 8l3 6M15 8l-2 6" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Service map</span>
        <button
          onClick={() => {
            const rand = mulberry32((Date.now() % 100000) + gen);
            setFree(true);
            setNodes((prev) =>
              prev.map((n) => ({
                ...n,
                pin: false,
                x: 28 + rand() * (VW - 56),
                y: 18 + rand() * (VH - 40),
              })),
            );
            setGen((g) => g + 1);
          }}
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 4,
            border: `1px solid ${t.line}`,
            background: "transparent",
            color: t.ink2,
            borderRadius: 8,
            padding: "3px 8px",
            font: "inherit",
            fontSize: 10.5,
            cursor: "pointer",
          }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M4 8h4l2-3h4l2 3h4v11H4z" />
            <path d="M9 13h6M12 10v6" />
          </svg>
          Shuffle
        </button>
      </div>

      <div style={{ marginTop: 10, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em" }}>{nodes.length}</span>
        <span style={{ fontSize: 12.5, color: t.ink2 }}>nodes · {LINKS.length} links</span>
      </div>

      <svg
        ref={svgRef}
        width="100%"
        height={VH}
        viewBox={`0 0 ${VW} ${VH}`}
        role="img"
        aria-label="Service dependency graph"
        tabIndex={0}
        onMouseLeave={() => setHover(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowDown") setFocus((i) => (i + 1) % nodes.length);
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") setFocus((i) => (i - 1 + nodes.length) % nodes.length);
          if (e.key === "Enter") {
            const id = nodes[focus]?.id;
            if (!id) return;
            setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, pin: !n.pin } : n)));
            setFree(true);
            setGen((g) => g + 1);
          }
        }}
        style={{
          display: "block",
          marginTop: 6,
          borderRadius: 10,
          backgroundColor: t.sunken,
          backgroundImage: `radial-gradient(${t.lineStrong} 0.7px, transparent 0.8px)`,
          backgroundSize: "12px 12px",
          outline: "none",
          touchAction: "none",
        }}
      >
        {LINKS.map(([aId, bId]) => {
          const a = byId.get(aId);
          const b = byId.get(bId);
          if (!a || !b) return null;
          const lit = !hover || (neighbors.has(aId) && neighbors.has(bId));
          return (
            <line
              key={`${aId}-${bId}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={t.ink2}
              strokeWidth={1.1}
              opacity={lit ? 0.55 : 0.08}
            />
          );
        })}
        {nodes.map((n, i) => {
          const hero = n.id === "api";
          const lit = !hover || neighbors.has(n.id) || i === focus;
          return (
            <g
              key={n.id}
              onPointerDown={(e) => {
                const p = local(e);
                drag.current = { id: n.id, dx: p.x - n.x, dy: p.y - n.y };
                setNodes((prev) => prev.map((node) => (node.id === n.id ? { ...node, pin: true } : node)));
                (e.currentTarget as SVGGElement).setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!drag.current || drag.current.id !== n.id) return;
                const p = local(e);
                const x = p.x - drag.current.dx;
                const y = p.y - drag.current.dy;
                setNodes((prev) => prev.map((node) => (node.id === n.id ? { ...node, x, y, pin: true } : node)));
              }}
              onPointerUp={() => {
                drag.current = null;
              }}
              onDoubleClick={() => {
                setNodes((prev) => prev.map((node) => (node.id === n.id ? { ...node, pin: false } : node)));
                setFree(true);
                setGen((g) => g + 1);
              }}
              onMouseEnter={() => {
                setHover(n.id);
                setFocus(i);
              }}
              style={{ cursor: "grab" }}
            >
              <circle
                cx={n.x}
                cy={n.y}
                r={n.r}
                fill={t.accent}
                opacity={lit ? (hero ? 1 : OPACITY[n.cat]) : 0.15}
                style={{ filter: hero ? `drop-shadow(0 0 8px ${t.accent})` : "none" }}
              />
              {n.pin && <circle cx={n.x} cy={n.y} r={n.r + 3} fill="none" stroke={t.ink} strokeWidth="1" opacity={0.7} />}
              <text x={n.x} y={n.y + n.r + 10} textAnchor="middle" fontSize="8" fontFamily={MONO} fill={lit ? t.ink2 : t.muted}>
                {n.id}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={{ display: "flex", gap: 12, marginTop: 8, fontSize: 10, color: t.muted }}>
        {(["client", "service", "async", "data"] as const).map((c) => (
          <span key={c} style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: c === "client" ? 8 : 6, height: c === "client" ? 8 : 6, borderRadius: 4, background: t.accent, opacity: OPACITY[c] }} />
            {c}
          </span>
        ))}
      </div>
      <div style={{ marginTop: 4, fontSize: 10.5, color: t.muted }}>
        {free ? "Settling. " : ""}Drag a node to pin it. Double-click to release.
      </div>
    </div>
  );
}
