"use client";

// Audio Room — single file, no dependencies besides React 18+.
// Copy this file into your app as components/audio-room.tsx and render <AudioRoom />.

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

const PEOPLE = [
  { id: "nia", initials: "NB", name: "Nia", role: "Host", host: true, shift: 0 },
  { id: "dev", initials: "DP", name: "Dev", role: "Speaker", host: false, shift: 14 },
  { id: "rosa", initials: "RL", name: "Rosa", role: "Speaker", host: false, shift: 26 },
  { id: "ike", initials: "IO", name: "Ike", role: "Speaker", host: false, shift: -8 },
];

function ReactionIcon({ id, color }: { id: string; color: string }) {
  const p = { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (id === "flame") return <svg {...p}><path d="M12 3s4.5 3.2 4.5 7.2A4.5 4.5 0 1 1 8 11c0-1.6 1.2-2.6 1.6-4.2C10.4 8 12 8.2 12 3Z" /></svg>;
  if (id === "hundred") return <span style={{ fontFamily: MONO, fontSize: 8, fontWeight: 750, color, letterSpacing: "-0.04em" }}>100</span>;
  if (id === "heart") return <svg {...p}><path d="M12 19s-6-3.6-6-8a3.4 3.4 0 0 1 6-2 3.4 3.4 0 0 1 6 2c0 4.4-6 8-6 8Z" /></svg>;
  return (
    <svg {...p}>
      <path d="M8 11V6.5a1.5 1.5 0 0 1 3 0V11" />
      <path d="M11 10.2V5.8a1.5 1.5 0 0 1 3 0V11" />
      <path d="M14 10.5V7.2a1.5 1.5 0 0 1 3 0V13c0 3.2-2 6-5.2 6H11A5 5 0 0 1 6 14v-1.2a1.6 1.6 0 0 1 2.6-1.2" />
    </svg>
  );
}

export default function AudioRoom({
  theme = "dark",
  accent = { h: 18, s: 0.85, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [left, setLeft] = useState(false);
  const [hot, setHot] = useState("ike");
  const [react, setReact] = useState<string | null>(null);
  const listeners = 1284 + (left ? -1 : 0);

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
      <style>{`@keyframes ar-talk{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}`}</style>
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(80% 50% at 50% 110%, ${A(66, accent.s * 100, 0.16)}, transparent 70%)` }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, height: 18, padding: "0 8px", borderRadius: 999, background: t.accent, color: onAccent, fontSize: 9, fontWeight: 750, letterSpacing: "0.08em" }}>
          <span style={{ width: 5, height: 5, borderRadius: "50%", background: onAccent }} />
          LIVE
        </span>
        <span style={{ fontFamily: MONO, fontSize: 11, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>37:13</span>
      </div>

      <div style={{ position: "relative", marginTop: 12, fontSize: 15, fontWeight: 620, letterSpacing: "-0.02em" }}>
        Design systems at scale
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 8 }}>
        <span style={{ fontSize: 32, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
          {listeners.toLocaleString()}
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, color: t.ink2 }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M4 13a8 8 0 0 1 16 0" />
            <rect x="3" y="12" width="4" height="7" rx="1.4" />
            <rect x="17" y="12" width="4" height="7" rx="1.4" />
          </svg>
          listening
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 16, padding: "0 6px", opacity: left ? 0.45 : 1 }}>
        {PEOPLE.map((p) => {
          const speaking = hot === p.id && !left;
          const size = p.host ? 58 : 50;
          const bg = speaking ? t.accent : A(t.dark ? 58 : 62, accent.s * 100 - p.shift * 0.4);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setHot(p.id)}
              style={{ background: "transparent", border: 0, padding: 0, cursor: "pointer", font: "inherit", color: t.ink, width: 68, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}
            >
              <span style={{ position: "relative", width: size, height: size }}>
                <span
                  style={{
                    width: size,
                    height: size,
                    borderRadius: "50%",
                    background: bg,
                    color: onAccent,
                    display: "grid",
                    placeItems: "center",
                    fontWeight: 720,
                    fontSize: p.host ? 16 : 14,
                    letterSpacing: "-0.03em",
                    boxShadow: p.host
                      ? `0 0 0 3px ${t.bg}, 0 0 0 5px ${t.accent}, 0 0 16px ${A(62, accent.s * 100, 0.4)}`
                      : speaking
                        ? `0 0 16px ${A(62, accent.s * 100, 0.5)}`
                        : "none",
                    animation: speaking ? "ar-talk 1.4s ease infinite" : "none",
                  }}
                >
                  {p.initials}
                </span>
                {speaking && p.id === "ike" && (
                  <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden style={{ position: "absolute", right: -2, bottom: 2 }}>
                    <path d="M5 3l14 9-6 1.5L11 20 5 3Z" fill={t.ink} />
                  </svg>
                )}
              </span>
              <span style={{ fontSize: 11.5, fontWeight: 600 }}>{p.name}</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: 9.5, color: p.host ? t.accent : t.muted, marginTop: -4 }}>
                {p.host && (
                  <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z" /><path d="M6 11a6 6 0 0 0 12 0M12 17v4" /></svg>
                )}
                {p.role}
              </span>
            </button>
          );
        })}
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 16,
          padding: "8px 8px",
          borderRadius: 14,
          background: t.dark ? "rgba(0,0,0,0.28)" : t.sunken,
          border: `1px solid ${t.line}`,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <button
          type="button"
          onClick={() => setLeft((v) => !v)}
          style={{
            height: 28,
            padding: "0 12px",
            borderRadius: 999,
            border: `1px solid ${t.lineStrong}`,
            background: "transparent",
            color: t.ink,
            font: "inherit",
            fontSize: 11,
            fontWeight: 600,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
          }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M10 7V5H4v14h6v-2" />
            <path d="M10 12h10M16 8l4 4-4 4" />
          </svg>
          {left ? "Rejoin" : "Leave"}
        </button>
        <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          {["flame", "hundred", "heart", "wave"].map((id) => {
            const on = react === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                aria-label={id}
                onClick={() => setReact(on ? null : id)}
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: "50%",
                  border: 0,
                  background: on ? t.accent : A(t.dark ? 32 : 88),
                  color: on ? onAccent : t.accent,
                  cursor: "pointer",
                  display: "grid",
                  placeItems: "center",
                  padding: 0,
                }}
              >
                <ReactionIcon id={id} color={on ? onAccent : t.accent} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
