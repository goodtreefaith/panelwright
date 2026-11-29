"use client";

// Connection Status — single file, no dependencies besides React 18+.
// Copy this file into your app as components/connection-status.tsx and render <ConnectionStatus />.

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

export default function ConnectionStatus({
  theme = "dark",
  accent = { h: 150, s: 0.72, v: 0.84 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [online, setOnline] = useState(true);
  const inkOn = t.dark ? "#102018" : "#ffffff";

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
          ? `inset 0 1px 0 rgba(255,255,255,0.05), 0 0 22px hsl(${accent.h} ${accent.s * 100}% 62% / ${online ? 0.28 : 0})`
          : "inset 0 1px 0 rgba(255,255,255,0.9), 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden style={{ flex: "none" }}>
          <path d="M12 2.6 21.2 12 12 21.4 2.8 12 12 2.6z" fill={online ? t.accent : "none"} stroke={online ? t.accent : t.muted} strokeWidth="1.6" />
          {online ? (
            <path d="M8 12.2 11 15.2 16.2 9" fill="none" stroke={inkOn} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <path d="M9 9l6 6M15 9l-6 6" fill="none" stroke={t.muted} strokeWidth="1.8" strokeLinecap="round" />
          )}
        </svg>
        <span style={{ fontSize: 13.5, fontWeight: 700, letterSpacing: "-0.01em" }}>{online ? "Connected" : "Offline"}</span>
        <button
          onClick={() => setOnline((v) => !v)}
          style={{ marginLeft: "auto", border: 0, background: "transparent", color: online ? t.accent : t.ink2, font: "inherit", fontSize: 12.5, fontWeight: 650, cursor: "pointer", padding: 0 }}
        >
          {online ? "Go offline" : "Go online"}
        </button>
      </div>
      <div style={{ marginTop: 4, paddingLeft: 22, fontSize: 12, color: t.muted }}>
        {online ? "All changes saved · eu-west · 38 ms" : "Changes saved on this device · waiting to sync"}
      </div>
    </div>
  );
}
