"use client";

// Storage Bar — single file, no dependencies besides React 18+.
// Copy this file into your app as components/storage-bar.tsx and render <StorageBar />.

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

const CAP = 256;
const BASE = { Videos: 71, Photos: 62, Apps: 48, System: 22, Cache: 19 };

const ACTIONS = [
  { id: "cache", label: "Clear app cache", free: 16, cat: "Cache" as const },
  { id: "photos", label: "Remove 214 duplicate photos", free: 11, cat: "Photos" as const },
  { id: "videos", label: "Offload videos older than a year", free: 29, cat: "Videos" as const },
];

const ORDER = ["Videos", "Photos", "Apps", "System", "Cache"] as const;
const OPACITY: Record<(typeof ORDER)[number], number> = { Videos: 1, Photos: 0.72, Apps: 0.5, System: 0.34, Cache: 0.22 };

export default function StorageBar({
  theme = "dark",
  accent = { h: 191, s: 0.8, v: 0.93 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [done, setDone] = useState<string[]>([]);
  const usage = { ...BASE };
  ACTIONS.forEach((a) => {
    if (done.includes(a.id)) usage[a.cat] = Math.max(0, usage[a.cat] - a.free);
  });
  const used = ORDER.reduce((s, k) => s + usage[k], 0);
  const free = CAP - used;
  const pct = Math.round((used / CAP) * 100);
  const left = ACTIONS.filter((a) => !done.includes(a.id));
  const reclaim = left.reduce((s, a) => s + a.free, 0);
  const inkOn = t.dark ? "#102028" : "#ffffff";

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <ellipse cx="12" cy="6" rx="8" ry="3" />
          <path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6" />
          <path d="M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Storage</span>
        {pct >= 80 && (
          <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 8px", borderRadius: 999, background: t.dark ? "rgba(240,179,84,0.15)" : "rgba(168,106,16,0.12)", color: t.warn, fontSize: 10.5, fontWeight: 650 }}>
            <span style={{ width: 6, height: 6, borderRadius: 99, background: t.warn }} />
            Filling up
          </span>
        )}
      </div>

      <div style={{ position: "relative", marginTop: 14, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{used}</span>
        <span style={{ fontSize: 13, color: t.ink2 }}>GB of {CAP} GB</span>
      </div>

      <div style={{ position: "relative", display: "flex", gap: 3, height: 16, marginTop: 12 }}>
        {ORDER.map((name) => (
          <div
            key={name}
            style={{
              flex: usage[name],
              borderRadius: 4,
              background: t.accent,
              opacity: OPACITY[name],
              boxShadow: name === "Videos" ? t.accentGlow : "none",
              minWidth: usage[name] > 0 ? 4 : 0,
            }}
          />
        ))}
        <div
          style={{
            flex: Math.max(free, 0.01),
            borderRadius: 4,
            backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 2px, transparent 2px 5px)`,
            backgroundColor: t.sunken,
          }}
        />
      </div>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 11, color: t.muted }}>
        <span>{pct}% used</span>
        <span>{free} GB free</span>
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 16px", marginTop: 14 }}>
        {ORDER.map((name) => (
          <div key={name} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5 }}>
            <span style={{ width: 7, height: 7, borderRadius: 2, background: t.accent, opacity: OPACITY[name] }} />
            <span style={{ color: t.ink2 }}>{name}</span>
            <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11.5, fontVariantNumeric: "tabular-nums" }}>{usage[name]} GB</span>
          </div>
        ))}
      </div>

      {left.length > 0 && (
        <div style={{ position: "relative", marginTop: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
            <span>FREE UP SPACE</span>
            <span>UP TO {reclaim} GB</span>
          </div>
          <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 8 }}>
            {left.map((a) => (
              <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 22, height: 22, borderRadius: 99, background: t.accentSoft, color: t.accent, display: "grid", placeItems: "center", flex: "0 0 auto" }}>
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                    <path d="M6 2v5M3.5 5.2 6 7.6l2.5-2.4M2.5 9.5h7" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                  </svg>
                </span>
                <span style={{ flex: 1, fontSize: 12.5 }}>{a.label}</span>
                <button
                  type="button"
                  onClick={() => setDone((prev) => [...prev, a.id])}
                  style={{
                    border: 0,
                    borderRadius: 8,
                    background: t.accent,
                    color: inkOn,
                    font: "inherit",
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "6px 8px",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  Free {a.free} GB
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
