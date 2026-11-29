"use client";

// Milestone Track — single file, no dependencies besides React 18+.
// Copy this file into your app as components/milestone-track.tsx and render <MilestoneTrack />.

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

const MILES = [
  { name: "Kickoff", date: "Sep 02", at: 0, state: "done" as const, note: "Scope locked with 14 people." },
  { name: "Design", date: "Sep 23", at: 21, state: "done" as const, note: "Flows signed off, 32 screens." },
  { name: "Build", date: "Oct 28", at: 57, state: "done" as const, note: "Feature complete, 186 tickets closed." },
  { name: "Beta", date: "Nov 18", at: 79, state: "now" as const, note: "1,200 testers invited, crash-free rate 99.4%." },
  { name: "Launch", date: "Dec 09", at: 100, state: "next" as const, note: "Store submission and a staged rollout." },
];

const PROGRESS = 58;

export default function MilestoneTrack({
  theme = "dark",
  accent = { h: 39, s: 0.84, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [sel, setSel] = useState(3);
  const current = MILES[sel] ?? MILES[3];
  const next = MILES.find((m) => m.state === "now") ?? MILES[3];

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
      <style>{`@keyframes mile-pulse { 0% { box-shadow: 0 0 0 0 ${t.accent}88 } 100% { box-shadow: 0 0 0 8px transparent } }`}</style>
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <path d="M4 14l6-8 4 5 6-7v12H4z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Mobile app v3 launch</span>
        <button
          onClick={() => setSel((i) => (i + 1) % MILES.length)}
          style={{
            marginLeft: "auto",
            border: 0,
            background: t.accent,
            color: t.dark ? "#1c1408" : "#fff",
            borderRadius: 20,
            padding: "5px 10px",
            font: "inherit",
            fontSize: 11,
            fontWeight: 650,
            cursor: "pointer",
            boxShadow: t.accentGlow,
          }}
        >
          Next milestone →
        </button>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em" }}>{PROGRESS}%</span>
        <span style={{ fontSize: 12.5, color: t.ink2 }}>complete</span>
      </div>
      <div style={{ position: "relative", fontSize: 11.5, color: t.muted, marginTop: 2 }}>
        Next: {next?.name} · {next?.date}
      </div>

      <div style={{ position: "relative", marginTop: 22, height: 72 }}>
        <div style={{ position: "absolute", left: 8, right: 8, top: 11, height: 4, borderRadius: 2, background: t.raised }} />
        <div
          style={{
            position: "absolute",
            left: 8,
            top: 11,
            height: 4,
            width: `calc((100% - 16px) * ${PROGRESS / 100})`,
            borderRadius: 2,
            background: t.accent,
            boxShadow: t.accentGlow,
          }}
        />
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: `calc(8px + (100% - 16px) * ${PROGRESS / 100})`,
            right: 8,
            top: 12,
            height: 2,
            backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 2px, transparent 2px 7px)`,
          }}
        />
        {MILES.map((m, i) => {
          const done = m.state === "done";
          const now = m.state === "now";
          return (
            <button
              key={m.name}
              onClick={() => setSel(i)}
              style={{
                position: "absolute",
                left: `calc(8px + (100% - 16px) * ${m.at / 100})`,
                top: 0,
                transform: "translateX(-50%)",
                border: 0,
                background: "transparent",
                padding: 0,
                cursor: "pointer",
                color: i === sel ? t.ink : t.ink2,
                width: 64,
              }}
            >
              <span
                style={{
                  display: "grid",
                  placeItems: "center",
                  width: now ? 18 : 16,
                  height: now ? 18 : 16,
                  margin: "2px auto 0",
                  borderRadius: 9,
                  background: done || now ? t.accent : t.bg,
                  border: now ? `2px solid ${t.bg}` : done ? "none" : `1.5px solid ${t.muted}`,
                  boxShadow: now ? `0 0 0 2px ${t.accent}` : "none",
                  animation: now ? "mile-pulse 1.8s ease-out infinite" : "none",
                  color: done || now ? (t.dark ? "#1c1408" : "#fff") : t.muted,
                }}
              >
                {done ? (
                  <svg width="9" height="9" viewBox="0 0 10 10" aria-hidden>
                    <path d="M1.5 5.2 L4 7.6 L8.5 2.4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                ) : now ? (
                  <span style={{ width: 6, height: 6, borderRadius: 3, background: t.dark ? "#1c1408" : "#fff" }} />
                ) : null}
              </span>
              <div style={{ marginTop: 8, fontSize: 11, fontWeight: i === sel ? 650 : 500 }}>{m.name}</div>
              <div style={{ fontFamily: MONO, fontSize: 8, color: t.muted }}>{m.date}</div>
            </button>
          );
        })}
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 8,
          border: `1px solid ${t.line}`,
          background: t.sunken,
          borderRadius: 12,
          padding: "10px 12px",
          display: "flex",
          gap: 10,
          alignItems: "flex-start",
        }}
      >
        <span
          style={{
            borderRadius: 20,
            padding: "3px 8px",
            fontSize: 10,
            background: current?.state === "done" ? t.accentSoft : current?.state === "now" ? t.accent : t.raised,
            color: current?.state === "now" ? (t.dark ? "#1c1408" : "#fff") : t.accent,
            fontWeight: 650,
            flexShrink: 0,
          }}
        >
          {current?.state === "done" ? "Done" : current?.state === "now" ? "In progress" : "Upcoming"}
        </span>
        <div>
          <div style={{ fontSize: 12.5, fontWeight: 600 }}>
            {current?.name} · {current?.date}
          </div>
          <div style={{ fontSize: 11.5, color: t.ink2, marginTop: 2 }}>{current?.note}</div>
        </div>
      </div>
    </div>
  );
}
