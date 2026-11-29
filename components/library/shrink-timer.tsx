"use client";

// Shrink Timer — single file, no dependencies besides React 18+.
// Copy this file into your app as components/shrink-timer.tsx and render <ShrinkTimer />.

import { useEffect, useState } from "react";

type Accent = { h: number; s: number; v: number };

function kit(theme: "light" | "dark", a: Accent) {
  const A = (l: number, s = a.s * 100) => `hsl(${a.h} ${s}% ${l}%)`;
  const dark = theme === "dark";
  return {
    dark,
    A,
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

const PRESETS = [1, 5, 10, 15, 30, 60];

function Stopwatch({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="14" r="7.500" />
      <path d="M12 14l3-3M10 2.500h4M12 2.500V6.500" />
    </svg>
  );
}

export default function ShrinkTimer({
  theme = "dark",
  accent = { h: 41, s: 0.84, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [minutes, setMinutes] = useState(10);
  const [left, setLeft] = useState(10 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const pick = (m: number) => {
    setMinutes(m);
    setLeft(m * 60);
    setRunning(false);
  };

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const total = minutes * 60 || 1;
  const done = 1 - left / total;
  const TICKS = 48;

  return (
    <div
      style={{
        width: 352,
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
        display: "flex",
        gap: 16,
      }}
    >
      {t.dark && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 70% at 70% 130%, ${t.accent}1f, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      {/* picker rail */}
      <div
        role="listbox"
        aria-label="Minutes"
        style={{
          position: "relative",
          width: 64,
          flexShrink: 0,
          borderRadius: 32,
          background: t.sunken,
          border: `1px solid ${t.line}`,
          boxShadow: t.dark ? "inset 0 2px 8px rgba(0,0,0,0.5)" : "inset 0 1px 4px rgba(0,0,0,0.08)",
          padding: "12px 6px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
        }}
      >
        <div style={{ marginBottom: 4 }}>
          <Stopwatch color={t.accent} size={14} />
        </div>
        {PRESETS.map((m) => {
          const on = m === minutes;
          return (
            <button
              key={m}
              role="option"
              aria-selected={on}
              onClick={() => pick(m)}
              style={{
                width: "100%",
                height: 26,
                borderRadius: 13,
                border: on ? `1.500px solid ${t.accent}` : "1.500px solid transparent",
                background: on ? t.accentSoft : "transparent",
                color: on ? t.ink : t.muted,
                fontFamily: MONO,
                fontSize: 11,
                fontWeight: 700,
                fontVariantNumeric: "tabular-nums",
                cursor: "pointer",
                boxShadow: on ? t.accentGlow : "none",
                transition: "all .14s ease",
              }}
            >
              {m}
            </button>
          );
        })}
      </div>

      {/* readout */}
      <div style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <Stopwatch color={t.accent} size={12} />
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Focus timer</span>
        </div>
        <div
          style={{
            marginTop: 12,
            fontSize: 38,
            fontWeight: 650,
            letterSpacing: "-0.04em",
            fontVariantNumeric: "tabular-nums",
            lineHeight: 1,
          }}
        >
          {mm}:{ss}
        </div>
        <div style={{ marginTop: 8, fontSize: 10, color: t.ink2 }}>
          {running ? `${Math.max(0, Math.ceil(left / 60))} min remaining` : left === 0 ? "Session complete" : "Scroll or tap to pick"}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, height: 14, alignItems: "center" }}>
          {Array.from({ length: TICKS }).map((_, i) => {
            const lit = i / TICKS < done;
            return (
              <span
                key={i}
                style={{
                  width: 1,
                  height: lit ? 9 : i % 6 === 0 ? 8 : 5,
                  background: lit ? t.accent : t.lineStrong,
                  borderRadius: 1,
                }}
              />
            );
          })}
        </div>

        <div style={{ flex: 1, minHeight: 20 }} />

        <button
          onClick={() => {
            if (left === 0) setLeft(minutes * 60);
            setRunning((r) => !r);
          }}
          style={{
            height: 34,
            borderRadius: 10,
            border: 0,
            background: t.accent,
            color: t.dark ? "#1b1204" : "#ffffff",
            fontFamily: SANS,
            fontSize: 11,
            fontWeight: 650,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            cursor: "pointer",
            boxShadow: t.accentGlow,
          }}
        >
          {running ? (
            <svg width="9" height="9" viewBox="0 0 10 10" fill="currentColor" aria-hidden>
              <rect x="1" y="1" width="3" height="8" rx="0.8" />
              <rect x="6" y="1" width="3" height="8" rx="0.8" />
            </svg>
          ) : (
            <svg width="9" height="9" viewBox="0 0 10 10" fill="currentColor" aria-hidden>
              <path d="M2 1l7 4-7 4z" />
            </svg>
          )}
          {running ? "Pause" : "Start"}
        </button>
      </div>
    </div>
  );
}
