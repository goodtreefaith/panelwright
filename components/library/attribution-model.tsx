"use client";

// Attribution Model — single file, no dependencies besides React 18+.
// Copy this file into your app as components/attribution-model.tsx and render <AttributionModel />.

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

type Model = "first" | "last" | "linear" | "decay" | "ushape";
type Chan = "Search" | "Direct" | "Email" | "Social" | "Ads";

const MODELS: { id: Model; label: string }[] = [
  { id: "first", label: "First" },
  { id: "last", label: "Last" },
  { id: "linear", label: "Linear" },
  { id: "decay", label: "Decay" },
  { id: "ushape", label: "U-shape" },
];

const COPY: Record<Model, string> = {
  first: "All credit goes to the opening touch.",
  last: "All credit goes to the closing touch.",
  linear: "Credit is split evenly across every touch.",
  decay: "Recent touches earn more of the credit.",
  ushape: "First and last touches earn the most.",
};

const ROWS: Record<Model, { name: Chan; value: number; delta: number }[]> = {
  linear: [
    { name: "Search", value: 5083, delta: 1863 },
    { name: "Direct", value: 4317, delta: -9183 },
    { name: "Email", value: 4150, delta: 1750 },
    { name: "Social", value: 2950, delta: 2950 },
    { name: "Ads", value: 2500, delta: 2500 },
  ],
  first: [
    { name: "Social", value: 9600, delta: 9600 },
    { name: "Search", value: 4100, delta: 880 },
    { name: "Ads", value: 3000, delta: 3000 },
    { name: "Email", value: 1400, delta: -1000 },
    { name: "Direct", value: 900, delta: -12600 },
  ],
  last: [
    { name: "Direct", value: 13500, delta: 0 },
    { name: "Search", value: 3220, delta: 0 },
    { name: "Email", value: 2280, delta: 0 },
    { name: "Social", value: 0, delta: 0 },
    { name: "Ads", value: 0, delta: 0 },
  ],
  decay: [
    { name: "Direct", value: 7800, delta: -5700 },
    { name: "Search", value: 3600, delta: 380 },
    { name: "Email", value: 3400, delta: 1120 },
    { name: "Social", value: 2200, delta: 2200 },
    { name: "Ads", value: 2000, delta: 2000 },
  ],
  ushape: [
    { name: "Direct", value: 5600, delta: -7900 },
    { name: "Search", value: 4700, delta: 1480 },
    { name: "Social", value: 3900, delta: 3900 },
    { name: "Email", value: 2500, delta: 220 },
    { name: "Ads", value: 2300, delta: 2300 },
  ],
};

const JOURNEYS: { touches: Chan[]; amount: number }[] = [
  { touches: ["Social", "Search", "Email", "Direct"], amount: 4200 },
  { touches: ["Ads", "Search", "Direct"], amount: 2800 },
  { touches: ["Search", "Email", "Social", "Direct"], amount: 6100 },
  { touches: ["Social", "Email", "Direct"], amount: 1900 },
  { touches: ["Ads", "Search", "Email", "Direct"], amount: 2400 },
  { touches: ["Search", "Direct"], amount: 1600 },
];

function weights(n: number, model: Model): number[] {
  let raw: number[];
  if (model === "linear") raw = Array.from({ length: n }, () => 1 / (n || 1));
  else if (model === "first") raw = Array.from({ length: n }, (_, i) => (i === 0 ? 1 : 0));
  else if (model === "last") raw = Array.from({ length: n }, (_, i) => (i === n - 1 ? 1 : 0));
  else if (model === "decay") {
    const w = Array.from({ length: n }, (_, i) => i + 1);
    const s = w.reduce((a, b) => a + b, 0) || 1;
    raw = w.map((v) => v / s);
  } else if (n <= 1) raw = [1];
  else if (n === 2) raw = [0.5, 0.5];
  else {
    const mid = 0.2 / (n - 2);
    raw = Array.from({ length: n }, (_, i) => (i === 0 || i === n - 1 ? 0.4 : mid));
  }
  const pct = raw.map((v) => Math.round(v * 100));
  const drift = 100 - pct.reduce((a, b) => a + b, 0);
  let idx = 0;
  pct.forEach((v, i) => {
    if (v > pct[idx]) idx = i;
  });
  pct[idx] = (pct[idx] ?? 0) + drift;
  return pct;
}

function ChanIcon({ name, color }: { name: string; color: string }) {
  const common = { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (name === "Search") return <svg {...common} aria-hidden><circle cx="11" cy="11" r="6" /><path d="m20 20-3.5-3.5" /></svg>;
  if (name === "Direct") return <svg {...common} aria-hidden><path d="M5 12h12" /><path d="m13 6 6 6-6 6" /></svg>;
  if (name === "Email") return <svg {...common} aria-hidden><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>;
  if (name === "Social") return <svg {...common} aria-hidden><circle cx="6" cy="12" r="2" /><circle cx="16" cy="7" r="2" /><circle cx="16" cy="17" r="2" /><path d="m8 12 6-4M8 12l6 4" /></svg>;
  if (name === "Ads") return <svg {...common} aria-hidden><path d="M4 10v4l10 5V5L4 10z" /><path d="M14 9.5v5" /></svg>;
  return <svg {...common} aria-hidden><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>;
}

export default function AttributionModel({
  theme = "dark",
  accent = { h: 193, s: 0.76, v: 0.93 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [model, setModel] = useState<Model>("linear");
  const [journey, setJourney] = useState(0);
  const rows = ROWS[model];
  const top = rows[0];
  const max = Math.max(...rows.map((r) => r.value), 1);
  const trip = JOURNEYS[journey];
  const share = weights(trip.touches.length, model);
  const headline = Math.round((top.value / 19000) * 100);

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 15,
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
            background: `radial-gradient(120% 70% at 50% -20%, ${t.accent}16, transparent 55%), radial-gradient(80% 40% at 50% 120%, ${t.accent}20, transparent 62%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M9 7a4 4 0 1 0-1 2.5L14 15" />
            <circle cx="17" cy="17" r="3" />
            <circle cx="7" cy="7" r="3" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Attribution</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
            $19.0K TOTAL
          </span>
        </div>

        <div
          style={{
            marginTop: 12,
            display: "flex",
            gap: 1,
            padding: 2,
            borderRadius: 8,
            background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
            border: `1px solid ${t.line}`,
          }}
        >
          {MODELS.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={model === m.id}
              onClick={() => setModel(m.id)}
              style={{
                flex: 1,
                border: 0,
                borderRadius: 6,
                padding: "4px 0",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: model === m.id ? t.raised : "transparent",
                color: model === m.id ? t.ink : t.muted,
                boxShadow: model === m.id ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 14 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
            {headline}%
          </span>
          <span style={{ fontSize: 13, color: t.ink2 }}>to {top.name}</span>
        </div>
        <div style={{ marginTop: 2, fontSize: 11.5, color: t.muted }}>{COPY[model]}</div>

        <div
          style={{
            marginTop: 12,
            padding: "10px 10px 12px",
            borderRadius: 12,
            background: t.sunken,
            border: `1px solid ${t.line}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
              JOURNEY {journey + 1} OF {JOURNEYS.length} · ${trip.amount.toLocaleString()}
            </span>
            <span style={{ marginLeft: "auto", display: "flex", gap: 4 }}>
              {[ -1, 1 ].map((dir) => (
                <button
                  key={dir}
                  type="button"
                  aria-label={dir < 0 ? "Previous journey" : "Next journey"}
                  onClick={() => setJourney((j) => (j + dir + JOURNEYS.length) % JOURNEYS.length)}
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 6,
                    border: `1px solid ${t.line}`,
                    background: t.raised,
                    color: t.ink2,
                    cursor: "pointer",
                    font: "inherit",
                    fontSize: 11,
                    lineHeight: 1,
                  }}
                >
                  {dir < 0 ? "‹" : "›"}
                </button>
              ))}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "flex-start", marginTop: 10 }}>
            {trip.touches.map((name, i) => (
              <div key={`${name}-${i}`} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", position: "relative" }}>
                {i > 0 && (
                  <span style={{ position: "absolute", left: "-50%", right: "50%", top: 13, height: 1, background: t.lineStrong }} />
                )}
                <span
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 999,
                    display: "grid",
                    placeItems: "center",
                    background: t.bg,
                    border: `1px solid ${t.accent}66`,
                    position: "relative",
                  }}
                >
                  <ChanIcon name={name} color={t.accent} />
                </span>
                <span style={{ marginTop: 5, fontSize: 9.5, color: t.ink2 }}>{name}</span>
                <span style={{ fontFamily: MONO, fontSize: 9, color: t.muted, marginTop: 1 }}>{share[i]}%</span>
              </div>
            ))}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", position: "relative" }}>
              <span style={{ position: "absolute", left: "-50%", right: "50%", top: 13, height: 1, background: t.lineStrong }} />
              <span
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 999,
                  display: "grid",
                  placeItems: "center",
                  background: t.accent,
                  boxShadow: t.accentGlow,
                  position: "relative",
                }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={t.dark ? "#141414" : "#fff"} strokeWidth="2.4" aria-hidden>
                  <path d="M5 12.5 10 17l9-10" />
                </svg>
              </span>
              <span style={{ marginTop: 5, fontSize: 9.5, color: t.ink }}>Purchase</span>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 7 }}>
          {rows.map((row) => {
            const lead = row.value === max && row.value > 0;
            return (
              <div key={row.name} style={{ display: "grid", gridTemplateColumns: "78px 1fr auto", gap: 8, alignItems: "center" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11.5 }}>
                  <ChanIcon name={row.name} color={lead ? t.accent : t.ink2} />
                  {row.name}
                </span>
                <span style={{ height: 6, borderRadius: 3, background: t.raised, position: "relative", overflow: "hidden" }}>
                  <span
                    style={{
                      display: "block",
                      height: "100%",
                      width: `${(row.value / max) * 100}%`,
                      borderRadius: 3,
                      background: t.accent,
                      opacity: lead ? 1 : 0.4,
                      boxShadow: lead ? t.accentGlow : "none",
                    }}
                  />
                </span>
                <span style={{ fontFamily: MONO, fontSize: 10, fontVariantNumeric: "tabular-nums", textAlign: "right" }}>
                  <b style={{ fontWeight: 600 }}>${row.value.toLocaleString()}</b>{" "}
                  <span style={{ color: row.delta > 0 ? t.ok : row.delta < 0 ? t.bad : t.muted }}>
                    {row.delta > 0 ? "+" : row.delta < 0 ? "−" : ""}
                    {row.delta === 0 ? "0" : Math.abs(row.delta).toLocaleString()}
                  </span>
                </span>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 12, textAlign: "center", fontSize: 10, color: t.muted }}>
          Small figures: change vs last touch
        </div>
      </div>
    </div>
  );
}
