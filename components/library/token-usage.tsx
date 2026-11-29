"use client";

// Token Usage — single file, no dependencies besides React 18+.
// Copy this file into your app as components/token-usage.tsx and render <TokenUsage />.

import { useMemo, useState } from "react";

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

// Thirty days of tokens in millions, oldest first, per model tier.
const SMALL = [
  9.8, 10.4, 8.9, 11.6, 12.2, 10.1, 7.4, 8.1, 11.9, 12.7, 13.4, 11.2, 9.6, 8.8,
  10.9, 11.7, 9.4, 12.8, 13.9, 12.1, 10.6, 9.1, 7.9, 12.3, 13.1, 11.4, 12.9,
  14.2, 13.3, 12.6,
];
const MEDIUM = [
  3.9, 4.4, 4.1, 5.2, 5.6, 4.3, 2.9, 3.4, 5.1, 5.7, 5.9, 4.8, 4.0, 3.5, 4.6,
  5.0, 3.8, 5.4, 6.2, 5.3, 4.5, 3.7, 3.1, 5.5, 5.8, 4.9, 5.7, 6.4, 5.9, 5.5,
];
const LARGE = [
  1.1, 1.3, 1.0, 1.6, 1.8, 1.2, 0.7, 0.9, 1.5, 1.9, 2.1, 1.4, 1.1, 0.9, 1.3,
  1.6, 1.0, 1.8, 2.2, 1.7, 1.3, 1.0, 0.8, 1.7, 2.0, 1.5, 1.9, 2.3, 2.1, 1.8,
];

const PRICE = { small: 0.8, medium: 3, large: 15 };
const BUDGET = 1500;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const END = Date.UTC(2026, 10, 27);

function dayLabel(back: number) {
  const d = new Date(END - back * 86400000);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

export default function TokenUsage({
  theme = "dark",
  accent = { h: 259, s: 0.62, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [range, setRange] = useState<7 | 14 | 30>(14);
  const [hover, setHover] = useState<number | null>(null);

  const stats = useMemo(() => {
    const from = 30 - range;
    const s = SMALL.slice(from);
    const m = MEDIUM.slice(from);
    const l = LARGE.slice(from);
    const totals = s.map((v, i) => v + m[i] + l[i]);
    const tokens = totals.reduce((a, b) => a + b, 0);
    const cost =
      s.reduce((a, b) => a + b, 0) * PRICE.small +
      m.reduce((a, b) => a + b, 0) * PRICE.medium +
      l.reduce((a, b) => a + b, 0) * PRICE.large;
    const peak = totals.indexOf(Math.max(...totals));
    return { s, m, l, totals, tokens, cost, peak, max: Math.max(...totals) || 1 };
  }, [range]);

  const perDay = stats.cost / (range || 1);
  const projected = perDay * 30;
  const pct = Math.round((projected / BUDGET) * 100);
  const shown = hover ?? stats.peak;
  const chartH = 88;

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
      }}
    >
      {t.dark && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 3 3 7.5 12 12l9-4.5L12 3Z" />
          <path d="m3 12 9 4.5 9-4.5" />
          <path d="m3 16.5 9 4.5 9-4.5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Token usage</span>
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
          {([7, 14, 30] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              aria-pressed={range === r}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: range === r ? t.raised : "transparent",
                color: range === r ? t.ink : t.muted,
                boxShadow: range === r ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {r}D
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 14 }}>
        <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted, textTransform: "uppercase" }}>
          Last {range} days
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 4 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
            {Math.round(stats.tokens)}
          </span>
          <span style={{ fontSize: 10.5, color: t.ink2 }}>M tokens</span>
          <span style={{ fontFamily: MONO, fontSize: 10.5, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
            · ${Math.round(stats.cost).toLocaleString()}
          </span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
            {dayLabel(range - 1 - shown)} · {stats.totals[shown].toFixed(1)}M
          </span>
        </div>

        {/* stacked bars */}
        <div
          style={{ display: "flex", alignItems: "flex-end", gap: range === 30 ? 2 : range === 14 ? 4 : 7, height: chartH, marginTop: 12 }}
          onMouseLeave={() => setHover(null)}
        >
          {stats.totals.map((tot, i) => {
            const h = (tot / stats.max) * chartH;
            const isPeak = i === shown;
            const segs: [number, number][] = [
              [stats.s[i], 1],
              [stats.m[i], 0.42],
              [stats.l[i], 0.2],
            ];
            return (
              <div
                key={i}
                onMouseEnter={() => setHover(i)}
                style={{
                  flex: 1,
                  height: h,
                  display: "flex",
                  flexDirection: "column-reverse",
                  gap: 1,
                  borderRadius: 2.5,
                  overflow: "hidden",
                  boxShadow: isPeak ? t.accentGlow : "none",
                  outline: isPeak ? `1px solid ${t.accent}` : "none",
                  outlineOffset: 1,
                  cursor: "default",
                }}
              >
                {segs.map(([v, o], k) => (
                  <div
                    key={k}
                    style={{
                      height: `${(v / (tot || 1)) * 100}%`,
                      background: t.accent,
                      opacity: k === 0 ? (isPeak ? 1 : 0.85) : o,
                    }}
                  />
                ))}
              </div>
            );
          })}
        </div>

        {/* tick axis */}
        <div
          aria-hidden
          style={{
            height: 5,
            marginTop: 8,
            backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 5px)`,
            opacity: 0.8,
          }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5, fontFamily: MONO, fontSize: 9, color: t.muted }}>
          <span>{dayLabel(range - 1)}</span>
          <span>{dayLabel(Math.floor((range - 1) / 2))}</span>
          <span>Today</span>
        </div>

        {/* legend chips */}
        <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
          {[
            { k: "Small", p: PRICE.small, o: 1 },
            { k: "Medium", p: PRICE.medium, o: 0.42 },
            { k: "Large", p: PRICE.large, o: 0.2 },
          ].map((c) => (
            <div
              key={c.k}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                padding: "4px 8px",
                borderRadius: 7,
                background: t.raised,
                border: `1px solid ${t.line}`,
                fontSize: 9.5,
              }}
            >
              <span style={{ width: 6, height: 6, borderRadius: 2, background: t.accent, opacity: c.o }} />
              <b style={{ fontWeight: 600 }}>{c.k}</b>
              <span style={{ fontFamily: MONO, color: t.muted, fontSize: 9 }}>${c.p}/M</span>
            </div>
          ))}
        </div>

        {/* projection */}
        <div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px solid ${t.line}` }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
            <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted, textTransform: "uppercase" }}>
              Projected this month
            </span>
            <span style={{ fontFamily: MONO, fontSize: 10, fontVariantNumeric: "tabular-nums", color: t.muted }}>
              <b style={{ color: t.ink, fontWeight: 600 }}>${Math.round(projected).toLocaleString()}</b> / ${BUDGET.toLocaleString()}
            </span>
          </div>
          <div style={{ position: "relative", height: 6, marginTop: 8, borderRadius: 3, background: t.raised, overflow: "visible" }}>
            <div
              style={{
                width: `${Math.min(100, (projected / BUDGET) * 100)}%`,
                height: "100%",
                borderRadius: 3,
                background: t.accent,
                boxShadow: t.accentGlow,
              }}
            />
            <div style={{ position: "absolute", right: 0, top: -3, width: 2, height: 12, borderRadius: 1, background: t.ink }} />
          </div>
          <div style={{ marginTop: 8, fontSize: 9.5, color: pct > 100 ? t.warn : t.ink2 }}>
            {pct}% of budget at the current pace.
          </div>
        </div>
      </div>
    </div>
  );
}
