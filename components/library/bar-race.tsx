"use client";

// Bar Race — single file, no dependencies besides React 18+.
// Copy this file into your app as components/bar-race.tsx and render <BarRace />.

import { useEffect, useState } from "react";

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

const YEARS = [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];

const LANGS: { name: string; v: number[] }[] = [
  { name: "Python", v: [38.2, 43.4, 48.1, 52.6, 55.0, 57.4, 58.8, 60.1] },
  { name: "Java", v: [44.8, 43.3, 40.2, 37.5, 34.8, 32.1, 30.4, 28.6] },
  { name: "PHP", v: [31.6, 27.4, 23.1, 19.4, 16.2, 13.8, 11.5, 9.8] },
  { name: "TypeScript", v: [11.2, 17.2, 24.6, 31.8, 38.4, 44.2, 49.0, 52.7] },
  { name: "Go", v: [12.4, 16.6, 20.8, 24.1, 27.5, 30.2, 32.8, 34.5] },
  { name: "Kotlin", v: [6.1, 7.6, 9.2, 10.8, 12.4, 13.6, 14.2, 14.8] },
];

const SPEEDS = [1, 2, 4] as const;
const ROW = 30;

export default function BarRace({
  theme = "dark",
  accent = { h: 17, s: 0.85, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100) => `hsl(${accent.h} ${s}% ${l}%)`;
  const [year, setYear] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setYear((y) => (y + 1) % YEARS.length);
    }, Math.round(980 / speed));
    return () => clearInterval(id);
  }, [playing, speed]);

  const ranked = LANGS.map((lang) => ({ name: lang.name, value: lang.v[year] ?? 0 })).sort(
    (a, b) => b.value - a.value,
  );
  const max = ranked[0]?.value || 1;
  const leader = ranked[0]?.name ?? "Python";

  const scrub = (clientX: number, el: HTMLDivElement) => {
    const rect = el.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (clientX - rect.left) / (rect.width || 1)));
    setYear(Math.round(p * (YEARS.length - 1)));
    setPlaying(false);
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
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%), linear-gradient(180deg, transparent 62%, ${A(42)}24 100%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M4 20V10" />
          <path d="M10 20V4" />
          <path d="M16 20v-7" />
          <path d="M22 20H2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Language popularity</span>
        <button
          onClick={() => setSpeed((s) => SPEEDS[(SPEEDS.indexOf(s) + 1) % SPEEDS.length] ?? 1)}
          aria-label={`Speed ${speed} times`}
          style={{
            marginLeft: "auto",
            border: `1px solid ${t.line}`,
            background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)",
            color: t.ink2,
            borderRadius: 8,
            padding: "3px 8px",
            fontFamily: MONO,
            fontSize: 10,
            cursor: "pointer",
          }}
        >
          {speed}×
        </button>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {YEARS[year]}
        </span>
        <span style={{ fontSize: 12.5, color: t.ink2 }}>{leader} leads</span>
      </div>

      <div style={{ position: "relative", height: ROW * ranked.length, marginTop: 8 }}>
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: 78,
            right: 0,
            top: 4,
            bottom: 4,
            backgroundImage: `repeating-linear-gradient(90deg, ${t.line} 0 1px, transparent 1px 18px)`,
            pointerEvents: "none",
          }}
        />
        {ranked.map((row, rank) => {
          const pct = (row.value / max) * 100;
          const lead = rank === 0;
          const inside = pct > 58;
          return (
            <div
              key={row.name}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: rank * ROW,
                height: ROW - 6,
                display: "flex",
                alignItems: "center",
                gap: 8,
                transition: "top .65s cubic-bezier(.2,.7,.2,1)",
              }}
            >
              <span
                style={{
                  width: 70,
                  textAlign: "right",
                  fontSize: 11,
                  color: lead ? t.ink : t.ink2,
                  flexShrink: 0,
                }}
              >
                {row.name}
              </span>
              <div style={{ position: "relative", flex: 1, height: 16 }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    borderRadius: 3,
                    background: `linear-gradient(90deg, ${A(t.dark ? 30 : 70)} 0%, ${A(t.dark ? 52 : 48)} 62%, ${t.accent} 100%)`,
                    opacity: lead ? 1 : 0.38 + (pct / 100) * 0.28,
                    boxShadow: lead ? t.accentGlow : "none",
                    transition: "width .65s cubic-bezier(.2,.7,.2,1)",
                  }}
                />
                <span
                  style={{
                    position: "absolute",
                    top: 1,
                    left: inside ? `calc(${pct}% - 40px)` : `calc(${pct}% + 6px)`,
                    fontFamily: MONO,
                    fontSize: 10,
                    fontVariantNumeric: "tabular-nums",
                    color: inside && lead ? "#2a140c" : t.ink,
                    fontWeight: 600,
                  }}
                >
                  {row.value.toFixed(1)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12, position: "relative" }}>
        <button
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "Pause" : "Play"}
          aria-pressed={playing}
          style={{
            width: 28,
            height: 28,
            borderRadius: 14,
            border: 0,
            background: t.accent,
            color: t.dark ? "#1a100c" : "#ffffff",
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
            boxShadow: t.accentGlow,
            flexShrink: 0,
          }}
        >
          {playing ? (
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
              <rect x="1" y="0.5" width="2.4" height="9" rx="0.6" fill="currentColor" />
              <rect x="6.6" y="0.5" width="2.4" height="9" rx="0.6" fill="currentColor" />
            </svg>
          ) : (
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
              <path d="M2 0.8 L8.6 5 L2 9.2 Z" fill="currentColor" />
            </svg>
          )}
        </button>
        <div style={{ flex: 1 }}>
          <div
            role="slider"
            aria-valuemin={YEARS[0]}
            aria-valuemax={YEARS[YEARS.length - 1]}
            aria-valuenow={YEARS[year]}
            aria-label="Year"
            tabIndex={0}
            onPointerDown={(e) => {
              (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
              scrub(e.clientX, e.currentTarget);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) scrub(e.clientX, e.currentTarget);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") setYear((y) => Math.min(YEARS.length - 1, y + 1));
              if (e.key === "ArrowLeft") setYear((y) => Math.max(0, y - 1));
            }}
            style={{ position: "relative", height: 18, cursor: "pointer", touchAction: "none" }}
          >
            <div style={{ position: "absolute", left: 0, right: 0, top: 8, height: 2, borderRadius: 1, background: t.lineStrong }} />
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 8,
                height: 2,
                width: `${(year / (YEARS.length - 1 || 1)) * 100}%`,
                background: t.accent,
                borderRadius: 1,
              }}
            />
            <div
              style={{
                position: "absolute",
                top: 3,
                left: `calc(${(year / (YEARS.length - 1 || 1)) * 100}% - 6px)`,
                width: 12,
                height: 12,
                borderRadius: 6,
                background: "#f5f5f4",
                boxShadow: `0 0 0 3px ${t.accent}`,
              }}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 2 }}>
            {YEARS.map((y, i) => (
              <span
                key={y}
                style={{
                  fontFamily: MONO,
                  fontSize: 8,
                  color: i === year ? t.ink : t.muted,
                  fontWeight: i === year ? 650 : 450,
                }}
              >
                {y}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
