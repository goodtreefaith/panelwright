"use client";

// Sortable List — single file, no dependencies besides React 18+.
// Copy this file into your app as components/sortable-list.tsx and render <SortableList />.

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

type Item = { id: string; label: string; icon: "dollar" | "users" | "chart" | "down" | "star"; on: boolean };

const INITIAL: Item[] = [
  { id: "revenue", label: "Revenue", icon: "dollar", on: true },
  { id: "users", label: "Active users", icon: "users", on: true },
  { id: "conversion", label: "Conversion", icon: "chart", on: true },
  { id: "churn", label: "Churn", icon: "down", on: false },
  { id: "nps", label: "NPS", icon: "star", on: true },
];

function moveItem(list: Item[], from: number, to: number) {
  if (from === to || to < 0 || to >= list.length) return list;
  const next = list.slice();
  const [row] = next.splice(from, 1);
  if (!row) return list;
  next.splice(to, 0, row);
  return next;
}

export default function SortableList({
  theme = "dark",
  accent = { h: 191, s: 0.79, v: 0.92 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [items, setItems] = useState<Item[]>(INITIAL);
  const [lift, setLift] = useState<number | null>(null);
  const [grab, setGrab] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const drag = useRef<number | null>(null);
  const handles = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (grab !== null) handles.current[grab]?.focus();
  }, [grab, items]);

  const shown = items.filter((it) => it.on).length;

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>, index: number) => {
    listRef.current?.setPointerCapture(e.pointerId);
    drag.current = index;
    setLift(index);
    setGrab(null);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current === null || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const r = listRef.current?.getBoundingClientRect();
    if (!r) return;
    const rowH = r.height / (items.length || 1);
    const to = clamp(Math.floor((e.clientY - r.top) / (rowH || 1)), 0, items.length - 1);
    const from = drag.current;
    if (to === from) return;
    setItems((prev) => moveItem(prev, from, to));
    drag.current = to;
    setLift(to);
  };
  const onPointerUp = () => {
    drag.current = null;
    setLift(null);
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      setGrab((g) => (g === index ? null : index));
      return;
    }
    if (grab !== index) return;
    if (e.key === "Escape") {
      setGrab(null);
      return;
    }
    const dir = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
    if (!dir) return;
    e.preventDefault();
    const to = index + dir;
    setItems((prev) => moveItem(prev, index, to));
    if (to >= 0 && to < items.length) setGrab(to);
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
        position: "relative",
        overflow: "hidden",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <rect x="4" y="4" width="16" height="3" rx="1" />
          <rect x="4" y="10.5" width="16" height="3" rx="1" />
          <rect x="4" y="17" width="16" height="3" rx="1" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Dashboard metrics</span>
        <button
          type="button"
          aria-label="Reset order"
          onClick={() => {
            setItems(INITIAL.map((it) => ({ ...it })));
            setGrab(null);
          }}
          style={{
            marginLeft: "auto",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            border: `1px solid ${t.line}`,
            borderRadius: 999,
            padding: "3px 8px",
            background: "transparent",
            color: t.muted,
            font: "inherit",
            fontSize: 10,
            cursor: "pointer",
          }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
          Reset
        </button>
      </div>
      <div style={{ position: "relative", marginTop: 4, fontSize: 11, color: t.muted }}>
        {shown} of {items.length} shown · drag to reorder
      </div>

      <div
        ref={listRef}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        style={{ position: "relative", display: "grid", gap: 6, marginTop: 10, touchAction: "none" }}
      >
        {items.map((it, i) => (
          <div
            key={it.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "7px 8px",
              borderRadius: 10,
              border: `1px solid ${lift === i || grab === i ? t.accent : t.line}`,
              background: t.raised,
              opacity: it.on ? 1 : 0.48,
              boxShadow: lift === i ? t.accentGlow : "none",
            }}
          >
            <button
              type="button"
              ref={(el) => {
                handles.current[i] = el;
              }}
              aria-label={grab === i ? `${it.label} picked up. Arrow keys move it.` : `Reorder ${it.label}`}
              aria-pressed={grab === i}
              onPointerDown={(e) => onPointerDown(e, i)}
              onKeyDown={(e) => onKey(e, i)}
              style={{
                width: 16,
                height: 22,
                border: 0,
                padding: 0,
                background: "transparent",
                color: t.muted,
                cursor: "grab",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 2,
                alignContent: "center",
              }}
            >
              {Array.from({ length: 6 }).map((_, d) => (
                <span key={d} style={{ width: 3, height: 3, borderRadius: "50%", background: "currentColor" }} />
              ))}
            </button>
            <span style={{ width: 22, height: 22, borderRadius: "50%", background: it.on ? t.accentSoft : "transparent", display: "grid", placeItems: "center" }}>
              <Glyph icon={it.icon} color={it.on ? t.accent : t.muted} />
            </span>
            <span style={{ flex: 1, fontSize: 12.5, fontWeight: 600 }}>{it.label}</span>
            <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>{i + 1}</span>
            <button
              type="button"
              role="switch"
              aria-checked={it.on}
              aria-label={`${it.on ? "Hide" : "Show"} ${it.label}`}
              onClick={() => setItems((prev) => prev.map((row) => (row.id === it.id ? { ...row, on: !row.on } : row)))}
              style={{
                width: 34,
                height: 20,
                borderRadius: 999,
                border: 0,
                padding: 2,
                cursor: "pointer",
                background: it.on ? t.accent : t.sunken,
                boxShadow: it.on ? t.accentGlow : `inset 0 0 0 1px ${t.lineStrong}`,
              }}
            >
              <span style={{ display: "block", width: 16, height: 16, borderRadius: "50%", background: "#fff", transform: it.on ? "translateX(14px)" : "translateX(0)", transition: "transform .16s ease" }} />
            </button>
          </div>
        ))}
      </div>

      <div style={{ position: "relative", marginTop: 10, fontSize: 10.5, color: t.muted }}>
        Tip: focus a handle and press Space, then the arrow keys
      </div>
    </div>
  );
}

function Glyph({ icon, color }: { icon: Item["icon"]; color: string }) {
  const p = { width: 13, height: 13, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  if (icon === "dollar") {
    return (
      <svg {...p}>
        <path d="M12 3v18" />
        <path d="M16 7.5c0-1.5-1.8-2.5-4-2.5s-4 1-4 2.5 1.6 2.4 4 3 4 1.2 4 3-1.8 2.5-4 2.5-4-1-4-2.5" />
      </svg>
    );
  }
  if (icon === "users") {
    return (
      <svg {...p}>
        <circle cx="9" cy="9" r="3" />
        <path d="M3.5 19c.6-2.5 2.6-4 5.5-4s4.9 1.5 5.5 4" />
        <circle cx="17" cy="9" r="2" />
        <path d="M16 15c1.6.3 2.8 1.3 3.4 3" />
      </svg>
    );
  }
  if (icon === "chart") {
    return (
      <svg {...p}>
        <path d="M4 19V5M4 19h16" />
        <path d="m7 14 4-4 3 2 5-6" />
      </svg>
    );
  }
  if (icon === "down") {
    return (
      <svg {...p}>
        <path d="M4 7h6l3 4 3-2 4 6" />
        <path d="M16 15h4v-4" />
      </svg>
    );
  }
  return (
    <svg {...p}>
      <path d="m12 3 2.2 6.4H21l-5.4 4 2 6.4L12 16.2 6.4 19.8l2-6.4L3 9.4h6.8L12 3Z" />
    </svg>
  );
}
