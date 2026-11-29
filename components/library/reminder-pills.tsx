"use client";

// Reminder Pills — single file, no dependencies besides React 18+.
// Copy this file into your app as components/reminder-pills.tsx and render <ReminderPills />.

import { useState, type ReactNode } from "react";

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
const NOW = 16 * 60 + 57;

type Item = { id: string; title: string; body: string; minutes: number; on: boolean; icon: "sun" | "bolt" | "moon" };

const SEED: Item[] = [
  { id: "am", title: "Morning focus", body: "Plan today's top three tasks", minutes: 8 * 60 + 30, on: true, icon: "sun" },
  { id: "mid", title: "Midday boost", body: "Take a 20-minute recharge break", minutes: 13 * 60 + 20, on: true, icon: "bolt" },
  { id: "pm", title: "Evening wrap-up", body: "Note what went well today", minutes: 18 * 60 + 45, on: true, icon: "moon" },
];

function clock(mins: number) {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export default function ReminderPills({
  theme = "dark",
  accent = { h: 39, s: 0.84, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [items, setItems] = useState<Item[]>(SEED);
  const enabled = items.filter((i) => i.on);
  const upcoming = enabled.filter((i) => i.minutes > NOW).sort((a, b) => a.minutes - b.minutes);
  const next = upcoming[0] ?? enabled[0];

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
      <svg aria-hidden width="80" height="220" viewBox="0 0 80 220" style={{ position: "absolute", left: -28, top: 36, pointerEvents: "none" }}>
        <path d="M70 10c-40 30-40 160 10 200" fill="none" stroke={t.accent} strokeWidth="1.2" opacity="0.45" />
      </svg>
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden><circle cx="12" cy="12" r="8" /><path d="M12 8v5l3 2" /></svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Daily routine</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>
            NEXT {next ? clock(next.minutes) : "—"}
          </span>
        </div>

        <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
          {items.map((item) => {
            const hot = next?.id === item.id;
            return (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "center",
                  padding: "10px 10px",
                  borderRadius: 14,
                  border: `1px solid ${hot ? t.accent : t.line}`,
                  background: t.dark ? "rgba(255,255,255,0.03)" : t.sunken,
                  boxShadow: hot ? `0 0 18px hsl(${accent.h} ${accent.s * 100}% 50% / 0.18)` : "none",
                  opacity: item.on ? 1 : 0.45,
                }}
              >
                <span style={{ width: 32, height: 32, borderRadius: 99, flex: "none", display: "grid", placeItems: "center", background: t.accentSoft, boxShadow: `inset 0 0 0 1px ${t.accent}` }}>
                  <Glyph name={item.icon} color={t.accent} />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 650 }}>{item.title}</div>
                  <div style={{ marginTop: 2, fontSize: 11, color: t.ink2 }}>{item.body}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontFamily: MONO, fontSize: 13, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>{clock(item.minutes)}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6, justifyContent: "flex-end" }}>
                    <button
                      type="button"
                      onClick={() => setItems((xs) => xs.map((x) => (x.id === item.id ? { ...x, minutes: x.minutes + 10 } : x)))}
                      style={{ display: "flex", alignItems: "center", gap: 3, borderRadius: 99, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, font: "inherit", fontSize: 10, padding: "2px 6px", cursor: "pointer" }}
                    >
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="12" cy="12" r="8" /><path d="M12 8v5" /></svg>
                      10m
                    </button>
                    <button
                      type="button"
                      aria-pressed={item.on}
                      aria-label={`${item.title} enabled`}
                      onClick={() => setItems((xs) => xs.map((x) => (x.id === item.id ? { ...x, on: !x.on } : x)))}
                      style={{ width: 32, height: 18, borderRadius: 99, border: 0, padding: 2, background: item.on ? t.accent : t.raised, cursor: "pointer", boxShadow: item.on ? "none" : `inset 0 0 0 1px ${t.line}` }}
                    >
                      <span style={{ display: "block", width: 14, height: 14, borderRadius: 99, background: "#fff", transform: item.on ? "translateX(14px)" : "none" }} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Glyph({ name, color }: { name: Item["icon"]; color: string }) {
  const props = { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const body: Record<Item["icon"], ReactNode> = {
    sun: (<><circle cx="12" cy="12" r="3.5" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.5 5.5l1.5 1.5M17 17l1.5 1.5M18.5 5.5 17 7M7 17l-1.5 1.5" /></>),
    bolt: <path d="M13 3 5 14h7l-1 7 8-11h-7l1-7z" />,
    moon: <path d="M20 14.5A8 8 0 1 1 9.5 4 6.2 6.2 0 0 0 20 14.5z" />,
  };
  return <svg {...props} aria-hidden>{body[name]}</svg>;
}
