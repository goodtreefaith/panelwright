"use client";

// Live Activity — single file, no dependencies besides React 18+.
// Copy this file into your app as components/live-activity.tsx and render <LiveActivity />.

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

function Ico({ c, size = 14, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

export default function LiveActivity({
  theme = "dark",
  accent = { h: 256, s: 0.6, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [open, setOpen] = useState(true);
  const [ping, setPing] = useState<"call" | "text" | null>(null);
  const island = t.dark ? "#101010" : "#f3f3f1";
  const wash = `hsl(${accent.h} ${accent.s * 100}% 55% / 0.28)`;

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
          ? `inset 0 1px 0 rgba(255,255,255,0.05), 0 0 28px ${wash}`
          : "inset 0 1px 0 rgba(255,255,255,0.9), 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(80% 50% at 50% 100%, ${wash}, transparent 70%)` }} />}
      <div style={{ position: "relative" }}>
        <div
          onClick={() => { setOpen((v) => !v); setPing(null); }}
          role="button"
          tabIndex={0}
          aria-expanded={open}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen((v) => !v); setPing(null); } }}
          style={{ width: "100%", border: 0, background: island, color: t.dark ? t.ink : "#101010", borderRadius: open ? 18 : 999, padding: open ? 14 : "8px 12px", cursor: "pointer", font: "inherit", textAlign: "left", boxShadow: `inset 0 0 0 1px ${t.line}` }}
        >
          {open ? (
            <>
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 28, height: 28, borderRadius: 8, background: t.accentSoft, display: "grid", placeItems: "center" }}>
                  <Ico c={t.accent} size={14}><path d="M21 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2" /><path d="M3 8h18v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" /><path d="M12 12v4M10 14h4" /></Ico>
                </span>
                <span>
                  <span style={{ display: "block", fontFamily: MONO, fontSize: 10, color: t.muted }}>Order #4821</span>
                  <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 15, fontWeight: 720, letterSpacing: "-0.02em" }}>
                    Picked up
                    <span style={{ width: 6, height: 6, borderRadius: 99, background: t.accent, boxShadow: t.accentGlow }} />
                  </span>
                </span>
                <span style={{ marginLeft: "auto", textAlign: "right" }}>
                  <span style={{ display: "block", fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>ETA</span>
                  <span style={{ fontSize: 22, fontWeight: 680, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>11<span style={{ fontSize: 12, fontWeight: 600, marginLeft: 3 }}>min</span></span>
                </span>
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 14 }}>
                <span style={{ width: 22, height: 22, borderRadius: 99, background: t.accent, display: "grid", placeItems: "center", boxShadow: t.accentGlow, flex: "none" }}>
                  <Ico c="#fff" size={11}><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2" /></Ico>
                </span>
                <span style={{ height: 3, flex: 1, borderRadius: 99, background: t.accent }} />
                <span style={{ width: 22, height: 22, borderRadius: 99, border: `1px solid ${t.lineStrong}`, display: "grid", placeItems: "center", flex: "none" }}>
                  <Ico c={t.muted} size={11}><path d="M3 15h13v4H3z" /><path d="M16 17h3l2-3v-2h-5" /><circle cx="7" cy="19" r="1.2" /><circle cx="17" cy="19" r="1.2" /></Ico>
                </span>
                <span style={{ height: 3, flex: 1.4, borderRadius: 99, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 4px, transparent 4px 7px)` }} />
                <span style={{ width: 22, height: 22, borderRadius: 99, border: `1px solid ${t.lineStrong}`, display: "grid", placeItems: "center", flex: "none" }}>
                  <Ico c={t.muted} size={11}><path d="M4 11 12 4l8 7" /><path d="M6 10v9h12v-9" /></Ico>
                </span>
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
                <span style={{ width: 22, height: 22, borderRadius: 99, background: t.raised, display: "grid", placeItems: "center", fontSize: 10, fontWeight: 700, color: t.ink2 }}>D</span>
                <span style={{ fontSize: 12.5, color: t.ink2 }}>Dana · your courier</span>
                <span style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
                  <button type="button" aria-label="Call Dana" onClick={(e) => { e.stopPropagation(); setPing("call"); }} style={{ width: 28, height: 28, borderRadius: 99, border: 0, background: t.raised, display: "grid", placeItems: "center", cursor: "pointer", padding: 0 }}>
                    <Ico c={ping === "call" ? t.accent : t.ink2} size={13}><path d="M8 3.5h3l1.4 3.6-2 1.4a12 12 0 0 0 5.1 5.1l1.4-2L20.5 13v3a2 2 0 0 1-2.2 2A15 15 0 0 1 5 5.7 2 2 0 0 1 7 3.5z" /></Ico>
                  </button>
                  <button type="button" aria-label="Message Dana" onClick={(e) => { e.stopPropagation(); setPing("text"); }} style={{ width: 28, height: 28, borderRadius: 99, border: 0, background: t.raised, display: "grid", placeItems: "center", cursor: "pointer", padding: 0 }}>
                    <Ico c={ping === "text" ? t.accent : t.ink2} size={13}><path d="M5 16.5A7 7 0 1 1 8.2 18L5 20v-3.5z" /></Ico>
                  </button>
                </span>
              </span>
            </>
          ) : (
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Ico c={t.accent} size={14}><path d="M21 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2" /><path d="M3 8h18v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" /></Ico>
              <span style={{ fontSize: 13, fontWeight: 680 }}>Picked up</span>
              <span style={{ marginLeft: "auto", fontVariantNumeric: "tabular-nums", fontWeight: 680 }}>11 min</span>
            </span>
          )}
        </div>
        {ping && open && <div style={{ marginTop: 8, textAlign: "center", fontSize: 11.5, color: t.accent }}>{ping === "call" ? "Calling Dana" : "Draft ready for Dana"}</div>}
        <div style={{ marginTop: 10, textAlign: "center", fontSize: 11.5, color: t.muted }}>
          Tap the <span style={{ color: t.accent }}>island</span> to {open ? "collapse" : "expand"}
        </div>
      </div>
    </div>
  );
}
