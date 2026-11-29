"use client";

// Cron Builder — single file, no dependencies besides React 18+.
// Copy this file into your app as components/cron-builder.tsx and render <CronBuilder />.

import { useMemo, useState } from "react";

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

type Fields = { min: string; hour: string; day: string; month: string; dow: string };
type Key = keyof Fields;

const PRESETS: { label: string; f: Fields }[] = [
  { label: "Every 15 min", f: { min: "*/15", hour: "*", day: "*", month: "*", dow: "*" } },
  { label: "Hourly", f: { min: "0", hour: "*", day: "*", month: "*", dow: "*" } },
  { label: "Weekdays 9:30", f: { min: "30", hour: "9", day: "*", month: "*", dow: "1-5" } },
  { label: "Mondays", f: { min: "0", hour: "9", day: "*", month: "*", dow: "1" } },
  { label: "Monthly", f: { min: "0", hour: "9", day: "1", month: "*", dow: "*" } },
];

const CYCLE: Record<Key, string[]> = {
  min: ["0", "15", "30", "45", "*/15", "*"],
  hour: ["0", "9", "12", "18", "*"],
  day: ["*", "1", "15"],
  month: ["*", "1", "6", "11"],
  dow: ["*", "1-5", "1", "0"],
};

const NOW = Date.UTC(2026, 10, 27, 13, 30);
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function matchPart(part: string, value: number): boolean {
  if (part === "*") return true;
  if (part.startsWith("*/")) return value % (Number(part.slice(2)) || 1) === 0;
  if (part.includes(",")) return part.split(",").some((p) => matchPart(p, value));
  if (part.includes("-")) {
    const [a, b] = part.split("-").map((n) => Number(n));
    return value >= (a || 0) && value <= (b || 0);
  }
  return Number(part) === value;
}

function nextRuns(f: Fields, count: number) {
  const out: Date[] = [];
  let t = NOW + 60_000;
  for (let i = 0; i < 60 * 24 * 45 && out.length < count; i += 1) {
    const d = new Date(t);
    const ok =
      matchPart(f.min, d.getUTCMinutes()) &&
      matchPart(f.hour, d.getUTCHours()) &&
      matchPart(f.day, d.getUTCDate()) &&
      matchPart(f.month, d.getUTCMonth() + 1) &&
      matchPart(f.dow, d.getUTCDay());
    if (ok) out.push(d);
    t += 60_000;
  }
  return out;
}

function away(d: Date) {
  const mins = Math.max(0, Math.round((d.getTime() - NOW) / 60000));
  const days = Math.floor(mins / 1440);
  const hours = Math.floor((mins % 1440) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function when(d: Date) {
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${DAYS[d.getUTCDay()]}, ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()} · ${hh}:${mm}`;
}

function blurb(f: Fields) {
  if (f.min === "30" && f.hour === "9" && f.dow === "1-5" && f.day === "*" && f.month === "*") return "At 09:30, Monday through Friday";
  if (f.min === "*/15" && f.hour === "*") return "Every 15 minutes, all day";
  if (f.min === "0" && f.hour === "*" && f.dow === "*") return "At the top of every hour";
  if (f.dow === "1" && f.hour === "9") return "At 09:00 every Monday";
  if (f.day === "1" && f.hour === "9") return "At 09:00 on the first of the month";
  return "Custom expression";
}

export default function CronBuilder({
  theme = "dark",
  accent = { h: 38, s: 0.68, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [fields, setFields] = useState<Fields>(PRESETS[2].f);
  const runs = useMemo(() => nextRuns(fields, 4), [fields]);
  const first = runs[0];
  const expr = `${fields.min} ${fields.hour} ${fields.day} ${fields.month} ${fields.dow}`;
  const active = PRESETS.find((p) => (Object.keys(fields) as Key[]).every((k) => p.f[k] === fields[k]))?.label;

  function cycle(key: Key) {
    const opts = CYCLE[key];
    const i = opts.indexOf(fields[key]);
    const next = opts[(i + 1) % opts.length] ?? opts[0];
    setFields({ ...fields, [key]: next });
  }

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 15,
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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 70% at 50% 120%, ${t.accent}22, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4l3 2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Schedule</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: t.muted }}>{expr}</span>
      </div>

      <div style={{ position: "relative", marginTop: 12, fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>NEXT RUN</div>
      <div style={{ position: "relative", marginTop: 2, fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
        {first ? away(first) : "—"}
      </div>
      <div style={{ position: "relative", marginTop: 2, fontSize: 12.5, color: t.ink }}>{blurb(fields)}</div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", flexWrap: "wrap", gap: 6 }}>
        {PRESETS.map((p) => {
          const on = active === p.label;
          return (
            <button
              key={p.label}
              type="button"
              onClick={() => setFields(p.f)}
              style={{
                border: `1px solid ${on ? "transparent" : t.line}`,
                background: on ? t.accent : "transparent",
                color: on ? (t.dark ? "#241806" : "#fff") : t.ink2,
                borderRadius: 999,
                padding: "4px 9px",
                font: "inherit",
                fontSize: 11,
                cursor: "pointer",
                boxShadow: on ? t.accentGlow : "none",
              }}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6 }}>
        {(["min", "hour", "day", "month", "dow"] as const).map((key, i) => (
          <button key={key} type="button" onClick={() => cycle(key)} style={{ border: 0, background: "transparent", padding: 0, cursor: "pointer", color: t.ink }}>
            <span style={{ display: "grid", placeItems: "center", height: 36, borderRadius: 10, background: t.raised, border: `1px solid ${t.line}`, fontFamily: MONO, fontSize: 13, fontWeight: 650 }}>
              {fields[key]}
            </span>
            <span style={{ display: "block", marginTop: 4, fontSize: 9.5, color: t.muted }}>{["Minute", "Hour", "Day", "Month", "Weekday"][i]}</span>
          </button>
        ))}
      </div>

      <div style={{ position: "relative", marginTop: 14, fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>UPCOMING</div>
      <div style={{ position: "relative", marginTop: 6 }}>
        {runs.map((d, i) => (
          <div key={d.toISOString()} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 0", borderTop: `1px solid ${t.line}` }}>
            <span style={{ width: 7, height: 7, borderRadius: 99, background: i === 0 ? t.accent : "transparent", border: `1.5px solid ${i === 0 ? t.accent : t.muted}`, boxShadow: i === 0 ? t.accentGlow : "none" }} />
            <span style={{ fontSize: 12.5 }}>{when(d)}</span>
            <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: t.muted }}>in {away(d)}</span>
          </div>
        ))}
        {runs.length === 0 && <div style={{ fontSize: 12, color: t.muted, padding: "8px 0" }}>No run in the next 45 days.</div>}
      </div>
    </div>
  );
}
