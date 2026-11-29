"use client";

// Dynamic Pill — single file, no dependencies besides React 18+.
// Copy this file into your app as components/dynamic-pill.tsx and render <DynamicPill />.

import { useEffect, useState, type ReactNode } from "react";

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

type Mode = "idle" | "timer" | "music" | "upload" | "call";

function Ico({ c, size = 14, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

function clock(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

const MODES: { id: Mode; label: string }[] = [
  { id: "idle", label: "Idle" },
  { id: "timer", label: "Timer" },
  { id: "music", label: "Music" },
  { id: "upload", label: "Upload" },
  { id: "call", label: "Call" },
];

export default function DynamicPill({
  theme = "dark",
  accent = { h: 39, s: 0.78, v: 0.85 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [mode, setMode] = useState<Mode>("music");
  const [open, setOpen] = useState(false);
  const [secs, setSecs] = useState(0);
  const island = t.dark ? "#101010" : t.sunken;
  const wash = `hsl(${accent.h} ${accent.s * 100}% 55% / 0.2)`;

  useEffect(() => {
    if (mode !== "timer" && mode !== "call" && mode !== "upload") return;
    const id = window.setInterval(() => setSecs((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, [mode]);

  const glyph = (id: Mode, c: string) => {
    if (id === "idle") return <Ico c={c}><path d="M21 14.5A8.5 8.5 0 1 1 9.5 3 6.5 6.5 0 0 0 21 14.5z" /></Ico>;
    if (id === "timer") return <Ico c={c}><circle cx="12" cy="13" r="7" /><path d="M12 10v3l2 2M9 3h6" /></Ico>;
    if (id === "music") return <Ico c={c}><path d="M9 18V6l10-2v12" /><circle cx="7" cy="18" r="2.2" /><circle cx="17" cy="16" r="2.2" /></Ico>;
    if (id === "upload") return <Ico c={c}><path d="M12 16V6" /><path d="m8 9 4-4 4 4" /><path d="M5 19h14" /></Ico>;
    return <Ico c={c}><path d="M8 3.5h3l1.4 3.6-2 1.4a12 12 0 0 0 5.1 5.1l1.4-2L20.5 13v3a2 2 0 0 1-2.2 2A15 15 0 0 1 5 5.7 2 2 0 0 1 7 3.5z" /></Ico>;
  };

  const uploadPct = Math.min(96, 64 + (secs % 20));
  const callSecs = 134 + secs;
  const timerLeft = Math.max(0, 25 * 60 - secs);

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
          ? "inset 0 1px 0 rgba(255,255,255,0.05), 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "inset 0 1px 0 rgba(255,255,255,0.9), 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <style>{`@keyframes dp-eq { 0%,100% { transform: scaleY(0.35); } 50% { transform: scaleY(1); } }`}</style>
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(80% 40% at 50% 112%, ${wash}, transparent 70%)` }} />}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "center" }}>
        <button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          style={{
            width: open ? "100%" : "auto",
            maxWidth: "100%",
            display: "flex",
            alignItems: "center",
            gap: 8,
            border: 0,
            background: island,
            color: t.ink,
            borderRadius: open ? 18 : 999,
            padding: open ? 12 : "6px 10px 6px 8px",
            cursor: "pointer",
            font: "inherit",
            boxShadow: `inset 0 0 0 1px ${t.line}, 0 8px 20px -12px rgba(0,0,0,0.8)`,
          }}
        >
          {mode === "music" && !open && (
            <>
              <span style={{ fontFamily: MONO, fontSize: 11, color: t.muted, fontVariantNumeric: "tabular-nums" }}>1:23</span>
              <span style={{ width: 22, height: 22, borderRadius: 7, background: t.accentSoft, display: "grid", placeItems: "center" }}>{glyph("music", t.accent)}</span>
              <span style={{ width: 36 }} />
              <span style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 12 }}>
                {[0, 0.15, 0.3, 0.08].map((d, i) => (
                  <span key={d + i} style={{ width: 2, height: 12, borderRadius: 1, background: t.accent, transformOrigin: "bottom", animation: `dp-eq 0.9s ${d}s ease-in-out infinite` }} />
                ))}
              </span>
              <Ico c={t.accent} size={12}><path d="M4 18V9M8 18V6M12 18v-5M16 18V8M20 18v-7" /></Ico>
              <Ico c={t.muted} size={13}><rect x="3" y="7" width="16" height="10" rx="2" /><path d="M19 10h2v4h-2" /></Ico>
            </>
          )}
          {mode !== "music" && !open && (
            <>
              <span style={{ width: 22, height: 22, borderRadius: 7, background: t.accentSoft, display: "grid", placeItems: "center" }}>{glyph(mode, t.accent)}</span>
              <span style={{ fontSize: 12, fontWeight: 650 }}>
                {mode === "idle" && "Focus"}
                {mode === "timer" && clock(timerLeft)}
                {mode === "upload" && `${uploadPct}%`}
                {mode === "call" && clock(callSecs)}
              </span>
            </>
          )}
          {open && (
            <span style={{ display: "flex", width: "100%", gap: 10, textAlign: "left" }}>
              <span style={{ width: 42, height: 42, borderRadius: 12, background: t.accentSoft, display: "grid", placeItems: "center", flex: "none" }}>{glyph(mode, t.accent)}</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: "block", fontSize: 13.5, fontWeight: 700 }}>
                  {mode === "music" && "Night Drive"}
                  {mode === "idle" && "Focus"}
                  {mode === "timer" && "Pomodoro"}
                  {mode === "upload" && "report.csv"}
                  {mode === "call" && "Maya Chen"}
                </span>
                <span style={{ display: "block", marginTop: 2, fontSize: 11.5, color: t.ink2 }}>
                  {mode === "music" && "Maya Chen · 1:23 / 3:05"}
                  {mode === "idle" && "Until 6:00 PM"}
                  {mode === "timer" && `${clock(timerLeft)} left`}
                  {mode === "upload" && `${uploadPct}% · almost done`}
                  {mode === "call" && clock(callSecs)}
                </span>
                {(mode === "music" || mode === "upload") && (
                  <span style={{ display: "block", marginTop: 8, height: 4, borderRadius: 99, background: t.raised, overflow: "hidden" }}>
                    <span style={{ display: "block", width: mode === "music" ? "42%" : `${uploadPct}%`, height: "100%", background: t.accent, boxShadow: t.accentGlow }} />
                  </span>
                )}
              </span>
            </span>
          )}
        </button>
        </div>

        <div style={{ marginTop: 10, textAlign: "center", fontSize: 11.5, color: t.muted }}>
          Tap the <span style={{ color: t.accent }}>{open ? "island" : "pill"}</span> to {open ? "collapse" : "expand"}
        </div>

        <div style={{ marginTop: 8, display: "flex", gap: 4, padding: 4, borderRadius: 14, background: t.dark ? "rgba(255,255,255,0.03)" : t.sunken, border: `1px solid ${t.line}` }}>
          {MODES.map((m) => {
            const on = mode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => { setMode(m.id); setSecs(0); setOpen(false); }}
                aria-pressed={on}
                style={{
                  flex: 1,
                  border: 0,
                  borderRadius: 10,
                  padding: "7px 0 6px",
                  background: on ? (t.dark ? "#f3f3f1" : t.ink) : "transparent",
                  color: on ? "#141414" : t.muted,
                  font: "inherit",
                  fontSize: 9.5,
                  fontWeight: 650,
                  cursor: "pointer",
                }}
              >
                <span style={{ display: "grid", placeItems: "center", marginBottom: 3 }}>{glyph(m.id, on ? t.accent : t.accent)}</span>
                {m.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
