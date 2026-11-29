"use client";

// Date Range Picker — single file, no dependencies besides React 18+.
// Copy this file into your app as components/date-range-picker.tsx and render <DateRangePicker />.

import { useEffect, useState } from "react";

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
const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const HEADS = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];

function strip(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
function addDays(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}
function keyOf(d: Date) {
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}
function nightsBetween(a: Date, b: Date) {
  return Math.round((strip(b).getTime() - strip(a).getTime()) / 86400000);
}
function longDate(d: Date) {
  return `${WD[d.getDay()]}, ${MO[d.getMonth()]} ${d.getDate()}`;
}
function shortDate(d: Date) {
  return `${MO[d.getMonth()]} ${d.getDate()}`;
}

function thisWeekend(today: Date) {
  const day = today.getDay();
  const toFri = day === 6 ? -1 : day === 0 ? 5 : (5 - day + 7) % 7;
  const fri = addDays(today, toFri);
  return [fri, addDays(fri, 2)] as const;
}
function nextWeek(today: Date) {
  const day = today.getDay();
  const toMon = day === 1 ? 7 : (8 - day) % 7 || 7;
  const mon = addDays(today, toMon);
  return [mon, addDays(mon, 7)] as const;
}

const DEFAULT_START = new Date(2026, 10, 30);
const DEFAULT_END = new Date(2026, 11, 5);

export default function DateRangePicker({
  theme = "dark",
  accent = { h: 40, s: 0.84, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const onAccent = t.dark ? "#141414" : "#ffffff";
  const today = strip(new Date());
  const [cursor, setCursor] = useState(() => new Date(2026, 10, 1));
  const [start, setStart] = useState<Date | null>(DEFAULT_START);
  const [end, setEnd] = useState<Date | null>(DEFAULT_END);
  const [picking, setPicking] = useState<"start" | "end" | null>(null);
  const [hover, setHover] = useState<Date | null>(null);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    if (!applied) return;
    const id = window.setTimeout(() => setApplied(false), 1200);
    return () => window.clearTimeout(id);
  }, [applied]);

  const previewEnd = picking === "end" && start && hover ? hover : end;
  const lo = start && previewEnd ? (keyOf(start) <= keyOf(previewEnd) ? start : previewEnd) : start;
  const hi = start && previewEnd ? (keyOf(start) <= keyOf(previewEnd) ? previewEnd : start) : null;
  const stay = lo && hi ? Math.max(0, nightsBetween(lo, hi)) : 0;
  const ready = !!(lo && hi && stay > 0);

  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  const gridStart = addDays(first, -offset);
  const days = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));

  const pick = (day: Date) => {
    setApplied(false);
    if (!start || (start && end) || picking === "start") {
      setStart(strip(day));
      setEnd(null);
      setPicking("end");
      return;
    }
    const next = strip(day);
    if (keyOf(next) < keyOf(start)) {
      setEnd(start);
      setStart(next);
    } else if (keyOf(next) === keyOf(start)) {
      setEnd(null);
    } else {
      setEnd(next);
    }
    setPicking(null);
  };

  const applyPreset = (a: Date, b: Date) => {
    setStart(a);
    setEnd(b);
    setPicking(null);
    setApplied(false);
    setCursor(new Date(a.getFullYear(), a.getMonth(), 1));
  };

  const presets = [
    { id: "weekend", label: "This weekend", range: thisWeekend(today) },
    { id: "next", label: "Next week", range: nextWeek(today) },
    { id: "two", label: "Two weeks", range: [nextWeek(today)[0], addDays(nextWeek(today)[0], 14)] as const },
  ];

  const presetOn = (a: Date, b: Date) => !!(start && end && keyOf(start) === keyOf(a) && keyOf(end) === keyOf(b));

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 14,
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
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <rect x="4" y="5" width="16" height="15" rx="2" />
          <path d="M8 3v4M16 3v4M4 10h16" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Your stay</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
          {ready ? `${stay} NIGHT${stay === 1 ? "" : "S"}` : "SELECT DATES"}
        </span>
      </div>

      <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, position: "relative" }}>
        {([
          ["CHECK-IN", start, "start"],
          ["CHECK-OUT", end, "end"],
        ] as const).map(([label, value, which]) => {
          const active = picking === which;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setPicking(which)}
              style={{
                textAlign: "left",
                borderRadius: 10,
                border: `1px solid ${active ? t.accent : t.line}`,
                background: t.sunken,
                color: t.ink,
                font: "inherit",
                padding: "8px 10px",
                cursor: "pointer",
                boxShadow: active ? t.accentGlow : "none",
              }}
            >
              <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>{label}</div>
              <div style={{ marginTop: 3, fontSize: 13, fontWeight: 620, letterSpacing: "-0.01em" }}>
                {value ? longDate(value) : "Add date"}
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 12, display: "flex", alignItems: "center", position: "relative" }}>
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
          style={navStyle(t)}
        >
          ‹
        </button>
        <div style={{ flex: 1, textAlign: "center", fontSize: 13, fontWeight: 650, letterSpacing: "-0.01em" }}>
          {MONTH[cursor.getMonth()]} {cursor.getFullYear()}
        </div>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
          style={navStyle(t)}
        >
          ›
        </button>
      </div>

      <div style={{ marginTop: 8, display: "grid", gridTemplateColumns: "repeat(7, 1fr)", position: "relative" }}>
        {HEADS.map((d) => (
          <div key={d} style={{ textAlign: "center", fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted, padding: "4px 0" }}>
            {d}
          </div>
        ))}
        {days.map((day) => {
          const outside = day.getMonth() !== cursor.getMonth();
          const k = keyOf(day);
          const isStart = !!(lo && k === keyOf(lo));
          const isEnd = !!(hi && lo && k === keyOf(hi) && keyOf(hi) !== keyOf(lo));
          const inside = !!(lo && hi && k > Math.min(keyOf(lo), keyOf(hi)) && k < Math.max(keyOf(lo), keyOf(hi)));
          const edge = isStart || isEnd;
          const isToday = k === keyOf(today);
          return (
            <div key={k} style={{ position: "relative", height: 32 }}>
              {(inside || isStart || isEnd) && hi && keyOf(hi) !== keyOf(lo || hi) && (
                <div
                  style={{
                    position: "absolute",
                    top: 3,
                    bottom: 3,
                    left: isStart ? "50%" : 0,
                    right: isEnd ? "50%" : 0,
                    background: t.accent,
                    opacity: 0.32,
                  }}
                />
              )}
              <button
                type="button"
                onMouseEnter={() => setHover(day)}
                onMouseLeave={() => setHover(null)}
                onClick={() => pick(day)}
                aria-pressed={edge || (isStart && !hi)}
                aria-label={longDate(day)}
                style={{
                  position: "relative",
                  zIndex: 1,
                  width: 28,
                  height: 28,
                  margin: "2px auto",
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 14,
                  border: isToday && !edge ? `1.5px solid ${t.ink2}` : 0,
                  background: edge || (isStart && !hi) ? t.accent : "transparent",
                  color: edge || (isStart && !hi) ? onAccent : inside ? t.ink : outside ? t.muted : t.ink,
                  font: "inherit",
                  fontSize: 12,
                  fontWeight: edge || isToday ? 650 : 500,
                  fontVariantNumeric: "tabular-nums",
                  cursor: "pointer",
                  boxShadow: edge ? t.accentGlow : "none",
                  padding: 0,
                }}
              >
                {day.getDate()}
              </button>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 8, display: "flex", gap: 6, position: "relative" }}>
        {presets.map((p) => {
          const on = presetOn(p.range[0], p.range[1]);
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={on}
              onClick={() => applyPreset(p.range[0], p.range[1])}
              style={{
                flex: 1,
                borderRadius: 8,
                border: `1px solid ${on ? t.accent : t.line}`,
                background: on ? t.accentSoft : t.sunken,
                color: on ? t.ink : t.ink2,
                font: "inherit",
                fontSize: 10.5,
                fontWeight: 600,
                padding: "6px 4px",
                cursor: "pointer",
              }}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 12, paddingTop: 10, borderTop: `1px solid ${t.line}`, display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <div style={{ fontSize: 12.5, fontWeight: 650, letterSpacing: "-0.01em" }}>
          {ready && lo && hi ? (
            <>
              {stay} night{stay === 1 ? "" : "s"}
              <span style={{ fontWeight: 500, color: t.ink2 }}> · {shortDate(lo)} – {shortDate(hi)}</span>
            </>
          ) : (
            <span style={{ color: t.muted, fontWeight: 500 }}>Select dates</span>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            setStart(null);
            setEnd(null);
            setPicking("start");
            setApplied(false);
          }}
          style={{
            marginLeft: "auto",
            border: 0,
            background: "transparent",
            color: t.ink2,
            font: "inherit",
            fontSize: 12,
            cursor: "pointer",
            padding: "6px 8px",
          }}
        >
          Clear
        </button>
        <button
          type="button"
          disabled={!ready}
          onClick={() => ready && setApplied(true)}
          style={{
            border: 0,
            borderRadius: 8,
            padding: "7px 14px",
            font: "inherit",
            fontSize: 12.5,
            fontWeight: 700,
            cursor: ready ? "pointer" : "default",
            background: ready ? t.accent : t.raised,
            color: ready ? onAccent : t.muted,
            boxShadow: ready ? t.accentGlow : "none",
          }}
        >
          {applied ? "Applied" : "Apply"}
        </button>
      </div>
    </div>
  );
}

function navStyle(t: ReturnType<typeof kit>) {
  return {
    width: 26,
    height: 26,
    borderRadius: 8,
    border: `1px solid ${t.line}`,
    background: t.raised,
    color: t.ink,
    font: "inherit",
    fontSize: 16,
    lineHeight: 1,
    cursor: "pointer",
  } as const;
}
