"use client";

// XP Level — single file, no dependencies besides React 18+.
// Copy this file into your app as components/xp-level.tsx and render <XpLevel />.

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

const QUESTS = [
  { id: "pr", label: "Review 3 pull requests", xp: 120, icon: "pr" },
  { id: "kudos", label: "Give kudos to a teammate", xp: 60, icon: "heart" },
  { id: "ship", label: "Ship a feature", xp: 250, icon: "star" },
] as const;

export default function XpLevel({
  theme = "dark",
  accent = { h: 257, s: 0.6, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const on = t.dark ? "#120818" : "#fff";
  const [done, setDone] = useState<string[]>([]);

  const bonus = QUESTS.reduce((s, q) => s + (done.includes(q.id) ? q.xp : 0), 0);
  const total = 340 + bonus;
  const leveled = total >= 750;
  const level = leveled ? 8 : 7;
  const title = leveled ? "Regular" : "Contributor";
  const into = leveled ? total - 750 : total;
  const cap = leveled ? 900 : 750;
  const reward = leveled ? "Custom theme" : "Animated avatar";
  const remain = cap - into;
  const marks = 22;
  const filled = Math.round((into / cap) * 8);

  const toggle = (id: string) => {
    setDone((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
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
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(100% 50% at 20% 0%, ${t.accent}18, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <path d="m12 2 2.4 5.2 5.6.8-4 3.9.9 5.6L12 15.8 7.1 17.5 8 11.9 4 8l5.6-.8L12 2z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Level {level} · {title}</span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 12, marginTop: 14 }}>
        <div style={{ position: "relative", width: 54, height: 60, flexShrink: 0, filter: `drop-shadow(0 0 10px ${t.accent}66)` }}>
          <svg width="54" height="60" viewBox="0 0 60 68" aria-hidden>
            <polygon points="30,2 56,17 56,49 30,66 4,49 4,17" fill={t.accent} />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: on, fontFamily: MONO, fontSize: 20, fontWeight: 700 }}>{level}</div>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <span style={{ fontFamily: MONO, fontSize: 34, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>{into}</span>
          <span style={{ fontSize: 13, color: t.ink2 }}>/ {cap} XP</span>
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "flex-end", gap: 3, height: 12, marginTop: 12 }}>
        {Array.from({ length: marks }, (_, i) => {
          const onBar = i < filled;
          return (
            <span
              key={i}
              style={{
                width: onBar ? 10 : 2,
                height: onBar ? 8 : i % 4 === 0 ? 8 : 5,
                borderRadius: 2,
                background: onBar ? t.accent : t.lineStrong,
                boxShadow: onBar && i === filled - 1 ? t.accentGlow : "none",
              }}
            />
          );
        })}
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", marginTop: 8, fontSize: 11, color: t.muted }}>
        <span style={{ fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{remain} XP to level {level + 1}</span>
        <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 4, color: t.accent }}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
            <path d="m12 3 2.2 4.8 5.2.7-3.8 3.6.9 5.2L12 15.4 7.5 17.3l.9-5.2L4.6 8.5l5.2-.7L12 3z" />
          </svg>
          {reward}
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", marginTop: 14 }}>
        <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>DAILY QUESTS</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>{done.length}/3</span>
      </div>

      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
        {QUESTS.map((q) => {
          const onQ = done.includes(q.id);
          return (
            <button
              key={q.id}
              onClick={() => toggle(q.id)}
              aria-pressed={onQ}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                width: "100%",
                textAlign: "left",
                borderRadius: 10,
                border: `1px solid ${onQ ? t.accent : t.line}`,
                background: onQ ? t.accentSoft : t.dark ? "rgba(255,255,255,0.025)" : t.sunken,
                color: t.ink,
                font: "inherit",
                fontSize: 12.5,
                padding: "9px 10px",
                cursor: "pointer",
              }}
            >
              <span style={{ width: 22, height: 22, borderRadius: "50%", background: t.accentSoft, color: t.accent, display: "grid", placeItems: "center", flexShrink: 0 }}>
                {onQ ? (
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="3" aria-hidden>
                    <path d="M5 12.5 10 17l9-10" />
                  </svg>
                ) : (
                  <QuestIcon name={q.icon} />
                )}
              </span>
              <span style={{ flex: 1 }}>{q.label}</span>
              <span style={{ fontFamily: MONO, fontSize: 11, color: t.accent, fontWeight: 700 }}>+{q.xp}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function QuestIcon({ name }: { name: "pr" | "heart" | "star" }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      {name === "pr" && <path d="M7 4v16M7 8h7a4 4 0 0 1 0 8H7" />}
      {name === "heart" && <path d="M12 19s-6-3.6-6-7.4A3.4 3.4 0 0 1 12 9a3.4 3.4 0 0 1 6 2.6C18 15.4 12 19 12 19z" />}
      {name === "star" && <path d="m12 4 2 4.4 4.8.6-3.4 3.2.8 4.8L12 15l-4.2 2 0.8-4.8L5.2 9l4.8-.6L12 4z" />}
    </svg>
  );
}
