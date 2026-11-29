"use client";

// Sales Pipeline — single file, no dependencies besides React 18+.
// Copy this file into your app as components/sales-pipeline.tsx and render <SalesPipeline />.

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

const STAGES = [
  { id: "lead", label: "Lead", p: 0.1 },
  { id: "qualified", label: "Qualified", p: 0.25 },
  { id: "proposal", label: "Proposal", p: 0.5 },
  { id: "negotiation", label: "Negotiation", p: 0.75 },
  { id: "won", label: "Won", p: 1 },
] as const;

type StageId = (typeof STAGES)[number]["id"] | "lost";

type Deal = { id: string; name: string; value: number; stage: StageId };

const INITIAL: Deal[] = [
  { id: "nw", name: "Northwind", value: 24000, stage: "lead" },
  { id: "br", name: "Brightline", value: 40000, stage: "qualified" },
  { id: "ha", name: "Harbor", value: 30000, stage: "qualified" },
  { id: "um", name: "Umbrella", value: 96000, stage: "proposal" },
  { id: "in", name: "Initech", value: 31000, stage: "negotiation" },
  { id: "gl", name: "Globex", value: 44000, stage: "won" },
];

function kDollars(n: number) {
  return `$${Math.round(n / 1000)}k`;
}

export default function SalesPipeline({
  theme = "dark",
  accent = { h: 147, s: 0.77, v: 0.87 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [deals, setDeals] = useState<Deal[]>(INITIAL);
  const [selected, setSelected] = useState("um");

  const live = deals.filter((d) => d.stage !== "lost");
  const open = live.filter((d) => d.stage !== "won");
  const won = live.filter((d) => d.stage === "won").reduce((a, d) => a + d.value, 0);
  const weighted = live.reduce((a, d) => {
    const stage = STAGES.find((s) => s.id === d.stage);
    return a + d.value * (stage?.p ?? 0);
  }, 0);
  const totals = STAGES.map((s) => ({
    ...s,
    value: live.filter((d) => d.stage === s.id).reduce((a, d) => a + d.value, 0),
  }));
  const max = Math.max(...totals.map((s) => s.value), 1);
  const deal = deals.find((d) => d.id === selected && d.stage !== "lost") ?? open[0] ?? live[0];
  const stageIdx = deal ? STAGES.findIndex((s) => s.id === deal.stage) : -1;
  const stage = stageIdx >= 0 ? STAGES[stageIdx] : undefined;
  const next = stageIdx >= 0 && stageIdx < STAGES.length - 1 ? STAGES[stageIdx + 1] : undefined;

  function move(dir: -1 | 1) {
    if (!deal) return;
    const i = STAGES.findIndex((s) => s.id === deal.stage);
    const dest = STAGES[i + dir];
    if (!dest) return;
    setDeals((cur) => cur.map((d) => (d.id === deal.id ? { ...d, stage: dest.id } : d)));
  }

  function lose() {
    if (!deal || deal.stage === "won") return;
    setDeals((cur) => cur.map((d) => (d.id === deal.id ? { ...d, stage: "lost" } : d)));
    const fallback = deals.find((d) => d.id !== deal.id && d.stage !== "lost" && d.stage !== "won");
    if (fallback) setSelected(fallback.id);
  }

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
            background: `radial-gradient(90% 40% at 50% 120%, ${t.accent}20, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Pipeline</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
          {open.length} OPEN DEAL{open.length === 1 ? "" : "S"}
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 6, marginTop: 10 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {kDollars(weighted)}
        </span>
        <span style={{ fontSize: 12, color: t.ink2 }}>weighted</span>
      </div>
      <div style={{ position: "relative", marginTop: 2, fontSize: 12, color: t.muted }}>{kDollars(won)} closed won</div>

      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
        {totals.map((s) => {
          const on = deal?.stage === s.id;
          const width = (s.value / max) * 100;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                const pick = live.filter((d) => d.stage === s.id).sort((a, b) => b.value - a.value)[0];
                if (pick) setSelected(pick.id);
              }}
              style={{
                display: "grid",
                gridTemplateColumns: "92px 1fr 42px",
                gap: 8,
                alignItems: "center",
                border: 0,
                background: "transparent",
                padding: 0,
                cursor: "pointer",
                font: "inherit",
                color: t.ink,
                textAlign: "left",
              }}
            >
              <span style={{ fontSize: 11.5 }}>
                {s.label}{" "}
                <span style={{ color: t.muted, fontFamily: MONO, fontSize: 10 }}>{Math.round(s.p * 100)}%</span>
              </span>
              <span style={{ height: 8, borderRadius: 4, background: t.raised, overflow: "hidden" }}>
                <span
                  style={{
                    display: "block",
                    height: "100%",
                    width: `${width}%`,
                    borderRadius: 4,
                    background: t.accent,
                    opacity: on ? 1 : 0.45,
                    boxShadow: on ? t.accentGlow : "none",
                  }}
                />
              </span>
              <span style={{ fontFamily: MONO, fontSize: 11, textAlign: "right", color: t.ink2 }}>
                {s.value ? kDollars(s.value) : "—"}
              </span>
            </button>
          );
        })}
      </div>

      {deal && stage && (
        <div
          style={{
            position: "relative",
            marginTop: 14,
            padding: 10,
            borderRadius: 12,
            border: `1px solid ${t.line}`,
            background: t.sunken,
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline" }}>
            <span style={{ fontSize: 13, fontWeight: 650 }}>{deal.name}</span>
            <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 12, fontWeight: 650 }}>
              {kDollars(deal.value)}
            </span>
          </div>
          <div style={{ marginTop: 2, fontSize: 11, color: t.muted }}>
            {stage.label} · weighted {kDollars(deal.value * stage.p)}
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
            <button
              type="button"
              aria-label="Move back a stage"
              disabled={stageIdx <= 0}
              onClick={() => move(-1)}
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                border: `1px solid ${t.line}`,
                background: t.raised,
                color: t.ink,
                cursor: stageIdx <= 0 ? "default" : "pointer",
                opacity: stageIdx <= 0 ? 0.35 : 1,
                font: "inherit",
              }}
            >
              ←
            </button>
            {next && (
              <button
                type="button"
                onClick={() => move(1)}
                style={{
                  flex: 1,
                  border: 0,
                  borderRadius: 8,
                  background: t.accent,
                  color: "#101010",
                  font: "inherit",
                  fontSize: 12,
                  fontWeight: 650,
                  cursor: "pointer",
                  boxShadow: t.accentGlow,
                }}
              >
                Move to {next.label} →
              </button>
            )}
            {deal.stage !== "won" && (
              <button
                type="button"
                onClick={lose}
                style={{
                  border: `1px solid ${t.line}`,
                  borderRadius: 8,
                  background: "transparent",
                  color: t.ink2,
                  font: "inherit",
                  fontSize: 12,
                  padding: "0 10px",
                  cursor: "pointer",
                }}
              >
                Lost
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
