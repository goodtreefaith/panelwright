"use client";

// Maintenance Notice — single file, no dependencies besides React 18+.
// Copy this file into your app as components/maintenance-notice.tsx and render <MaintenanceNotice />.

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
const START = 1 * 3600 + 34 * 60 + 59;

function Ico({ c, size = 14, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

function parts(sec: number) {
  const s = Math.max(0, sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return {
    clock: `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`,
    short: h > 0 ? `In ${h}h ${m}m` : `In ${m}m`,
  };
}

export default function MaintenanceNotice({
  theme = "dark",
  accent = { h: 37, s: 0.69, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [sec, setSec] = useState(START);
  const [hidden, setHidden] = useState(false);
  const [added, setAdded] = useState(false);
  const wash = `hsl(${accent.h} ${accent.s * 100}% 55% / 0.18)`;
  const time = parts(sec);

  useEffect(() => {
    if (hidden || sec <= 0) return;
    const id = window.setTimeout(() => setSec((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [hidden, sec]);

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
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(80% 40% at 50% 115%, ${wash}, transparent 70%)` }} />}
      <div style={{ position: "relative" }}>
        {hidden ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0" }}>
            <Ico c={t.accent}><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4L15 12l-3-3 2.7-2.7z" /></Ico>
            <span style={{ fontSize: 13 }}>Maintenance hidden</span>
            <button onClick={() => setHidden(false)} style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 12.5, fontWeight: 650, cursor: "pointer" }}>
              Show
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Ico c={t.accent} size={15}><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4L15 12l-3-3 2.7-2.7z" /></Ico>
              <span style={{ fontSize: 13.5, fontWeight: 700 }}>Scheduled maintenance</span>
              <span style={{ marginLeft: "auto", borderRadius: 999, padding: "3px 8px", background: t.accentSoft, color: t.accent, fontSize: 11, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
                {sec <= 0 ? "Now" : time.short}
              </span>
            </div>
            <div style={{ marginTop: 14, fontSize: 14.5, fontWeight: 720, letterSpacing: "-0.02em" }}>Planned database upgrade</div>
            <div style={{ marginTop: 3, fontSize: 12.5, color: t.ink2 }}>Up to 30 minutes of read-only mode.</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
              <span style={{ fontSize: 36, fontWeight: 680, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{sec <= 0 ? "0:00:00" : time.clock}</span>
              <span style={{ fontSize: 13, color: t.ink2 }}>{sec <= 0 ? "starting" : "until it starts"}</span>
            </div>
            <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: t.muted }}>
              <Ico c={t.muted} size={12}><circle cx="12" cy="12" r="8" /><path d="M12 8v4l2.5 1.5" /></Ico>
              Today, 2:58 PM – 3:28 PM
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
              {["API", "Dashboard", "Webhooks"].map((name) => (
                <span key={name} style={{ display: "inline-flex", alignItems: "center", gap: 5, borderRadius: 999, padding: "4px 8px", border: `1px solid ${t.line}`, background: t.raised, fontSize: 11.5, color: t.ink2 }}>
                  <span style={{ width: 5, height: 5, borderRadius: 99, background: t.accent }} />
                  {name}
                </span>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <button
                onClick={() => setAdded(true)}
                style={{ flex: 1, height: 38, borderRadius: 12, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, font: "inherit", fontSize: 12.5, fontWeight: 650, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }}
              >
                <Ico c={t.accent} size={13}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></Ico>
                {added ? "Added" : "Add to calendar"}
              </button>
              <button
                onClick={() => setHidden(true)}
                style={{ height: 38, padding: "0 12px", borderRadius: 12, border: `1px solid ${t.line}`, background: t.raised, color: t.ink2, font: "inherit", fontSize: 12.5, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                <Ico c={t.muted} size={13}><path d="M3 3l18 18" /><path d="M10.6 6.1A8 8 0 0 1 20 12s-1.2 2.2-3.4 3.8" /><path d="M6.1 6.3C3.8 8 3 12 3 12a18 18 0 0 0 6.4 5.2" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></Ico>
                Hide
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
