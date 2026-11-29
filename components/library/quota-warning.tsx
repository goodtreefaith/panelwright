"use client";

// Quota Warning — single file, no dependencies besides React 18+.
// Copy this file into your app as components/quota-warning.tsx and render <QuotaWarning />.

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
const CAP = 10000;
const PACE = 350;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function QuotaWarning({
  theme = "dark",
  accent = { h: 40, s: 0.85, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [used, setUsed] = useState(8600);
  const [alertAt, setAlertAt] = useState(90);
  const [upgraded, setUpgraded] = useState(false);
  const onInk = t.dark ? "#141414" : "#ffffff";
  const pct = Math.round((used / (CAP || 1)) * 100);
  const days = Math.max(0, Math.round((CAP - used) / (PACE || 1)));
  const end = new Date(Date.UTC(2026, 10, 27) + days * 86400000);
  const runOut = `${MONTHS[end.getUTCMonth()]} ${end.getUTCDate()}`;

  const setFromPointer = (clientX: number, width: number, left: number) => {
    const x = Math.min(1, Math.max(0, (clientX - left) / (width || 1)));
    setUsed(Math.round((x * CAP) / 100) * 100);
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
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 24px 40px -28px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 72, pointerEvents: "none", background: `linear-gradient(180deg, transparent, hsl(${accent.h} ${accent.s * 100}% 48% / 0.16))` }} />
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinejoin="round" aria-hidden>
            <path d="M13 3 5 14h7l-1 7 8-11h-7l1-7z" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>API usage</span>
          <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 5, borderRadius: 99, border: `1px solid ${t.warn}66`, background: `${t.warn}18`, color: t.warn, fontSize: 10.5, fontWeight: 650, padding: "3px 8px" }}>
            <span style={{ width: 6, height: 6, borderRadius: 99, background: t.warn }} />
            Warning
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
          <span style={{ fontSize: 32, fontWeight: 680, letterSpacing: "-0.04em", color: t.accent, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{pct}%</span>
          <span style={{ fontSize: 12, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>{used.toLocaleString()} of {CAP.toLocaleString()}</span>
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 10, alignItems: "flex-start" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={t.warn} strokeWidth="2" strokeLinejoin="round" style={{ marginTop: 1, flex: "none" }} aria-hidden>
            <path d="M12 3 2 20h20z" />
            <path d="M12 10v4M12 17h.01" />
          </svg>
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 650 }}>You&apos;ve used {pct}% of your API calls</div>
            <div style={{ marginTop: 2, fontSize: 11.5, color: t.ink2 }}>About {days} {days === 1 ? "day" : "days"} left at this pace.</div>
          </div>
        </div>

        <div style={{ position: "relative", height: 8, marginTop: 14, borderRadius: 99, background: t.sunken }}>
          <div aria-hidden style={{ position: "absolute", inset: 0, borderRadius: 99, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 5px)` }} />
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${Math.min(100, pct)}%`, borderRadius: 99, background: t.accent, boxShadow: `0 0 12px hsl(${accent.h} ${accent.s * 100}% 62% / 0.4)` }} />
          <div style={{ position: "absolute", left: `${alertAt}%`, top: -3, width: 2, height: 14, borderRadius: 1, background: t.ink }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 10.5, color: t.muted }}>
          <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></svg>
            Runs out around {runOut}
          </span>
          <span>Alert at {alertAt}%</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 14 }}>
          <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>ALERT ME AT</span>
          <span style={{ marginLeft: "auto", display: "flex", gap: 4 }}>
            {[70, 80, 90].map((n) => {
              const on = alertAt === n;
              return (
                <button key={n} type="button" aria-pressed={on} onClick={() => setAlertAt(n)} style={{ borderRadius: 99, border: `1px solid ${on ? t.accent : t.line}`, background: on ? t.accentSoft : "transparent", color: on ? t.accent : t.ink2, font: "inherit", fontSize: 11, fontWeight: 650, padding: "4px 8px", cursor: "pointer" }}>
                  {n}%
                </button>
              );
            })}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setUpgraded(true)}
          style={{
            marginTop: 14,
            width: "100%",
            border: 0,
            borderRadius: 10,
            padding: "11px 12px",
            background: t.accent,
            color: onInk,
            font: "inherit",
            fontSize: 13,
            fontWeight: 700,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            boxShadow: `0 10px 24px -12px hsl(${accent.h} ${accent.s * 100}% 48% / 0.8)`,
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={onInk} strokeWidth="2.4" aria-hidden><path d="M13 3 5 14h7l-1 7 8-11h-7l1-7z" /></svg>
          {upgraded ? "Pro is ready · 50,000 API calls" : "Upgrade to Pro · 50,000 API calls"}
        </button>

        <div style={{ marginTop: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, color: t.muted }}>
            <span>Try usage</span>
            <span style={{ fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: t.ink2 }}>{used.toLocaleString()}</span>
          </div>
          <div
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              const r = e.currentTarget.getBoundingClientRect();
              setFromPointer(e.clientX, r.width, r.left);
            }}
            onPointerMove={(e) => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
              const r = e.currentTarget.getBoundingClientRect();
              setFromPointer(e.clientX, r.width, r.left);
            }}
            style={{ position: "relative", height: 22, marginTop: 6, cursor: "pointer" }}
          >
            <div style={{ position: "absolute", left: 0, right: 0, top: 8, height: 6, borderRadius: 99, background: t.sunken }}>
              <div aria-hidden style={{ position: "absolute", inset: 0, borderRadius: 99, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 5px)` }} />
              <div style={{ width: `${pct}%`, height: "100%", borderRadius: 99, background: t.accent }} />
            </div>
            <div style={{ position: "absolute", top: 4, left: `calc(${pct}% - 7px)`, width: 14, height: 14, borderRadius: 99, background: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,.45)" }} />
          </div>
        </div>
      </div>
    </div>
  );
}
