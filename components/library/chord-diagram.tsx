"use client";

// Chord Diagram — single file, no dependencies besides React 18+.
// Copy this file into your app as components/chord-diagram.tsx and render <ChordDiagram />.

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

const GROUPS = ["Design", "Engineering", "Product", "Sales", "Support"] as const;
type Group = (typeof GROUPS)[number];

const WEEK: number[][] = [
  [0, 42, 18, 6, 12],
  [28, 0, 70, 18, 24],
  [18, 52, 0, 12, 16],
  [6, 18, 12, 0, 8],
  [16, 22, 16, 10, 0],
];

const MONTH: number[][] = WEEK.map((row) => row.map((n) => Math.round(n * 4.15)));

function rowSum(m: number[][], i: number) {
  return (m[i] ?? []).reduce((a, b) => a + b, 0);
}

export default function ChordDiagram({
  theme = "dark",
  accent = { h: 341, s: 0.72, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100) => `hsl(${accent.h} ${s}% ${l}%)`;
  const [period, setPeriod] = useState<"week" | "month">("week");
  const [group, setGroup] = useState<number | null>(null);
  const [ribbon, setRibbon] = useState<{ from: number; to: number } | null>(null);

  const matrix = period === "week" ? WEEK : MONTH;
  const total = matrix.reduce((s, row) => s + row.reduce((a, b) => a + b, 0), 0);
  const size = 250;
  const cx = size / 2;
  const cy = size / 2;
  const inner = 62;
  const outer = 82;
  const pad = 0.045;
  const spanAll = Math.PI * 2 - pad * GROUPS.length;

  const arcs = GROUPS.map((_, i) => {
    const value = rowSum(matrix, i);
    return { i, value };
  });
  let angle = -Math.PI / 2;
  const placed = arcs.map((arc) => {
    const span = (arc.value / (total || 1)) * spanAll;
    const start = angle;
    const end = angle + span;
    angle = end + pad;
    const subs: { to: number; a0: number; a1: number; v: number }[] = [];
    let cursor = start;
    GROUPS.forEach((_, to) => {
      const v = matrix[arc.i]?.[to] ?? 0;
      const w = arc.value ? (v / arc.value) * span : 0;
      subs.push({ to, a0: cursor, a1: cursor + w, v });
      cursor += w;
    });
    return { ...arc, start, end, subs };
  });

  const polar = (ang: number, r: number) => [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r] as const;

  const annulus = (start: number, end: number) => {
    const large = end - start > Math.PI ? 1 : 0;
    const [ax, ay] = polar(start, outer);
    const [bx, by] = polar(end, outer);
    const [cx2, cy2] = polar(end, inner);
    const [dx, dy] = polar(start, inner);
    return `M ${ax} ${ay} A ${outer} ${outer} 0 ${large} 1 ${bx} ${by} L ${cx2} ${cy2} A ${inner} ${inner} 0 ${large} 0 ${dx} ${dy} Z`;
  };

  const chord = (a0: number, a1: number, b0: number, b1: number) => {
    const [sx, sy] = polar(a0, inner);
    const [ex, ey] = polar(a1, inner);
    const [tx, ty] = polar(b1, inner);
    const [ux, uy] = polar(b0, inner);
    return `M ${sx} ${sy} A ${inner} ${inner} 0 0 1 ${ex} ${ey} Q ${cx} ${cy} ${tx} ${ty} A ${inner} ${inner} 0 0 1 ${ux} ${uy} Q ${cx} ${cy} ${sx} ${sy} Z`;
  };

  const ribbons: { from: number; to: number; d: string; v: number }[] = [];
  placed.forEach((src) => {
    src.subs.forEach((sub) => {
      if (sub.v <= 0 || sub.to === src.i) return;
      const dest = placed[sub.to];
      const back = dest?.subs.find((s) => s.to === src.i);
      if (!dest || !back) return;
      if (src.i > sub.to) return;
      ribbons.push({
        from: src.i,
        to: sub.to,
        v: sub.v + back.v,
        d: chord(sub.a0, sub.a1, back.a0, back.a1),
      });
    });
  });

  const maxArc = placed.reduce((b, a) => (a.value > b.value ? a : b), placed[0]);
  const focusName = group !== null ? GROUPS[group] : null;
  const rib = ribbon ? ribbons.find((r) => (r.from === ribbon.from && r.to === ribbon.to) || (r.from === ribbon.to && r.to === ribbon.from)) : null;

  const hint =
    rib
      ? `${GROUPS[rib.from]} ↔ ${GROUPS[rib.to]} · ${rib.v.toLocaleString()} messages`
      : focusName
        ? `${focusName} · ${rowSum(matrix, group ?? 0).toLocaleString()} sent`
        : "Hover a group to isolate its flows, or a ribbon to read both directions.";

  const step = (dir: number) => {
    setRibbon(null);
    setGroup((g) => {
      const i = g === null ? 0 : (g + dir + GROUPS.length) % GROUPS.length;
      return i;
    });
  };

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(70% 50% at 50% 70%, ${t.accent}16, transparent 70%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="7" cy="8" r="2" />
          <circle cx="17" cy="8" r="2" />
          <circle cx="12" cy="16" r="2" />
          <path d="M9 9.2 11 14M15 9.2 13 14M9 8h6" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Cross-team messages</span>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            gap: 1,
            padding: 2,
            borderRadius: 7,
            background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
            border: `1px solid ${t.line}`,
          }}
        >
          {(["week", "month"] as const).map((p) => (
            <button
              key={p}
              onClick={() => {
                setPeriod(p);
                setGroup(null);
                setRibbon(null);
              }}
              aria-pressed={period === p}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 8px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: period === p ? t.raised : "transparent",
                color: period === p ? t.ink : t.muted,
                boxShadow: period === p ? `0 1px 0 ${t.lineStrong}` : "none",
                textTransform: "capitalize",
              }}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{total.toLocaleString()}</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>messages this {period}</span>
      </div>

      <svg
        width={size}
        height={size}
        style={{ display: "block", margin: "4px auto 0" }}
        role="img"
        aria-label="Chord diagram of cross-team messages"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "Escape") {
            setGroup(null);
            setRibbon(null);
          }
        }}
        onMouseLeave={() => {
          setGroup(null);
          setRibbon(null);
        }}
      >
        {ribbons.map((r) => {
          const hot = rib && ((rib.from === r.from && rib.to === r.to) || (rib.from === r.to && rib.to === r.from));
          const dim = (group !== null && group !== r.from && group !== r.to) || (ribbon && !hot);
          const heavy = r.v === Math.max(...ribbons.map((x) => x.v));
          return (
            <path
              key={`${r.from}-${r.to}`}
              d={r.d}
              fill={t.accent}
              opacity={dim ? 0.05 : hot || heavy ? 0.55 : 0.28}
              onMouseEnter={() => {
                setRibbon({ from: r.from, to: r.to });
                setGroup(null);
              }}
            />
          );
        })}
        {placed.map((arc) => {
          const hot = arc.i === (maxArc?.i ?? 1);
          const dim = group !== null && group !== arc.i;
          return (
            <path
              key={arc.i}
              d={annulus(arc.start, arc.end)}
              fill={hot ? t.accent : A(t.dark ? 48 : 42)}
              opacity={dim ? 0.25 : hot ? 1 : 0.72}
              style={{ filter: hot && group === null ? `drop-shadow(0 0 8px ${t.accent}aa)` : "none", cursor: "default" }}
              onMouseEnter={() => {
                setGroup(arc.i);
                setRibbon(null);
              }}
            />
          );
        })}
        {placed.map((arc) => {
          const mid = (arc.start + arc.end) / 2;
          const [x, y] = polar(mid, outer + 16);
          const cos = Math.cos(mid);
          const anchor = cos > 0.35 ? "start" : cos < -0.35 ? "end" : "middle";
          return (
            <text key={arc.i} x={x} y={y + 3} textAnchor={anchor} fontSize="9" fontFamily={SANS} fill={group === arc.i ? t.ink : t.ink2}>
              {GROUPS[arc.i]}
            </text>
          );
        })}
      </svg>

      <div style={{ position: "relative", fontSize: 11, color: t.ink2, lineHeight: 1.4, minHeight: 32 }}>{hint}</div>
    </div>
  );
}
