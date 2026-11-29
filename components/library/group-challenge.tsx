"use client";

// Group Challenge — single file, no dependencies besides React 18+.
// Copy this file into your app as components/group-challenge.tsx and render <GroupChallenge />.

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

type Member = { id: string; initials: string; name: string; steps: number; you?: boolean };

const GOAL = 100000;
const SEED: Member[] = [
  { id: "maya", initials: "M", name: "Maya", steps: 18518 },
  { id: "leo", initials: "L", name: "Leo", steps: 15200 },
  { id: "you", initials: "Y", name: "You", steps: 13900, you: true },
  { id: "noor", initials: "N", name: "Noor", steps: 12158 },
];

export default function GroupChallenge({
  theme = "dark",
  accent = { h: 147, s: 0.76, v: 0.87 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#062216" : "#ffffff";
  const [members, setMembers] = useState(SEED);
  const ranked = [...members].sort((a, b) => b.steps - a.steps);
  const total = members.reduce((sum, m) => sum + m.steps, 0);
  const pct = Math.min(100, Math.round((total / GOAL) * 100));
  const left = Math.max(0, GOAL - total);
  const max = ranked[0]?.steps || 1;
  const ticks = 42;
  const filled = Math.round((pct / 100) * ticks);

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
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(80% 40% at 50% 110%, ${A(62, accent.s * 100, 0.14)}, transparent 70%)` }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinejoin="round" aria-hidden>
          <path d="m4 16 4-6 3 3 5-8 4 4" />
          <path d="M4 20h16" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>100k steps week</span>
      </div>

      <div style={{ position: "relative", display: "flex", gap: 12, marginTop: 14, alignItems: "center" }}>
        <div style={{ position: "relative", width: 78, height: 78, flex: "0 0 auto" }}>
          <svg width="78" height="78" viewBox="0 0 78 78" aria-hidden>
            {Array.from({ length: ticks }).map((_, i) => {
              const ang = (i / ticks) * Math.PI * 2 - Math.PI / 2;
              const on = i < filled;
              const x1 = 39 + Math.cos(ang) * 26;
              const y1 = 39 + Math.sin(ang) * 26;
              const x2 = 39 + Math.cos(ang) * 36;
              const y2 = 39 + Math.sin(ang) * 36;
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={on ? t.accent : t.raised} strokeWidth="3" strokeLinecap="round" />;
            })}
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: 16, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{pct}%</div>
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 640, fontVariantNumeric: "tabular-nums" }}>{total.toLocaleString()} <span style={{ color: t.ink2, fontWeight: 500 }}>of {GOAL.toLocaleString()} steps</span></div>
          <div style={{ display: "flex", gap: 4, marginTop: 8 }}>
            {[["02", "d"], ["05", "h"], ["41", "m"]].map(([n, u]) => (
              <span key={u} style={{ minWidth: 36, height: 28, borderRadius: 7, background: t.raised, border: `1px solid ${t.line}`, display: "grid", placeItems: "center", fontFamily: MONO, fontSize: 11, fontVariantNumeric: "tabular-nums" }}>
                {n}<span style={{ color: t.muted }}>{u}</span>
              </span>
            ))}
          </div>
          <div style={{ marginTop: 6, fontSize: 11, color: t.muted }}>{left.toLocaleString()} steps to go</div>
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        {ranked.map((m, i) => {
          const lead = i === 0;
          const width = (m.steps / max) * 100;
          return (
            <div key={m.id} style={{ display: "grid", gridTemplateColumns: "14px 22px 1fr auto", gap: 8, alignItems: "center" }}>
              <span style={{ fontFamily: MONO, fontSize: 11, color: t.muted }}>{i + 1}</span>
              <span style={{ width: 22, height: 22, borderRadius: "50%", background: m.you ? t.accent : A(t.dark ? 52 : 46, 62), color: onAccent, display: "grid", placeItems: "center", fontSize: 10, fontWeight: 750, boxShadow: lead ? `0 0 10px ${A(62, accent.s * 100, 0.45)}` : "none" }}>{m.initials}</span>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 620 }}>
                  {m.name}
                  {lead && (
                    <svg width="10" height="10" viewBox="0 0 24 24" aria-hidden><path d="m4 16 2.2-7L12 12l5.8-3L20 16H4Z" fill={t.accent} /></svg>
                  )}
                </div>
                <div style={{ marginTop: 4, height: 5, borderRadius: 3, background: t.raised, overflow: "hidden" }}>
                  <div style={{ width: `${width}%`, height: "100%", borderRadius: 3, background: t.accent, opacity: lead || m.you ? 1 : 0.4, boxShadow: lead ? `0 0 8px ${A(62, accent.s * 100, 0.55)}` : "none" }} />
                </div>
              </div>
              <span style={{ fontFamily: MONO, fontSize: 11, fontVariantNumeric: "tabular-nums", color: t.ink2 }}>{m.steps.toLocaleString()}</span>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => setMembers((list) => list.map((m) => (m.you ? { ...m, steps: m.steps + 1500 } : m)))}
        style={{
          position: "relative",
          marginTop: 16,
          width: "100%",
          height: 36,
          borderRadius: 10,
          border: 0,
          background: t.accent,
          color: onAccent,
          font: "inherit",
          fontSize: 13,
          fontWeight: 720,
          cursor: "pointer",
          boxShadow: `0 0 16px ${A(62, accent.s * 100, 0.4)}`,
        }}
      >
        + Log 1,500 steps
      </button>
    </div>
  );
}
