"use client";

// Insights Feed — single file, no dependencies besides React 18+.
// Copy this file into your app as components/insights-feed.tsx and render <InsightsFeed />.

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

type Kind = "anomaly" | "trend" | "opportunity";
type Insight = { id: string; kind: Kind; title: string; stat: string; why: string; spark: number[] };

const SEED: Insight[] = [
  {
    id: "safari",
    kind: "anomaly",
    title: "Checkout conversion dropped on Safari",
    stat: "−38%",
    why: "It started Tuesday at 14:00, right after release 2.31. Other browsers are flat, so a Safari-only regression is likely.",
    spark: [8, 8.2, 7.6, 6.4, 4.8, 3.6, 3.1],
  },
  {
    id: "upgrades",
    kind: "trend",
    title: "Team plan upgrades are speeding up",
    stat: "+24% WoW",
    why: "Upgrade rate from Pro to Team rose for three straight weeks, led by workspaces over 20 seats.",
    spark: [2, 2.2, 2.1, 2.8, 3.4, 4.1, 4.8],
  },
  {
    id: "de",
    kind: "opportunity",
    title: "German visitors convert 2× but see English pricing",
    stat: "+$18k/mo",
    why: "DE traffic converts at twice the site average. A German price page is the shortest path to the lift.",
    spark: [3, 3.1, 2.8, 3.4, 3.9, 4.4, 5.1],
  },
];

const MORE: Insight[] = [
  {
    id: "mobile",
    kind: "trend",
    title: "Mobile activation is catching desktop",
    stat: "+9% WoW",
    why: "Day-7 activation on mobile closed half the gap to desktop after the shorter signup.",
    spark: [4, 4.1, 4.4, 4.2, 4.8, 5.1, 5.4],
  },
  {
    id: "hooks",
    kind: "anomaly",
    title: "Webhook retries spiked after 02:00",
    stat: "−12%",
    why: "Retries piled up on one endpoint. Successful deliveries fell while the queue depth climbed.",
    spark: [5, 5.2, 4.8, 6.4, 4.2, 3.6, 3.4],
  },
  {
    id: "annual",
    kind: "opportunity",
    title: "Annual plans are under-shown at checkout",
    stat: "+$11k/mo",
    why: "Shoppers who see annual pricing pick it 28% of the time. Most checkouts still default to monthly.",
    spark: [2, 2.4, 2.2, 2.8, 3.1, 3.6, 4],
  },
];

const FILTERS: ("All" | Kind)[] = ["All", "anomaly", "trend", "opportunity"];

export default function InsightsFeed({
  theme = "dark",
  accent = { h: 259, s: 0.61, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [items, setItems] = useState(SEED);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [open, setOpen] = useState<string>("");
  const [extra, setExtra] = useState(0);

  const shown = items.filter((item) => filter === "All" || item.kind === filter);
  const colorFor = (kind: Kind) => (kind === "anomaly" ? t.bad : t.accent);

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
            background: `radial-gradient(120% 50% at 80% -10%, ${t.accent}22, transparent 55%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
            <path d="m12 3 1.4 4.2L18 8.4l-4.6 1.2L12 14l-1.4-4.4L6 8.4l4.6-1.2L12 3z" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Insights</span>
          <button
            type="button"
            disabled={extra >= MORE.length}
            onClick={() => {
              const next = MORE[extra];
              if (!next) return;
              setItems((list) => [...list, next]);
              setExtra((n) => n + 1);
            }}
            style={{
              marginLeft: "auto",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              border: 0,
              borderRadius: 999,
              background: extra >= MORE.length ? t.raised : t.accent,
              color: extra >= MORE.length ? t.muted : t.dark ? "#141414" : "#fff",
              font: "inherit",
              fontSize: 11,
              fontWeight: 650,
              padding: "5px 10px",
              cursor: extra >= MORE.length ? "default" : "pointer",
              boxShadow: extra >= MORE.length ? "none" : t.accentGlow,
            }}
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2z" />
            </svg>
            {extra >= MORE.length ? "That's the week" : "Find more"}
          </button>
        </div>
        <div style={{ marginTop: 4, fontSize: 11.5, color: t.muted }}>{shown.length} findings this week</div>

        <div style={{ display: "flex", gap: 4, marginTop: 10 }}>
          {FILTERS.map((f) => {
            const on = filter === f;
            const label = f === "All" ? "All" : f[0].toUpperCase() + f.slice(1);
            return (
              <button
                key={f}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter(f)}
                style={{
                  border: `1px solid ${on ? t.lineStrong : "transparent"}`,
                  background: on ? t.raised : "transparent",
                  color: on ? t.ink : t.muted,
                  borderRadius: 8,
                  padding: "3px 8px",
                  font: "inherit",
                  fontSize: 10.5,
                  cursor: "pointer",
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
          {shown.map((item) => {
            const color = colorFor(item.kind);
            const min = Math.min(...item.spark);
            const max = Math.max(...item.spark);
            const d = item.spark
              .map((v, i) => {
                const x = (i / (item.spark.length - 1 || 1)) * 64;
                const y = 22 - ((v - min) / (max - min || 1)) * 16;
                return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
              })
              .join(" ");
            return (
              <div key={item.id} style={{ borderRadius: 12, border: `1px solid ${t.line}`, background: t.dark ? "rgba(255,255,255,0.025)" : t.sunken, padding: "8px 10px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.12em", color }}>{item.kind.toUpperCase()}</span>
                  <button
                    type="button"
                    aria-label="Dismiss insight"
                    onClick={() => setItems((list) => list.filter((row) => row.id !== item.id))}
                    style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, cursor: "pointer", fontSize: 12, lineHeight: 1 }}
                  >
                    ×
                  </button>
                </div>
                <div style={{ marginTop: 4, fontSize: 12.5, fontWeight: 560, lineHeight: 1.35 }}>{item.title}</div>
                <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: 6 }}>
                  <span style={{ fontSize: 20, fontWeight: 650, letterSpacing: "-0.03em", color, fontVariantNumeric: "tabular-nums" }}>{item.stat}</span>
                  <svg width="68" height="24" viewBox="0 0 68 24" aria-hidden>
                    <path d={d} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </div>
                <button
                  type="button"
                  aria-expanded={open === item.id}
                  onClick={() => setOpen(open === item.id ? "" : item.id)}
                  style={{ marginTop: 4, border: 0, background: "transparent", color: t.muted, font: "inherit", fontSize: 11, padding: 0, cursor: "pointer" }}
                >
                  Why {open === item.id ? "▴" : "▾"}
                </button>
                {open === item.id && <div style={{ marginTop: 4, fontSize: 11.5, lineHeight: 1.45, color: t.ink2 }}>{item.why}</div>}
              </div>
            );
          })}
          {shown.length === 0 && (
            <div style={{ padding: "22px 8px", textAlign: "center", color: t.muted, fontSize: 12 }}>Nothing in this view.</div>
          )}
        </div>
      </div>
    </div>
  );
}
