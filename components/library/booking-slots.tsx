"use client";

// Booking Slots — single file, no dependencies besides React 18+.
// Copy this file into your app as components/booking-slots.tsx and render <BookingSlots />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const DOW = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const DOW_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const ZONES = [
  { id: "Berlin", shift: 0 },
  { id: "London", shift: -60 },
  { id: "New York", shift: -360 },
  { id: "Singapore", shift: 420 },
  { id: "Manila", shift: 420 },
];

function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}
function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
function rangesFor(d: Date): [number, number][] {
  const k = d.getDay();
  if (k === 6) return [[660, 780], [840, 960]];
  if (k === 0) return [[600, 720]];
  if (k === 1) return [[600, 720], [780, 870], [930, 1050]];
  if (k === 2) return [[600, 720], [780, 1020]];
  if (k === 3) return [[630, 750], [810, 960]];
  if (k === 4) return [[600, 900], [960, 1080]];
  return [[600, 840], [900, 1020]];
}
function slotsFor(d: Date, dur: number) {
  const out: number[] = [];
  for (const [a, b] of rangesFor(d)) {
    for (let m = a; m + dur <= b; m += dur) if (m % dur === 0) out.push(m);
  }
  return out;
}
function fmtTime(mins: number) {
  const m = ((mins % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  const ap = h < 12 ? "am" : "pm";
  const hr = h % 12 === 0 ? 12 : h % 12;
  return `${hr}:${String(mm).padStart(2, "0")} ${ap}`;
}
function icsStamp(d: Date) {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export default function BookingSlots({
  theme = "dark",
  accent = { h: 190, s: 0.72, v: 0.89 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const on = t.dark ? "#0a0a0a" : "#ffffff";
  const [start, setStart] = useState(() => new Date(2026, 10, 28));
  const [day, setDay] = useState(() => new Date(2026, 10, 30));
  const [dur, setDur] = useState<15 | 30 | 60>(30);
  const [zone, setZone] = useState(ZONES[0]);
  const [openZone, setOpenZone] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [booked, setBooked] = useState<number | null>(null);

  const days = [0, 1, 2, 3, 4].map((i) => addDays(start, i));
  const slots = slotsFor(day, dur);
  const shift = zone.shift;

  const confirm = () => {
    if (picked === null) return;
    setBooked(picked);
  };

  const download = () => {
    if (booked === null) return;
    const s = new Date(day);
    s.setHours(0, 0, 0, 0);
    s.setMinutes(booked);
    const e = new Date(s.getTime() + dur * 60000);
    const body = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//GTIS//Intro call//EN",
      "BEGIN:VEVENT",
      "SUMMARY:Intro call with Maya Chen",
      `DTSTART:${icsStamp(s)}`,
      `DTEND:${icsStamp(e)}`,
      "LOCATION:Video call",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([body], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "intro-call.ics";
    a.click();
    URL.revokeObjectURL(url);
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
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(120% 80% at 50% -20%, hsl(${accent.h} ${accent.s * 100}% 66% / 0.1), transparent 60%)` }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <rect x="4" y="5" width="16" height="15" rx="2" />
          <path d="M8 3v4M16 3v4M4 10h16" />
          <path d="m9 15 2 2 4-4" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Intro call</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, letterSpacing: "0.08em", color: t.muted }}>{dur} MIN</span>
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 12, position: "relative" }}>
        <div style={{ width: 34, height: 34, borderRadius: 99, background: t.accent, color: on, display: "grid", placeItems: "center", fontSize: 11, fontWeight: 750, flex: "none" }}>MC</div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 650 }}>with Maya Chen</div>
          <div style={{ fontSize: 11, color: t.muted, marginTop: 1 }}>Video call · pick a time that suits you</div>
        </div>
      </div>

      {booked === null ? (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 14, position: "relative" }}>
            <button type="button" aria-label="Earlier days" onClick={() => setStart((d) => addDays(d, -1))} style={arrow(t)}>‹</button>
            <div style={{ display: "flex", flex: 1, justifyContent: "space-between" }}>
              {days.map((d) => {
                const sel = sameDay(d, day);
                const n = slotsFor(d, dur).length;
                const marks = Math.min(3, Math.ceil(n / 4) || 0);
                return (
                  <button
                    key={d.toDateString()}
                    type="button"
                    aria-pressed={sel}
                    onClick={() => {
                      setDay(d);
                      setPicked(null);
                    }}
                    style={{
                      width: 48,
                      border: sel ? `1.5px solid ${t.accent}` : "1px solid transparent",
                      background: sel ? t.accentSoft : "transparent",
                      borderRadius: 10,
                      padding: "6px 0 5px",
                      cursor: "pointer",
                      color: sel ? t.accent : t.ink2,
                      font: "inherit",
                      boxShadow: sel ? t.accentGlow : "none",
                    }}
                  >
                    <div style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.08em", color: sel ? t.accent : t.muted }}>{DOW[d.getDay()]}</div>
                    <div style={{ fontSize: 14, fontWeight: 680, marginTop: 1 }}>{d.getDate()}</div>
                    <div style={{ display: "flex", gap: 2, justifyContent: "center", height: 8, marginTop: 2 }}>
                      {Array.from({ length: marks }).map((_, i) => (
                        <span key={i} style={{ width: 3, height: 6, borderRadius: 1, background: sel ? t.accent : t.lineStrong }} />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
            <button type="button" aria-label="Later days" onClick={() => setStart((d) => addDays(d, 1))} style={arrow(t)}>›</button>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 12, position: "relative" }}>
            {([15, 30, 60] as const).map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={dur === n}
                onClick={() => {
                  setDur(n);
                  setPicked(null);
                }}
                style={{
                  border: `1px solid ${dur === n ? t.accent : t.line}`,
                  background: dur === n ? t.accentSoft : "transparent",
                  color: dur === n ? t.accent : t.ink2,
                  borderRadius: 999,
                  padding: "4px 10px",
                  font: "inherit",
                  fontSize: 11,
                  fontWeight: 650,
                  cursor: "pointer",
                }}
              >
                {n}m
              </button>
            ))}
            <div style={{ marginLeft: "auto", position: "relative" }}>
              <button
                type="button"
                aria-label="Time zone"
                aria-expanded={openZone}
                onClick={() => setOpenZone((v) => !v)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  border: `1px solid ${t.line}`,
                  background: t.raised,
                  color: t.ink,
                  borderRadius: 999,
                  padding: "4px 10px",
                  font: "inherit",
                  fontSize: 11,
                  cursor: "pointer",
                }}
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M3 12h18M12 3c2.5 2.8 2.5 15.2 0 18M12 3c-2.5 2.8-2.5 15.2 0 18" />
                </svg>
                {zone.id}
                <span style={{ color: t.muted, fontSize: 9 }}>▾</span>
              </button>
              {openZone && (
                <div style={{ position: "absolute", right: 0, top: 30, zIndex: 4, background: t.raised, border: `1px solid ${t.lineStrong}`, borderRadius: 10, padding: 4, minWidth: 140, boxShadow: "0 12px 30px rgba(0,0,0,0.35)" }}>
                  {ZONES.map((z) => (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => {
                        setZone(z);
                        setOpenZone(false);
                      }}
                      style={{
                        display: "block",
                        width: "100%",
                        textAlign: "left",
                        border: 0,
                        borderRadius: 7,
                        background: z.id === zone.id ? t.accentSoft : "transparent",
                        color: z.id === zone.id ? t.accent : t.ink,
                        font: "inherit",
                        fontSize: 12,
                        padding: "6px 8px",
                        cursor: "pointer",
                      }}
                    >
                      {z.id}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "baseline", marginTop: 14, position: "relative" }}>
            <span style={{ fontSize: 12.5, fontWeight: 650 }}>{DOW_LONG[day.getDay()]}, {MON[day.getMonth()]} {day.getDate()}</span>
            <span style={{ marginLeft: "auto", fontSize: 11, color: t.muted }}>{slots.length} times</span>
          </div>

          {slots.length === 0 ? (
            <div style={{ marginTop: 12, padding: 16, textAlign: "center", color: t.muted, fontSize: 12, border: `1px dashed ${t.line}`, borderRadius: 10 }}>No open times this day</div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginTop: 10, position: "relative" }}>
              {slots.map((m) => {
                const onSlot = picked === m;
                return (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={onSlot}
                    onClick={() => setPicked(m)}
                    style={{
                      border: `1px solid ${onSlot ? t.accent : t.line}`,
                      background: onSlot ? t.accentSoft : t.raised,
                      color: onSlot ? t.accent : t.ink,
                      borderRadius: 8,
                      padding: "8px 4px",
                      font: "inherit",
                      fontSize: 11.5,
                      fontWeight: 600,
                      cursor: "pointer",
                      boxShadow: onSlot ? t.accentGlow : "none",
                    }}
                  >
                    {fmtTime(m + shift)}
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            disabled={picked === null}
            onClick={confirm}
            style={{
              width: "100%",
              marginTop: 12,
              border: 0,
              borderRadius: 10,
              padding: "11px 12px",
              font: "inherit",
              fontSize: 13,
              fontWeight: 680,
              cursor: picked === null ? "default" : "pointer",
              background: picked === null ? t.raised : t.accent,
              color: picked === null ? t.muted : on,
              boxShadow: picked === null ? "none" : t.accentGlow,
            }}
          >
            {picked === null ? "Choose a time" : `Confirm · ${fmtTime(picked + shift)}`}
          </button>
        </>
      ) : (
        <div style={{ marginTop: 16, position: "relative", background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 14, padding: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 22, height: 22, borderRadius: 99, background: t.ok, color: "#0a0a0a", display: "grid", placeItems: "center", fontSize: 13, fontWeight: 800 }}>✓</span>
            <span style={{ fontSize: 14, fontWeight: 680 }}>You're booked</span>
          </div>
          <div style={{ marginTop: 10, fontSize: 13, fontWeight: 650 }}>
            {DOW_LONG[day.getDay()]}, {MON[day.getMonth()]} {day.getDate()}
          </div>
          <div style={{ marginTop: 2, fontFamily: MONO, fontSize: 12, color: t.ink2 }}>
            {fmtTime(booked + shift)} – {fmtTime(booked + dur + shift)} · {zone.id}
          </div>
          <div style={{ marginTop: 2, fontSize: 12, color: t.muted }}>Intro call with Maya Chen</div>
          <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
            <button type="button" onClick={download} style={{ flex: 1, border: 0, borderRadius: 8, padding: "8px 10px", background: t.accent, color: on, font: "inherit", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
              Add to calendar
            </button>
            <button
              type="button"
              onClick={() => setBooked(null)}
              style={{ border: `1px solid ${t.line}`, borderRadius: 8, padding: "8px 10px", background: "transparent", color: t.ink2, font: "inherit", fontSize: 12, cursor: "pointer" }}
            >
              Change
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function arrow(t: ReturnType<typeof kit>) {
  return {
    width: 22,
    height: 22,
    flex: "none" as const,
    border: `1px solid ${t.line}`,
    borderRadius: 99,
    background: "transparent",
    color: t.ink2,
    font: "inherit",
    fontSize: 14,
    cursor: "pointer",
    padding: 0,
  };
}
