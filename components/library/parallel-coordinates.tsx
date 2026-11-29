"use client";

// Parallel Coordinates — single file, no dependencies besides React 18+.
// Copy this file into your app as components/parallel-coordinates.tsx and render <ParallelCoordinates />.

import { useRef, useState } from "react";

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

type Key = "price" | "battery" | "weight" | "cpu" | "rating";
type Cat = "Ultrabook" | "Gaming" | "Pro" | "Budget";

type Laptop = { name: string; cat: Cat } & Record<Key, number>;

const AXES: { key: Key; label: string; min: number; max: number; invert: boolean; top: string; bot: string }[] = [
  { key: "price", label: "Price", min: 600, max: 3200, invert: true, top: "$600", bot: "$3,200" },
  { key: "battery", label: "Battery", min: 6, max: 22, invert: false, top: "22 h", bot: "6 h" },
  { key: "weight", label: "Weight", min: 0.9, max: 2.6, invert: true, top: "0.9 kg", bot: "2.6 kg" },
  { key: "cpu", label: "CPU", min: 40, max: 100, invert: false, top: "100", bot: "40" },
  { key: "rating", label: "Rating", min: 3, max: 5, invert: false, top: "5.0", bot: "3.0" },
];

const LAPTOPS: Laptop[] = [
  { name: "Air 13", cat: "Ultrabook", price: 1420, battery: 18, weight: 1.12, cpu: 76, rating: 4.6 },
  { name: "Zen 14", cat: "Ultrabook", price: 1280, battery: 20, weight: 1.18, cpu: 70, rating: 4.4 },
  { name: "Spectre", cat: "Ultrabook", price: 1680, battery: 17, weight: 1.28, cpu: 82, rating: 4.7 },
  { name: "Pro 16", cat: "Pro", price: 2420, battery: 22, weight: 1.55, cpu: 94, rating: 4.8 },
  { name: "Elite", cat: "Pro", price: 2100, battery: 16.4, weight: 1.72, cpu: 88, rating: 4.3 },
  { name: "Swift", cat: "Ultrabook", price: 1090, battery: 13.5, weight: 1.24, cpu: 64, rating: 4.1 },
  { name: "Gram", cat: "Ultrabook", price: 1520, battery: 15.2, weight: 0.99, cpu: 72, rating: 4.5 },
  { name: "ZBook", cat: "Pro", price: 2740, battery: 9.5, weight: 2.15, cpu: 96, rating: 4.2 },
  { name: "Precision", cat: "Pro", price: 3120, battery: 7.5, weight: 2.4, cpu: 98, rating: 4.0 },
  { name: "Blade", cat: "Gaming", price: 2890, battery: 6.8, weight: 2.28, cpu: 99, rating: 4.5 },
  { name: "Legion", cat: "Gaming", price: 1760, battery: 8.4, weight: 2.48, cpu: 91, rating: 4.1 },
  { name: "Idea", cat: "Budget", price: 740, battery: 8, weight: 1.95, cpu: 48, rating: 3.6 },
  { name: "Aspire", cat: "Budget", price: 680, battery: 11, weight: 2.08, cpu: 52, rating: 3.4 },
];

const CATS: Cat[] = ["Ultrabook", "Gaming", "Pro", "Budget"];

function yOf(v: number, min: number, max: number, invert: boolean, h: number) {
  const t = (v - min) / (max - min || 1);
  const u = invert ? t : 1 - t;
  return u * h;
}

function vOf(y: number, min: number, max: number, invert: boolean, h: number) {
  const u = Math.min(1, Math.max(0, y / (h || 1)));
  const t = invert ? u : 1 - u;
  return min + t * (max - min);
}

export default function ParallelCoordinates({
  theme = "dark",
  accent = { h: 255, s: 0.59, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [brushes, setBrushes] = useState<Partial<Record<Key, [number, number]>>>({ battery: [16, 22] });
  const [cat, setCat] = useState<Cat | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [axisFocus, setAxisFocus] = useState<Key>("battery");
  const drag = useRef<{ key: Key; anchor: number } | null>(null);

  const plotW = 328;
  const plotH = 132;
  const xAt = (i: number) => (AXES.length === 1 ? plotW / 2 : (i / (AXES.length - 1)) * plotW);

  const passesAxes = (laptop: Laptop, ignoreCat = true) => {
    if (!ignoreCat && cat && laptop.cat !== cat) return false;
    return AXES.every((axis) => {
      const range = brushes[axis.key];
      if (!range) return true;
      const v = laptop[axis.key];
      return v >= range[0] - 0.001 && v <= range[1] + 0.001;
    });
  };

  const matched = LAPTOPS.filter((l) => passesAxes(l, false) && (!cat || l.cat === cat));
  const counts = Object.fromEntries(CATS.map((c) => [c, LAPTOPS.filter((l) => l.cat === c && passesAxes(l)).length])) as Record<Cat, number>;
  const hero = hover ?? matched.find((l) => l.name === "Pro 16")?.name ?? matched[0]?.name;

  const filtered = brushesCount(brushes) > 0 || cat !== null;

  const onAxisPointer = (key: Key, clientY: number, el: SVGSVGElement, move: boolean) => {
    const axis = AXES.find((a) => a.key === key);
    if (!axis) return;
    const rect = el.getBoundingClientRect();
    const y = ((clientY - rect.top) / (rect.height || 1)) * plotH;
    const value = vOf(y, axis.min, axis.max, axis.invert, plotH);
    if (!move || !drag.current) {
      drag.current = { key, anchor: value };
      const span = (axis.max - axis.min) * 0.08;
      setBrushes((b) => ({ ...b, [key]: [value - span / 2, value + span / 2] }));
      return;
    }
    const lo = Math.min(drag.current.anchor, value);
    const hi = Math.max(drag.current.anchor, value);
    setBrushes((b) => ({ ...b, [key]: [Math.max(axis.min, lo), Math.min(axis.max, hi)] }));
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
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <rect x="4" y="5" width="16" height="12" rx="1.5" fill="none" stroke={t.accent} strokeWidth="2" />
          <path d="M8 15V9M12 15v-3M16 15V7" stroke={t.bg} strokeWidth="1.4" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Laptop finder</span>
        <button
          onClick={() => {
            setBrushes({});
            setCat(null);
          }}
          style={{
            marginLeft: "auto",
            border: `1px solid ${t.line}`,
            background: "transparent",
            color: filtered ? t.ink : t.muted,
            borderRadius: 8,
            padding: "3px 8px",
            font: "inherit",
            fontSize: 10.5,
            cursor: "pointer",
          }}
        >
          × Clear filters
        </button>
      </div>

      <div style={{ marginTop: 10, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em" }}>{matched.length}</span>
        <span style={{ fontSize: 12.5, color: t.ink2 }}>of {LAPTOPS.length} laptops match</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: `repeat(${AXES.length}, 1fr)`, marginTop: 8 }}>
        {AXES.map((axis) => (
          <span key={axis.key} style={{ textAlign: "center", fontSize: 11, color: brushes[axis.key] ? t.accent : t.ink2, fontWeight: brushes[axis.key] ? 650 : 500 }}>
            {axis.label}
          </span>
        ))}
      </div>

      <svg
        width={plotW}
        height={plotH}
        style={{ display: "block", touchAction: "none" }}
        role="img"
        aria-label="Parallel coordinates of laptops"
        tabIndex={0}
        onMouseLeave={() => setHover(null)}
        onKeyDown={(e) => {
          const axis = AXES.find((a) => a.key === axisFocus);
          if (!axis) return;
          const cur = brushes[axis.key] ?? [axis.min, axis.max];
          const span = (cur[1] - cur[0]) || (axis.max - axis.min) * 0.2;
          const step = (axis.max - axis.min) * 0.04;
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            const dir = e.key === "ArrowUp" ? -1 : 1;
            const shift = axis.invert ? dir * step : -dir * step;
            const lo = Math.max(axis.min, cur[0] + shift);
            const hi = Math.min(axis.max, cur[1] + shift);
            if (hi > lo) setBrushes((b) => ({ ...b, [axis.key]: [lo, hi] }));
          }
          if (e.key === "ArrowRight") setAxisFocus(AXES[(AXES.findIndex((a) => a.key === axisFocus) + 1) % AXES.length]?.key ?? "battery");
          if (e.key === "ArrowLeft") setAxisFocus(AXES[(AXES.findIndex((a) => a.key === axisFocus) - 1 + AXES.length) % AXES.length]?.key ?? "price");
          if (e.key === "[" || e.key === "]") {
            const grow = e.key === "]" ? step : -step;
            const mid = (cur[0] + cur[1]) / 2;
            const half = Math.max((axis.max - axis.min) * 0.04, span / 2 + grow / 2);
            setBrushes((b) => ({ ...b, [axis.key]: [Math.max(axis.min, mid - half), Math.min(axis.max, mid + half)] }));
          }
        }}
      >
        {LAPTOPS.map((laptop) => {
          const hit = matched.some((m) => m.name === laptop.name);
          const hot = laptop.name === hero && hit;
          const d = AXES.map((axis, i) => {
            const y = yOf(laptop[axis.key], axis.min, axis.max, axis.invert, plotH);
            return `${i ? "L" : "M"}${xAt(i)},${y}`;
          }).join(" ");
          return (
            <path
              key={laptop.name}
              d={d}
              fill="none"
              stroke={t.accent}
              strokeWidth={hot ? 2.2 : 1.2}
              opacity={hit ? (hot ? 1 : 0.72) : 0.12}
              style={{ filter: hot ? `drop-shadow(0 0 4px ${t.accent})` : "none" }}
              onMouseEnter={() => setHover(laptop.name)}
            />
          );
        })}
        {AXES.map((axis, i) => {
          const range = brushes[axis.key];
          const y1 = range ? yOf(range[0], axis.min, axis.max, axis.invert, plotH) : 0;
          const y2 = range ? yOf(range[1], axis.min, axis.max, axis.invert, plotH) : 0;
          return (
            <g key={axis.key}>
              <line x1={xAt(i)} x2={xAt(i)} y1={0} y2={plotH} stroke={axisFocus === axis.key ? t.accent : t.lineStrong} strokeWidth={axisFocus === axis.key ? 1.6 : 1} />
              {range && (
                <rect
                  x={xAt(i) - 7}
                  y={Math.min(y1, y2)}
                  width={14}
                  height={Math.max(4, Math.abs(y2 - y1))}
                  rx={3}
                  fill={t.accent}
                  opacity={0.22}
                />
              )}
              <rect
                x={xAt(i) - 10}
                y={0}
                width={20}
                height={plotH}
                fill="transparent"
                style={{ cursor: "ns-resize" }}
                onPointerDown={(e) => {
                  const svg = e.currentTarget.ownerSVGElement;
                  if (!svg) return;
                  svg.setPointerCapture(e.pointerId);
                  setAxisFocus(axis.key);
                  onAxisPointer(axis.key, e.clientY, svg, false);
                }}
                onPointerMove={(e) => {
                  const svg = e.currentTarget.ownerSVGElement;
                  if (!svg || !svg.hasPointerCapture(e.pointerId)) return;
                  onAxisPointer(axis.key, e.clientY, svg, true);
                }}
                onPointerUp={() => {
                  drag.current = null;
                }}
              />
              <text x={xAt(i)} y={10} textAnchor="middle" fontSize="8" fontFamily={MONO} fill={t.muted}>{axis.top}</text>
              <text x={xAt(i)} y={plotH - 2} textAnchor="middle" fontSize="8" fontFamily={MONO} fill={t.muted}>{axis.bot}</text>
            </g>
          );
        })}
      </svg>

      <div style={{ marginTop: 8, fontSize: 11, color: t.ink2, minHeight: 16 }}>
        {matched.length === 0
          ? "No laptops in this range"
          : matched.length <= 4
            ? matched.map((m) => m.name).join(", ")
            : `${matched.slice(0, 4).map((m) => m.name).join(", ")} and ${matched.length - 4} more`}
      </div>

      <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
        {CATS.map((c) => {
          const on = cat === c;
          const n = counts[c];
          return (
            <button
              key={c}
              onClick={() => setCat((cur) => (cur === c ? null : c))}
              aria-pressed={on}
              style={{
                border: 0,
                borderRadius: 20,
                padding: "4px 9px",
                font: "inherit",
                fontSize: 11,
                cursor: "pointer",
                background: on ? t.accent : n > 0 ? t.accentSoft : t.raised,
                color: on ? (t.dark ? "#14081a" : "#fff") : n > 0 ? t.ink : t.muted,
              }}
            >
              {c} {n}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function brushesCount(brushes: Partial<Record<Key, [number, number]>>) {
  return Object.keys(brushes).length;
}
