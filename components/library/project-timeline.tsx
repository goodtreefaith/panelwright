"use client";

// Project Timeline — single file, no dependencies besides React 18+.
// Copy this file into your app as components/project-timeline.tsx and render <ProjectTimeline />.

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

type ProjectId = "Northwind" | "Ridgeline" | "Bluebird";

const START = 9;
const END = 16;
const NOW = 13.25;

const DAYS: { label: string; blocks: { id: ProjectId; start: number; end: number }[] }[] = [
  {
    label: "Thu 28",
    blocks: [
      { id: "Northwind", start: 10.4, end: 11.5 },
      { id: "Ridgeline", start: 12.0, end: 13.4 },
      { id: "Bluebird", start: 13.55, end: 15.05 },
    ],
  },
  {
    label: "Wed 27",
    blocks: [
      { id: "Northwind", start: 9.65, end: 11.55 },
      { id: "Ridgeline", start: 12.2, end: 13.2 },
    ],
  },
  {
    label: "Tue 26",
    blocks: [
      { id: "Bluebird", start: 11.85, end: 13.85 },
      { id: "Northwind", start: 14.55, end: 15.15 },
      { id: "Ridgeline", start: 15.2, end: 16 },
    ],
  },
];

const BASE: Record<ProjectId, number> = { Northwind: 1, Ridgeline: 0.55, Bluebird: 0.36 };

function fmt(mins: number) {
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  return `${h}h ${m}m`;
}

function hourLabel(h: number) {
  const suffix = h < 12 ? "AM" : "PM";
  const hr = h % 12 === 0 ? 12 : h % 12;
  return `${hr} ${suffix}`;
}

export default function ProjectTimeline({
  theme = "dark",
  accent = { h: 221, s: 0.67, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [active, setActive] = useState<ProjectId>("Bluebird");

  const totals: Record<ProjectId, number> = { Northwind: 0, Ridgeline: 0, Bluebird: 0 };
  DAYS.forEach((d) => d.blocks.forEach((b) => { totals[b.id] += (b.end - b.start) * 60; }));
  const all = totals.Northwind + totals.Ridgeline + totals.Bluebird;
  const hours = Math.floor(all / 60);
  const mins = Math.round(all % 60);
  const x = (hour: number) => ((hour - START) / (END - START || 1)) * 100;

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
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M5 3v18M5 4h12l-2.4 3.5L17 11H5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Project time</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>3 DAYS</span>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 5 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{hours}</span>
        <span style={{ fontSize: 13, color: t.ink2 }}>h</span>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{mins}</span>
        <span style={{ fontSize: 13, color: t.ink2 }}>m</span>
      </div>
      <div style={{ position: "relative", marginTop: 2, fontSize: 11, color: t.muted }}>tracked across all projects</div>

      <div style={{ position: "relative", marginTop: 14 }}>
        {DAYS.map((day) => (
          <div key={day.label} style={{ display: "flex", alignItems: "center", gap: 8, height: 32 }}>
            <span style={{ width: 46, flex: "0 0 auto", fontSize: 11, color: t.ink2 }}>{day.label}</span>
            <div style={{ position: "relative", flex: 1, height: 18 }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: 4, height: 10, borderRadius: 6, background: t.sunken }} />
              {day.blocks.map((b) => {
                const on = b.id === active;
                return (
                  <div
                    key={`${day.label}-${b.id}-${b.start}`}
                    title={`${b.id} · ${fmt((b.end - b.start) * 60)}`}
                    style={{
                      position: "absolute",
                      top: 2,
                      height: 14,
                      left: `${x(b.start)}%`,
                      width: `${Math.max(1.5, x(b.end) - x(b.start))}%`,
                      borderRadius: 8,
                      background: t.accent,
                      opacity: on ? 1 : BASE[b.id] * 0.85,
                      boxShadow: on ? t.accentGlow : "none",
                    }}
                  >
                    <span style={{ position: "absolute", left: 3, top: 4, width: 6, height: 6, borderRadius: 99, background: t.dark ? "#f5f5f4" : "#101010" }} />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: `calc(46px + 8px + (100% - 54px) * ${NOW - START} / ${END - START})`,
            top: 0,
            bottom: 18,
            width: 1.5,
            background: t.ink,
            pointerEvents: "none",
          }}
        >
          <span style={{ position: "absolute", top: -2, left: -2.5, width: 6, height: 6, borderRadius: 99, background: t.ink }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginLeft: 54, marginTop: 2, fontFamily: MONO, fontSize: 8, color: t.muted }}>
          {Array.from({ length: END - START + 1 }, (_, i) => (
            <span key={i}>{hourLabel(START + i)}</span>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", gap: 6, marginTop: 12, flexWrap: "wrap" }}>
        {(Object.keys(totals) as ProjectId[]).map((id) => {
          const on = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActive(id)}
              aria-pressed={on}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                border: `1px solid ${on ? t.accent : t.line}`,
                background: on ? t.accentSoft : t.raised,
                color: t.ink,
                borderRadius: 8,
                padding: "4px 8px",
                font: "inherit",
                fontSize: 10.5,
                cursor: "pointer",
                boxShadow: on ? t.accentGlow : "none",
              }}
            >
              <span style={{ width: 6, height: 6, borderRadius: 99, background: t.accent, opacity: on ? 1 : BASE[id] }} />
              <b style={{ fontWeight: 600 }}>{id}</b>
              <span style={{ fontFamily: MONO, color: t.muted, fontSize: 9.5 }}>{fmt(totals[id])}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
