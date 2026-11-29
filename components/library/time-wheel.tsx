"use client";

// Time Wheel — single file, no dependencies besides React 18+.
// Copy this file into your app as components/time-wheel.tsx and render <TimeWheel />.

import { useRef, useState, type PointerEvent } from "react";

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

const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1));
const MINS = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0"));
const PERIODS = ["AM", "PM"];
const NOW_MIN = 13 * 60 + 23;
const ROW = 34;

const PRESETS = [
  { label: "6:30", h: 6, m: 30, pm: false },
  { label: "7:00", h: 7, m: 0, pm: false },
  { label: "8:15", h: 8, m: 15, pm: false },
  { label: "12:00 PM", h: 12, m: 0, pm: true },
  { label: "10:30 PM", h: 10, m: 30, pm: true },
];

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

function ringsIn(hour: number, minute: number, pm: boolean) {
  let h = hour % 12;
  if (pm) h += 12;
  let diff = h * 60 + minute - NOW_MIN;
  if (diff <= 0) diff += 24 * 60;
  return `Rings in ${Math.floor(diff / 60)} h ${diff % 60} min`;
}

export default function TimeWheel({
  theme = "dark",
  accent = { h: 40, s: 0.83, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const onInk = t.dark ? "#141414" : "#ffffff";
  const [hour, setHour] = useState(7);
  const [minute, setMinute] = useState(30);
  const [pm, setPm] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [saved, setSaved] = useState<string | null>(null);

  const key = `${hour}:${minute}:${pm ? "pm" : "am"}`;
  const armed = saved === key && enabled;
  const hh = String(hour);
  const mm = String(minute).padStart(2, "0");

  const apply = (h: number, m: number, isPm: boolean) => {
    setHour(h);
    setMinute(m);
    setPm(isPm);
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
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="13" r="7" />
          <path d="M12 10v3.5l2 1.5M9 4.5h6" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Alarm</span>
        <button
          role="switch"
          aria-checked={enabled}
          aria-label="Alarm"
          onClick={() => setEnabled((v) => !v)}
          style={{
            marginLeft: "auto",
            width: 42,
            height: 24,
            borderRadius: 999,
            border: 0,
            padding: 2,
            background: enabled ? t.accent : t.raised,
            boxShadow: enabled ? t.accentGlow : "none",
            cursor: "pointer",
          }}
        >
          <span
            style={{
              display: "block",
              width: 20,
              height: 20,
              borderRadius: 999,
              background: "#fff",
              transform: `translateX(${enabled ? 18 : 0}px)`,
              transition: "transform .18s ease",
              boxShadow: "0 1px 2px rgba(0,0,0,.3)",
            }}
          />
        </button>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
        <span style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
          {hh}:{mm}
        </span>
        <span style={{ fontSize: 13, fontWeight: 650, color: t.ink2 }}>{pm ? "PM" : "AM"}</span>
      </div>
      <div style={{ position: "relative", marginTop: 6, fontSize: 12.5, color: enabled ? t.ink2 : t.muted }}>
        {enabled ? ringsIn(hour, minute, pm) : "Off"}
      </div>

      <div style={{ position: "relative", marginTop: 12, opacity: enabled ? 1 : 0.45 }}>
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "50%",
            height: 36,
            transform: "translateY(-50%)",
            borderRadius: 10,
            background: t.accentSoft,
            border: `1px solid ${t.accent}55`,
            display: "flex",
            alignItems: "center",
          }}
        >
          <span style={{ width: 3, height: 16, marginLeft: 8, borderRadius: 2, background: t.accent }} />
        </div>
        <div style={{ position: "relative", display: "flex", alignItems: "center", zIndex: 1 }}>
          <Wheel items={HOURS} index={hour - 1} onIndex={(i) => setHour(i + 1)} label="Hour" t={t} />
          <div style={{ width: 18, textAlign: "center", color: t.accent, fontWeight: 700, fontSize: 16 }}>:</div>
          <Wheel items={MINS} index={minute / 5} onIndex={(i) => setMinute(i * 5)} label="Minute" t={t} />
          <Wheel items={PERIODS} index={pm ? 1 : 0} onIndex={(i) => setPm(i === 1)} label="AM or PM" t={t} />
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12 }}>
        {PRESETS.map((p) => {
          const active = hour === p.h && minute === p.m && pm === p.pm;
          return (
            <button
              key={p.label}
              aria-pressed={active}
              onClick={() => apply(p.h, p.m, p.pm)}
              style={{
                borderRadius: 999,
                border: `1px solid ${active ? t.accent : t.line}`,
                background: active ? t.accentSoft : t.raised,
                color: active ? t.accent : t.ink2,
                font: "inherit",
                fontSize: 11,
                fontWeight: 580,
                padding: "5px 8px",
                cursor: "pointer",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <button
        onClick={() => {
          setEnabled(true);
          setSaved(key);
        }}
        style={{
          position: "relative",
          width: "100%",
          height: 42,
          marginTop: 14,
          border: 0,
          borderRadius: 12,
          background: t.accent,
          color: onInk,
          font: "inherit",
          fontSize: 14,
          fontWeight: 650,
          cursor: "pointer",
          boxShadow: t.accentGlow,
        }}
      >
        {armed ? "Alarm set" : "Set alarm"}
      </button>
    </div>
  );
}

function Wheel({
  items,
  index,
  onIndex,
  label,
  t,
}: {
  items: string[];
  index: number;
  onIndex: (i: number) => void;
  label: string;
  t: ReturnType<typeof kit>;
}) {
  const start = useRef<{ y: number; i: number } | null>(null);
  const moved = useRef(false);

  const pick = (clientY: number, el: HTMLDivElement) => {
    const r = el.getBoundingClientRect();
    const row = Math.floor((clientY - r.top) / ROW);
    onIndex(clamp(index + (row - 2), 0, items.length - 1));
  };

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    if (!s || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const dy = e.clientY - s.y;
    if (Math.abs(dy) > 3) moved.current = true;
    onIndex(clamp(Math.round(s.i - dy / ROW), 0, items.length - 1));
  };

  return (
    <div
      role="listbox"
      aria-label={label}
      tabIndex={0}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = { y: e.clientY, i: index };
        moved.current = false;
      }}
      onPointerMove={move}
      onPointerUp={(e) => {
        if (!moved.current) pick(e.clientY, e.currentTarget);
        start.current = null;
      }}
      onWheel={(e) => {
        onIndex(clamp(index + (e.deltaY > 0 ? 1 : -1), 0, items.length - 1));
      }}
      onKeyDown={(e) => {
        const dir = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
        if (!dir) return;
        e.preventDefault();
        onIndex(clamp(index + dir, 0, items.length - 1));
      }}
      style={{
        flex: 1,
        height: ROW * 5,
        overflow: "hidden",
        position: "relative",
        cursor: "ns-resize",
        touchAction: "none",
        outline: "none",
        userSelect: "none",
      }}
    >
      <div style={{ transform: `translateY(${(2 - index) * ROW}px)` }}>
        {items.map((item, i) => {
          const dist = Math.abs(i - index);
          return (
            <div
              key={item}
              style={{
                height: ROW,
                display: "grid",
                placeItems: "center",
                fontFamily: MONO,
                fontSize: dist === 0 ? 16 : 14,
                fontWeight: dist === 0 ? 650 : 500,
                fontVariantNumeric: "tabular-nums",
                color: dist === 0 ? t.ink : t.muted,
                opacity: dist === 0 ? 1 : dist === 1 ? 0.55 : 0.28,
              }}
            >
              {item}
            </div>
          );
        })}
      </div>
    </div>
  );
}
