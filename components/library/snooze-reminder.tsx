"use client";

// Snooze Reminder — single file, no dependencies besides React 18+.
// Copy this file into your app as components/snooze-reminder.tsx and render <SnoozeReminder />.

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

const OPTIONS = [
  { id: "10", label: "10 minutes", note: "Back at the top of the hour" },
  { id: "60", label: "1 hour", note: "Snoozed until later today" },
  { id: "180", label: "3 hours", note: "After the next block" },
  { id: "tom", label: "Tomorrow morning", note: "9:00 AM" },
];

export default function SnoozeReminder({
  theme = "dark",
  accent = { h: 40, s: 0.84, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"open" | "snoozed" | "done">("open");
  const [picked, setPicked] = useState<string | null>(null);
  const onInk = t.dark ? "#141414" : "#ffffff";
  const choice = OPTIONS.find((o) => o.id === picked);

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
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 42, pointerEvents: "none", background: `linear-gradient(180deg, transparent, hsl(${accent.h} ${accent.s * 100}% 48% / 0.2))` }} />
      {open && <button type="button" aria-label="Close snooze menu" onClick={() => setOpen(false)} style={{ position: "absolute", inset: 0, border: 0, background: "transparent", zIndex: 1, cursor: "default" }} />}
      <div style={{ position: "relative", zIndex: 2 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <span style={{ width: 34, height: 34, borderRadius: 10, background: t.accentSoft, display: "grid", placeItems: "center", flex: "none" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
            </svg>
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.accent }}>
              {phase === "done" ? "DONE" : phase === "snoozed" ? "SNOOZED" : "REMINDER · NOW"}
            </div>
            <div style={{ marginTop: 2, fontSize: 14, fontWeight: 680, letterSpacing: "-0.02em" }}>
              {phase === "done" ? "Q4 roadmap reviewed" : "Review Q4 roadmap"}
            </div>
            <div style={{ marginTop: 2, fontSize: 11.5, color: t.ink2 }}>
              {phase === "done" ? "Marked done just now" : phase === "snoozed" && choice ? choice.label : "Product · due today"}
            </div>
          </div>
        </div>

        {phase === "open" && (
          <div style={{ display: "flex", gap: 8, marginTop: 12, position: "relative" }}>
            <button type="button" onClick={() => setOpen((v) => !v)} style={{ flex: 1, borderRadius: 10, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, font: "inherit", fontSize: 12.5, fontWeight: 600, padding: "9px 10px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              Snooze
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="m6 9 6 6 6-6" /></svg>
            </button>
            <button type="button" onClick={() => { setPhase("done"); setOpen(false); }} style={{ flex: 1.15, border: 0, borderRadius: 10, background: t.accent, color: onInk, font: "inherit", fontSize: 12.5, fontWeight: 720, padding: "9px 10px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={onInk} strokeWidth="2.6" aria-hidden><path d="M5 12.5 10 17.5 19 7" /></svg>
              Done
            </button>
            {open && (
              <div style={{ position: "absolute", left: 0, right: "46%", bottom: 44, borderRadius: 12, border: `1px solid ${t.lineStrong}`, background: t.raised, boxShadow: "0 16px 30px -18px rgba(0,0,0,.8)", overflow: "hidden" }}>
                {OPTIONS.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => { setPicked(o.id); setPhase("snoozed"); setOpen(false); }}
                    style={{ display: "block", width: "100%", textAlign: "left", border: 0, borderBottom: `1px solid ${t.line}`, background: "transparent", color: t.ink, font: "inherit", padding: "8px 10px", cursor: "pointer" }}
                  >
                    <span style={{ display: "block", fontSize: 12, fontWeight: 640 }}>{o.label}</span>
                    <span style={{ display: "block", marginTop: 1, fontSize: 10, color: t.muted }}>{o.note}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {phase !== "open" && (
          <button type="button" onClick={() => { setPhase("open"); setPicked(null); }} style={{ marginTop: 12, borderRadius: 8, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, font: "inherit", fontSize: 11.5, padding: "6px 10px", cursor: "pointer" }}>
            {phase === "done" ? "Undo" : "Unsnooze"}
          </button>
        )}
      </div>
    </div>
  );
}
