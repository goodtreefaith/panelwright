"use client";

// Booking Slots — single file, no dependencies besides React 18+.
// Copy this file into your app as components/booking-slots.tsx and render <BookingSlots />.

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

type Day = { id: string; dow: string; date: number };

const DAYS: Day[] = [
  { id: "mon", dow: "Mon", date: 1 },
  { id: "tue", dow: "Tue", date: 2 },
  { id: "wed", dow: "Wed", date: 3 },
  { id: "thu", dow: "Thu", date: 4 },
  { id: "fri", dow: "Fri", date: 5 },
];
const MORNING: string[] = ["9:00", "9:30", "10:00", "10:30", "11:00", "11:30"];
const AFTERNOON: string[] = ["1:00", "1:30", "2:00", "2:30", "3:00", "3:30", "4:00", "4:30"];
const BOOKED: Record<string, string[]> = {
  mon: ["9:30", "10:30", "1:30", "2:00", "4:00"],
  tue: ["9:00", "9:30", "10:00", "11:30", "3:00"],
  wed: ["10:00", "1:00", "1:30", "2:30", "3:30", "4:30"],
  thu: ["11:00", "2:00"],
  fri: ["9:00", "9:30", "10:00", "10:30", "11:00", "11:30", "1:00", "1:30", "2:00", "2:30", "3:00", "3:30", "4:00", "4:30"],
};

export default function BookingSlots({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [day, setDay] = useState("mon");
  const [slot, setSlot] = useState<string | null>("11:00");
  const [booked, setBooked] = useState<string | null>(null);

  const taken = BOOKED[day] ?? [];
  const open = MORNING.length + AFTERNOON.length - taken.length;
  const d = DAYS.find((x) => x.id === day) ?? DAYS[0];
  const active = slot && !taken.includes(slot) ? slot : null;
  const period = (s: string) => (MORNING.includes(s) ? "AM" : "PM");

  const group = (label: string, slots: string[], suffix: string) => (
    <div style={{ marginTop: 12 }}>
      <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.muted, marginBottom: 6 }}>{label}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
        {slots.map((s) => {
          const isTaken = taken.includes(s);
          const on = active === s;
          return (
            <button
              key={s}
              aria-label={`${s} ${suffix}${isTaken ? ", booked" : ""}`}
              aria-pressed={on}
              disabled={isTaken}
              onClick={() => {
                setSlot(s);
                setBooked(null);
              }}
              style={{
                height: 32,
                borderRadius: 8,
                border: `1px solid ${on ? t.accent : t.line}`,
                background: on ? t.accent : isTaken ? t.panel : t.bg,
                color: on ? t.bg : isTaken ? t.muted : t.ink,
                fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
                fontSize: 11.5,
                fontVariantNumeric: "tabular-nums",
                textDecoration: isTaken ? "line-through" : "none",
                opacity: isTaken ? 0.55 : 1,
                cursor: isTaken ? "not-allowed" : "pointer",
                transition: "background 0.12s ease, border-color 0.12s ease",
              }}
            >
              {s}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div
      style={{
        width: 344,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Book a demo</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          30 min · GMT+8
        </span>
      </div>

      <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
        {DAYS.map((x) => {
          const on = day === x.id;
          const full = (BOOKED[x.id] ?? []).length >= MORNING.length + AFTERNOON.length;
          return (
            <button
              key={x.id}
              aria-label={`${x.dow} December ${x.date}${full ? ", fully booked" : ""}`}
              aria-pressed={on}
              onClick={() => {
                setDay(x.id);
                setBooked(null);
              }}
              style={{
                flex: 1,
                padding: "6px 0",
                borderRadius: 9,
                border: `1px solid ${on ? t.accent : t.line}`,
                background: on ? `${t.accent}14` : "transparent",
                color: full ? t.muted : t.ink,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              <div style={{ fontSize: 9.5, color: on ? t.accent : t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>{x.dow}</div>
              <div style={{ fontSize: 15, fontWeight: 600, fontVariantNumeric: "tabular-nums", textDecoration: full ? "line-through" : "none" }}>{x.date}</div>
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 10, fontSize: 11, color: open > 0 ? t.ok : t.bad, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
        {open > 0 ? `${open} slots open on Dec ${d.date}` : "Fully booked. Try another day."}
      </div>

      {group("Morning", MORNING, "AM")}
      {group("Afternoon", AFTERNOON, "PM")}

      <button
        aria-label="Confirm booking"
        disabled={!active}
        onClick={() => setBooked(active)}
        style={{
          marginTop: 14,
          width: "100%",
          height: 38,
          borderRadius: 9,
          border: "none",
          background: booked ? t.ok : t.accent,
          color: t.bg,
          fontSize: 12.5,
          fontWeight: 600,
          cursor: active ? "pointer" : "default",
          opacity: active ? 1 : 0.4,
          fontFamily: "inherit",
          transition: "background 0.15s ease",
        }}
      >
        {booked ? (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 8.5 L6.5 12 L13 4.5" />
            </svg>
            Booked for {d.dow} Dec {d.date}, {booked} {period(booked)}
          </span>
        ) : active ? `Select ${active} ${period(active)}` : "Pick a time"}
      </button>
    </div>
  );
}
