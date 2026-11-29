"use client";

// Feature Adoption — single file, no dependencies besides React 18+.
// Copy this file into your app as components/feature-adoption.tsx and render <FeatureAdoption />.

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

type Seg = "all" | "ent" | "smb" | "free";
type Sort = "adoption" | "trend" | "name";

const FEATURES: { name: string; all: number; ent: number; smb: number; free: number; trend: number }[] = [
  { name: "Dashboards", all: 78, ent: 91, smb: 64, free: 41, trend: 5.8 },
  { name: "Alerts", all: 52, ent: 70, smb: 48, free: 22, trend: 12.3 },
  { name: "Exports", all: 44, ent: 66, smb: 38, free: 18, trend: 15.5 },
  { name: "AI summaries", all: 36, ent: 58, smb: 31, free: 12, trend: 4.3 },
  { name: "Integrations", all: 29, ent: 47, smb: 24, free: 8, trend: 5.5 },
  { name: "Custom roles", all: 14, ent: 33, smb: 9, free: 2, trend: 9.7 },
];

const TARGET = 40;
const SEGS: { id: Seg; label: string }[] = [
  { id: "all", label: "All" },
  { id: "ent", label: "Enterprise" },
  { id: "smb", label: "SMB" },
  { id: "free", label: "Free" },
];

export default function FeatureAdoption({
  theme = "dark",
  accent = { h: 222, s: 0.69, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [seg, setSeg] = useState<Seg>("all");
  const [sort, setSort] = useState<Sort>("adoption");

  const rows = FEATURES.map((f) => ({ name: f.name, value: f[seg], trend: f.trend }))
    .sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "trend") return b.trend - a.trend;
      return b.value - a.value;
    });
  const hit = rows.filter((r) => r.value >= TARGET).length;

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
            background: `radial-gradient(120% 70% at 50% -20%, ${t.accent}14, transparent 55%), radial-gradient(80% 36% at 50% 120%, ${t.accent}16, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
            <path d="M6 20V4h9l-2 3.2L15 10.5H6" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Feature adoption</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
            TARGET {TARGET}%
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 10 }}>
          <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
            {hit} of {rows.length}
          </span>
          <span style={{ fontSize: 12, color: t.ink2 }}>features at target</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
          <div style={{ display: "flex", gap: 2 }}>
            {SEGS.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={seg === s.id}
                onClick={() => setSeg(s.id)}
                style={{
                  border: `1px solid ${seg === s.id ? t.lineStrong : "transparent"}`,
                  background: seg === s.id ? t.raised : "transparent",
                  color: seg === s.id ? t.ink : t.muted,
                  borderRadius: 8,
                  padding: "3px 7px",
                  font: "inherit",
                  fontSize: 10,
                  cursor: "pointer",
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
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
            {(["adoption", "trend", "name"] as const).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={sort === key}
                onClick={() => setSort(key)}
                style={{
                  border: 0,
                  borderRadius: 5,
                  padding: "3px 6px",
                  font: "inherit",
                  fontSize: 9.5,
                  cursor: "pointer",
                  background: sort === key ? t.raised : "transparent",
                  color: sort === key ? t.ink : t.muted,
                  boxShadow: sort === key ? `0 1px 0 ${t.lineStrong}` : "none",
                  textTransform: "capitalize",
                }}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
          {rows.map((row) => {
            const met = row.value >= TARGET;
            return (
              <div key={row.name} style={{ display: "grid", gridTemplateColumns: "92px 1fr 36px 36px", gap: 6, alignItems: "center" }}>
                <span style={{ fontSize: 11.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{row.name}</span>
                <span style={{ position: "relative", height: 14 }}>
                  <span
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      top: 4,
                      height: 6,
                      borderRadius: 3,
                      background: t.sunken,
                      backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 4px)`,
                    }}
                  />
                  <span
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 4,
                      height: 6,
                      width: `${row.value}%`,
                      borderRadius: 3,
                      background: t.accent,
                      opacity: met ? 1 : 0.55,
                      boxShadow: met ? t.accentGlow : "none",
                    }}
                  />
                  <span style={{ position: "absolute", left: `${TARGET}%`, top: 1, width: 1.5, height: 12, borderRadius: 1, background: t.ink, transform: "translateX(-1px)" }} />
                </span>
                <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 650, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{row.value}%</span>
                <span style={{ fontFamily: MONO, fontSize: 10, color: t.ok, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                  ↑ {row.trend.toFixed(1)}
                </span>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 6, fontSize: 10, color: t.muted }}>
          <span style={{ width: 2, height: 10, borderRadius: 1, background: t.ink }} />
          Target {TARGET}% · trend is points gained in 4 weeks
        </div>
      </div>
    </div>
  );
}
