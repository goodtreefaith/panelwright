"use client";

// Date Range Picker — single file, no dependencies besides React 18+.
// Copy this file into your app as components/date-range-picker.tsx and render <DateRangePicker />.

import { useState } from "react";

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
const DOW: string[] = ["S", "M", "T", "W", "T", "F", "S"];
const MONTH_NAMES: string[] = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const day = (y: number, m: number, d: number) => new Date(y, m, d).getTime();
const TODAY = day(2026, 10, 29);
const DAY_MS = 86400000;
const fmt = (ms: number) => {
  const d = new Date(ms);
  return `${MONTH_NAMES[d.getMonth()].slice(0, 3)} ${d.getDate()}`;
};

type Preset = { label: string; from: number; to: number };
const PRESETS: Preset[] = [
  { label: "Last 7 days", from: TODAY - 6 * DAY_MS, to: TODAY },
  { label: "Last 14 days", from: TODAY - 13 * DAY_MS, to: TODAY },
  { label: "This month", from: day(2026, 10, 1), to: day(2026, 10, 30) },
  { label: "Next 14 days", from: TODAY, to: TODAY + 13 * DAY_MS },
];

function Month({
  year, month, from, to, hover, onPick, onHover, t,
}: {
  year: number; month: number; from: number | null; to: number | null; hover: number | null;
  onPick: (ms: number) => void; onHover: (ms: number | null) => void; t: (typeof THEME)["light"];
}) {
  const first = new Date(year, month, 1).getDay();
  const count = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];
  // Preview range while choosing the end date
  const endPreview = to ?? hover;
  const lo = from !== null && endPreview !== null ? Math.min(from, endPreview) : from;
  const hi = from !== null && endPreview !== null ? Math.max(from, endPreview) : from;

  return (
    <div style={{ width: 140 }}>
      <div style={{ fontSize: 11.5, fontWeight: 600, textAlign: "center", marginBottom: 6 }}>
        {MONTH_NAMES[month].slice(0, 3)} {year}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 20px)" }}>
        {DOW.map((d, i) => (
          <div key={i} style={{ height: 18, fontSize: 9, fontFamily: MONO, color: t.muted, textAlign: "center", lineHeight: "18px" }}>{d}</div>
        ))}
        {cells.map((d, i) => {
          if (d === null) return <div key={i} style={{ height: 22 }} />;
          const ms = day(year, month, d);
          const isStart = lo !== null && ms === lo;
          const isEnd = hi !== null && ms === hi;
          const inside = lo !== null && hi !== null && ms > lo && ms < hi;
          const edge = isStart || isEnd;
          const isToday = ms === TODAY;
          const col = i % 7;
          return (
            <button
              key={i}
              aria-label={`${MONTH_NAMES[month]} ${d}, ${year}`}
              onClick={() => onPick(ms)}
              onMouseEnter={() => onHover(ms)}
              style={{
                height: 22,
                padding: 0,
                border: "none",
                cursor: "pointer",
                fontFamily: "inherit",
                fontSize: 10,
                fontVariantNumeric: "tabular-nums",
                position: "relative",
                background: inside || (edge && lo !== hi) ? t.panel : "transparent",
                borderRadius:
                  edge && lo !== hi ? (isStart ? "11px 0 0 11px" : "0 11px 11px 0") : inside ? (col === 0 ? "11px 0 0 11px" : col === 6 ? "0 11px 11px 0" : 0) : 11,
                color: edge ? "#fff" : isToday ? t.accent : t.ink2,
                fontWeight: isToday || edge ? 600 : 400,
              }}
            >
              {edge && <span style={{ position: "absolute", left: 1, top: 1, width: 20, height: 20, borderRadius: 999, background: t.accent, zIndex: 0 }} />}
              <span style={{ position: "relative", zIndex: 1 }}>{d}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function DateRangePicker({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [from, setFrom] = useState<number | null>(day(2026, 10, 23));
  const [to, setTo] = useState<number | null>(day(2026, 11, 4));
  const [hover, setHover] = useState<number | null>(null);

  const pick = (ms: number) => {
    if (from === null || to !== null) {
      setFrom(ms);
      setTo(null);
    } else if (ms < from) {
      setTo(from);
      setFrom(ms);
    } else {
      setTo(ms);
    }
  };

  const nights = from !== null && to !== null ? Math.round((to - from) / DAY_MS) : 0;
  const activePreset = PRESETS.findIndex((p) => p.from === from && p.to === to);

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
      }}
      onMouseLeave={() => setHover(null)}
    >
      <div style={{ display: "flex", gap: 8 }}>
        {[
          { k: "From", v: from },
          { k: "To", v: to },
        ].map((f) => (
          <div key={f.k} style={{ flex: 1, background: t.panel, border: `1px solid ${f.v === null ? t.accent : t.line}`, borderRadius: 9, padding: "7px 10px" }}>
            <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>{f.k}</div>
            <div style={{ fontSize: 13, fontWeight: 600, marginTop: 1, color: f.v === null ? t.muted : t.ink, fontVariantNumeric: "tabular-nums" }}>
              {f.v === null ? "Select…" : fmt(f.v)}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 14, justifyContent: "center" }}>
        <Month year={2026} month={10} from={from} to={to} hover={hover} onPick={pick} onHover={setHover} t={t} />
        <Month year={2026} month={11} from={from} to={to} hover={hover} onPick={pick} onHover={setHover} t={t} />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 14 }}>
        {PRESETS.map((p, i) => (
          <button
            key={p.label}
            aria-label={`Select ${p.label}`}
            onClick={() => {
              setFrom(p.from);
              setTo(p.to);
            }}
            style={{
              fontSize: 10.5,
              padding: "4px 10px",
              borderRadius: 999,
              cursor: "pointer",
              fontFamily: "inherit",
              border: `1px solid ${activePreset === i ? t.accent : t.line}`,
              background: activePreset === i ? t.accent : "transparent",
              color: activePreset === i ? "#fff" : t.ink2,
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", marginTop: 12, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontSize: 11, color: t.muted }}>
        <span style={{ fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: t.ink2 }}>
          {to === null ? "Pick an end date" : `${nights + 1} days · ${nights} nights`}
        </span>
        <button
          aria-label="Clear selection"
          onClick={() => {
            setFrom(null);
            setTo(null);
          }}
          style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", fontSize: 11, color: t.accent, fontFamily: "inherit", padding: 0 }}
        >
          Clear
        </button>
      </div>
    </div>
  );
}
