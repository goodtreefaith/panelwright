"use client";

// Event RSVP — single file, no dependencies besides React 18+.
// Copy this file into your app as components/event-rsvp.tsx and render <EventRsvp />.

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

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const FACES = ["MC", "LP", "JH", "BR", "O"];
const SEATS = 40;
type Rsvp = "going" | "maybe" | "no";

export default function EventRsvp({
  theme = "dark",
  accent = { h: 39, s: 0.82, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [choice, setChoice] = useState<Rsvp>("going");
  const going = 31 + (choice === "going" ? 0 : -1);
  const left = SEATS - going;
  const pct = (going / (SEATS || 1)) * 100;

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
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(90% 50% at 80% 0%, ${A(66, accent.s * 100, 0.1)}, transparent 60%)` }} />
      )}

      <div style={{ position: "relative", display: "flex", gap: 12 }}>
        <div style={{ width: 52, borderRadius: 12, background: t.accentSoft, border: `1px solid ${A(66, accent.s * 100, 0.35)}`, textAlign: "center", padding: "6px 0 7px", flex: "0 0 auto" }}>
          <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.14em", color: t.accent, fontWeight: 700 }}>DEC</div>
          <div style={{ fontSize: 20, fontWeight: 680, letterSpacing: "-0.04em", lineHeight: 1.1, color: t.accent }}>12</div>
          <div style={{ fontSize: 10, color: t.ink2 }}>Sat</div>
        </div>
        <div style={{ minWidth: 0, paddingTop: 2 }}>
          <div style={{ fontSize: 15, fontWeight: 650, letterSpacing: "-0.02em" }}>Design Systems Meetup</div>
          <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 6, fontSize: 11.5, color: t.ink2 }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="12" cy="12" r="8" /><path d="M12 8v5l3 2" /></svg>
            6:30 PM
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 3, fontSize: 11.5, color: t.ink2 }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" /><circle cx="12" cy="11" r="1.6" /></svg>
            Studio 4, Lisbon
          </div>
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", marginTop: 16 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <span style={{ fontSize: 30, fontWeight: 620, letterSpacing: "-0.04em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{going}</span>
          <span style={{ fontSize: 12, color: t.ink2 }}>going</span>
        </div>
        <div style={{ marginLeft: "auto", display: "flex" }}>
          {FACES.map((f, i) => (
            <span
              key={f}
              style={{
                width: 26,
                height: 26,
                borderRadius: "50%",
                marginLeft: i === 0 ? 0 : -8,
                background: A(t.dark ? 64 - i * 3 : 50, Math.max(48, accent.s * 100 - i * 6)),
                color: onAccent,
                border: `2px solid ${t.bg}`,
                boxSizing: "border-box",
                display: "grid",
                placeItems: "center",
                fontSize: 8,
                fontWeight: 750,
              }}
            >
              {f}
            </span>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 10, height: 7, borderRadius: 4, background: t.raised, overflow: "hidden" }}>
        <div aria-hidden style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 5px)` }} />
        <div style={{ position: "relative", width: `${pct}%`, height: "100%", background: t.accent, boxShadow: `0 0 12px ${A(62, accent.s * 100, 0.5)}` }} />
      </div>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 10.5, color: t.muted }}>
        <span>{left} spots left</span>
        <span style={{ fontFamily: MONO }}>{SEATS} seats</span>
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 14 }}>
        {([
          ["going", "Going"],
          ["maybe", "Maybe"],
          ["no", "Can't go"],
        ] as const).map(([key, label]) => {
          const on = choice === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setChoice(key)}
              aria-pressed={on}
              style={{
                height: 32,
                borderRadius: 8,
                border: on ? `1px solid ${t.accent}` : `1px solid ${t.line}`,
                background: t.raised,
                color: on ? t.ink : t.ink2,
                font: "inherit",
                fontSize: 12,
                fontWeight: on ? 650 : 500,
                cursor: "pointer",
                boxShadow: on ? `inset 0 0 0 1px ${A(66, accent.s * 100, 0.25)}` : "none",
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 14, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontSize: 11, color: t.muted }}>
        Hosted by <b style={{ color: t.ink, fontWeight: 640 }}>Oversight Collective</b>
      </div>
    </div>
  );
}
