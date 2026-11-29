"use client";

// Customer Health — single file, no dependencies besides React 18+.
// Copy this file into your app as components/customer-health.tsx and render <CustomerHealth />.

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

type Factor = { name: string; score: number; weight: number };

const BOOKS: Record<string, { name: string; plan: string; delta: number; spark: number[]; factors: Factor[] }> = {
  umbrella: {
    name: "Umbrella",
    plan: "Enterprise",
    delta: 11,
    spark: [62, 64, 63, 66, 68, 71, 73, 76, 78, 80, 83, 86],
    factors: [
      { name: "Usage", score: 88, weight: 30 },
      { name: "Adoption", score: 74, weight: 25 },
      { name: "Support", score: 92, weight: 15 },
      { name: "Billing", score: 100, weight: 15 },
      { name: "Sentiment", score: 81, weight: 15 },
    ],
  },
  globex: {
    name: "Globex",
    plan: "Mid-market",
    delta: -4,
    spark: [78, 76, 77, 74, 73, 72, 70, 71, 69, 68, 70, 69],
    factors: [
      { name: "Usage", score: 58, weight: 30 },
      { name: "Adoption", score: 66, weight: 25 },
      { name: "Support", score: 80, weight: 15 },
      { name: "Billing", score: 84, weight: 15 },
      { name: "Sentiment", score: 72, weight: 15 },
    ],
  },
  initech: {
    name: "Initech",
    plan: "Startup",
    delta: -9,
    spark: [64, 62, 60, 58, 57, 55, 54, 52, 50, 49, 48, 49],
    factors: [
      { name: "Usage", score: 44, weight: 25 },
      { name: "Adoption", score: 51, weight: 20 },
      { name: "Support", score: 60, weight: 15 },
      { name: "Billing", score: 70, weight: 15 },
      { name: "Sentiment", score: 32, weight: 25 },
    ],
  },
};

const IDS = ["umbrella", "globex", "initech"] as const;

function scoreOf(factors: Factor[]) {
  const w = factors.reduce((a, f) => a + f.weight, 0) || 1;
  return Math.round(factors.reduce((a, f) => a + f.score * f.weight, 0) / w);
}

export default function CustomerHealth({
  theme = "dark",
  accent = { h: 146, s: 0.72, v: 0.85 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [id, setId] = useState<(typeof IDS)[number]>("umbrella");
  const [editing, setEditing] = useState(false);
  const [weights, setWeights] = useState<Record<string, Factor[]>>(() =>
    Object.fromEntries(IDS.map((key) => [key, BOOKS[key].factors.map((f) => ({ ...f }))])),
  );

  const book = BOOKS[id];
  const factors = weights[id] ?? book.factors;
  const score = scoreOf(factors);
  const weakest = factors.reduce((a, b) => (b.score < a.score ? b : a));
  const label = score >= 80 ? "HEALTHY" : score >= 60 ? "WATCH" : "AT RISK";
  const labelColor = score >= 80 ? t.accent : score >= 60 ? t.warn : t.bad;
  const spark = book.spark;
  const sMin = Math.min(...spark);
  const sMax = Math.max(...spark);
  const sparkD = spark
    .map((v, i) => {
      const x = (i / (spark.length - 1 || 1)) * 150;
      const y = 36 - ((v - sMin) / (sMax - sMin || 1)) * 28;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");

  const bump = (name: string, dir: 1 | -1) => {
    setWeights((all) => {
      const next = (all[id] ?? []).map((f) => ({ ...f }));
      const i = next.findIndex((f) => f.name === name);
      if (i < 0) return all;
      const others = next.map((f, idx) => ({ f, idx })).filter((x) => x.idx !== i);
      const donor = [...others].sort((a, b) => (dir === 1 ? b.f.weight - a.f.weight : a.f.weight - b.f.weight))[0];
      if (!donor) return all;
      if (dir === 1 && donor.f.weight <= 5) return all;
      if (dir === -1 && next[i].weight <= 5) return all;
      next[i].weight += 5 * dir;
      donor.f.weight -= 5 * dir;
      return { ...all, [id]: next };
    });
  };

  const ticks = Array.from({ length: 48 }, (_, i) => {
    const ang = -Math.PI / 2 + (i / 48) * Math.PI * 2;
    const lit = i / 48 < score / 100;
    const r0 = 30;
    const r1 = 38;
    return { i, lit, x1: 42 + Math.cos(ang) * r0, y1: 42 + Math.sin(ang) * r0, x2: 42 + Math.cos(ang) * r1, y2: 42 + Math.sin(ang) * r1 };
  });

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
            background: `radial-gradient(120% 70% at 50% -20%, ${t.accent}14, transparent 55%), radial-gradient(80% 40% at 50% 120%, ${t.accent}16, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
            <path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Customer health</span>
          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              gap: 1,
              padding: 2,
              borderRadius: 7,
              background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
              border: `1px solid ${t.line}`,
            }}
          >
            {IDS.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={id === key}
                onClick={() => setId(key)}
                style={{
                  border: 0,
                  borderRadius: 5,
                  padding: "3px 7px",
                  font: "inherit",
                  fontSize: 9.5,
                  cursor: "pointer",
                  background: id === key ? t.raised : "transparent",
                  color: id === key ? t.ink : t.muted,
                  boxShadow: id === key ? `0 1px 0 ${t.lineStrong}` : "none",
                }}
              >
                {BOOKS[key].name}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, marginTop: 12, alignItems: "center" }}>
          <svg width="86" height="86" viewBox="0 0 84 84" aria-label={`Health score ${score}`}>
            {ticks.map((tick) => (
              <line
                key={tick.i}
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                stroke={tick.lit ? t.accent : t.lineStrong}
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity={tick.lit ? 1 : 0.45}
              />
            ))}
            <text x="42" y="40" textAnchor="middle" fontSize="20" fontWeight="650" fill={t.ink} fontFamily={SANS}>
              {score}
            </text>
            <text x="42" y="52" textAnchor="middle" fontSize="7" letterSpacing="1.2" fill={labelColor} fontFamily={MONO}>
              {label}
            </text>
          </svg>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 650 }}>
              {book.name} <span style={{ color: t.muted, fontWeight: 500 }}>· {book.plan}</span>
            </div>
            <div style={{ marginTop: 3, fontSize: 11, color: book.delta >= 0 ? t.ok : t.bad, fontVariantNumeric: "tabular-nums" }}>
              {book.delta >= 0 ? "↑" : "↓"} {book.delta >= 0 ? "+" : ""}
              {book.delta} pts in 4 weeks
            </div>
            <svg width="100%" height="40" viewBox="0 0 150 40" preserveAspectRatio="none" style={{ display: "block", marginTop: 4 }} aria-hidden>
              <path d={`${sparkD} L150 40 L0 40 Z`} fill={t.accent} opacity="0.18" />
              <path d={sparkD} fill="none" stroke={t.accent} strokeWidth="1.6" />
            </svg>
            <div style={{ fontSize: 10.5, color: t.muted }}>
              Weakest factor: <b style={{ color: t.ink, fontWeight: 650 }}>{weakest.name}</b> ({weakest.score})
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 10,
            borderRadius: 12,
            border: `1px solid ${t.line}`,
            background: t.dark ? "rgba(0,0,0,0.18)" : "rgba(0,0,0,0.02)",
            padding: "8px 10px 10px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>FACTORS</span>
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 11, fontWeight: 600, cursor: "pointer" }}
            >
              {editing ? "Done" : "Edit weights"}
            </button>
          </div>
          <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 7 }}>
            {factors.map((f) => {
              const weak = f.name === weakest.name;
              return (
                <div key={f.name} style={{ display: "grid", gridTemplateColumns: editing ? "64px 1fr 22px auto" : "72px 1fr 28px 32px", gap: 6, alignItems: "center" }}>
                  <span style={{ fontSize: 11.5, fontWeight: weak ? 700 : 500 }}>{f.name}</span>
                  <span style={{ height: 6, borderRadius: 3, background: t.raised, position: "relative", overflow: "hidden" }}>
                    <span
                      style={{
                        position: "absolute",
                        inset: 0,
                        backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 4px)`,
                      }}
                    />
                    <span style={{ display: "block", height: "100%", width: `${f.score}%`, background: t.accent, opacity: weak ? 0.72 : 1, boxShadow: weak ? "none" : t.accentGlow, position: "relative" }} />
                  </span>
                  <span style={{ fontFamily: MONO, fontSize: 11, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{f.score}</span>
                  <span style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 3, fontFamily: MONO, fontSize: 10, color: t.muted }}>
                    {editing && (
                      <button type="button" aria-label={`Decrease ${f.name} weight`} onClick={() => bump(f.name, -1)} style={stepBtn(t.line, t.ink2)}>
                        −
                      </button>
                    )}
                    {f.weight}%
                    {editing && (
                      <button type="button" aria-label={`Increase ${f.name} weight`} onClick={() => bump(f.name, 1)} style={stepBtn(t.line, t.ink2)}>
                        +
                      </button>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function stepBtn(border: string, color: string) {
  return {
    width: 14,
    height: 14,
    borderRadius: 4,
    border: `1px solid ${border}`,
    background: "transparent",
    color,
    font: "inherit",
    fontSize: 10,
    lineHeight: 1,
    cursor: "pointer" as const,
    padding: 0,
  };
}
