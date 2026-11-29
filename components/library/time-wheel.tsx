"use client";

// Time Wheel — single file, no dependencies besides React 18+.
// Copy this file into your app as components/time-wheel.tsx and render <TimeWheel />.

import { useEffect, useRef, useState } from "react";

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
const ITEM = 36;
const VISIBLE = 5;

const HOURS: string[] = Array.from({ length: 12 }, (_, i) => String(i + 1));
const MINUTES: string[] = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));
const PERIODS: string[] = ["AM", "PM"];

function Column({
  items, index, onIndex, label, t, width,
}: {
  items: string[]; index: number; onIndex: (i: number) => void; label: string; t: (typeof THEME)["light"]; width: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  // Keep the scroll position in sync when the value changes from outside (presets).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (Math.round(el.scrollTop / ITEM) !== index) el.scrollTo({ top: index * ITEM, behavior: "smooth" });
  }, [index]);

  // Initial position without animation.
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = index * ITEM;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={ref}
      className="tw-col"
      role="listbox"
      aria-label={label}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          onIndex(Math.min(items.length - 1, index + 1));
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          onIndex(Math.max(0, index - 1));
        }
      }}
      onScroll={(e) => {
        const i = Math.max(0, Math.min(items.length - 1, Math.round(e.currentTarget.scrollTop / ITEM)));
        if (i !== index) onIndex(i);
      }}
      style={{
        width,
        height: ITEM * VISIBLE,
        overflowY: "auto",
        scrollSnapType: "y mandatory",
        scrollbarWidth: "none",
        position: "relative",
        outline: "none",
        zIndex: 1,
      }}
    >
      <div style={{ height: ITEM * 2 }} />
      {items.map((it, i) => {
        const d = Math.abs(i - index);
        return (
          <div
            key={it}
            role="option"
            aria-selected={i === index}
            onClick={() => onIndex(i)}
            style={{
              height: ITEM,
              scrollSnapAlign: "center",
              display: "grid",
              placeItems: "center",
              fontSize: d === 0 ? 22 : d === 1 ? 17 : 14,
              fontWeight: d === 0 ? 600 : 400,
              fontFamily: MONO,
              fontVariantNumeric: "tabular-nums",
              color: d === 0 ? t.ink : t.muted,
              opacity: d === 0 ? 1 : d === 1 ? 0.7 : 0.35,
              cursor: "pointer",
              transition: "font-size 0.12s ease, opacity 0.12s ease",
              userSelect: "none",
            }}
          >
            {it}
          </div>
        );
      })}
      <div style={{ height: ITEM * 2 }} />
    </div>
  );
}

type Preset = { label: string; h: number; m: number; p: number };
const PRESETS: Preset[] = [
  { label: "Wake up", h: 5, m: 30, p: 0 },
  { label: "Standup", h: 9, m: 15, p: 0 },
  { label: "Lunch", h: 11, m: 45, p: 0 },
  { label: "Wind down", h: 9, m: 30, p: 1 },
];

export default function TimeWheel({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [h, setH] = useState(6); // index into HOURS → "7"
  const [m, setM] = useState(25);
  const [p, setP] = useState(0);

  const label = `${HOURS[h]}:${MINUTES[m]} ${PERIODS[p]}`;
  const hour24 = ((h + 1) % 12) + (p === 1 ? 12 : 0);
  const now = 8 * 60 + 26;
  const target = hour24 * 60 + m;
  let diff = target - now;
  if (diff < 0) diff += 24 * 60;

  return (
    <div
      style={{
        width: 300,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <style>{`.tw-col::-webkit-scrollbar { display: none; }`}</style>

      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Set alarm</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, color: t.muted, fontFamily: MONO }}>scroll or arrow keys</span>
      </div>

      <div style={{ position: "relative", display: "flex", justifyContent: "center", alignItems: "center", gap: 2, marginTop: 12, background: t.panel, borderRadius: 12, padding: "0 10px" }}>
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: 8,
            right: 8,
            top: ITEM * 2,
            height: ITEM,
            background: t.bg,
            border: `1px solid ${t.line}`,
            borderRadius: 9,
            zIndex: 0,
          }}
        />
        <Column items={HOURS} index={h} onIndex={setH} label="Hour" t={t} width={78} />
        <span style={{ fontFamily: MONO, fontSize: 20, fontWeight: 600, zIndex: 1, color: t.ink, paddingBottom: 2 }}>:</span>
        <Column items={MINUTES} index={m} onIndex={setM} label="Minute" t={t} width={78} />
        <Column items={PERIODS} index={p} onIndex={setP} label="AM or PM" t={t} width={60} />
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 12,
            pointerEvents: "none",
            zIndex: 2,
            background: `linear-gradient(${t.panel} 0%, transparent 32%, transparent 68%, ${t.panel} 100%)`,
          }}
        />
      </div>

      <div style={{ display: "flex", alignItems: "baseline", marginTop: 14 }}>
        <span style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{label}</span>
        <span style={{ marginLeft: "auto", fontSize: 11, color: t.muted }}>
          rings in{" "}
          <span style={{ fontFamily: MONO, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
            {Math.floor(diff / 60)}h {String(diff % 60).padStart(2, "0")}m
          </span>
        </span>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12 }}>
        {PRESETS.map((x) => {
          const on = x.h - 1 === h && x.m === m && x.p === p;
          return (
            <button
              key={x.label}
              aria-label={`Set ${x.label} preset`}
              onClick={() => {
                setH(x.h - 1);
                setM(x.m);
                setP(x.p);
              }}
              style={{
                fontSize: 10.5,
                padding: "4px 10px",
                borderRadius: 999,
                cursor: "pointer",
                fontFamily: "inherit",
                border: `1px solid ${on ? t.accent : t.line}`,
                background: on ? t.accent : "transparent",
                color: on ? "#fff" : t.ink2,
              }}
            >
              {x.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
