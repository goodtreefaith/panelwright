"use client";

// Candle Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/candle-chart.tsx and render <CandleChart />.

import { useState } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f2f5f6", ink: "#0d1417", ink2: "#39474d",
    muted: "#5f6d73", line: "#dbe2e5", accent: "#0a6c86", ok: "#1b7f4c",
    warn: "#9a6200", bad: "#b8322a",
  },
  dark: {
    bg: "#111517", panel: "#182023", ink: "#ecf1f3", ink2: "#b6c3c8",
    muted: "#869399", line: "#263136", accent: "#56c3dc", ok: "#4fcf95",
    warn: "#e3ae4c", bad: "#f07a6c",
  },
};

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

type Candle = { day: string; o: number; h: number; l: number; c: number; vol: number };

const CANDLES: Candle[] = [
  { day: "Nov 03", o: 182.4, h: 185.9, l: 181.2, c: 184.8, vol: 41 },
  { day: "Nov 04", o: 184.8, h: 187.1, l: 183.6, c: 186.3, vol: 38 },
  { day: "Nov 05", o: 186.3, h: 187.0, l: 182.9, c: 183.5, vol: 52 },
  { day: "Nov 06", o: 183.5, h: 184.4, l: 180.1, c: 181.0, vol: 61 },
  { day: "Nov 07", o: 181.0, h: 184.8, l: 180.6, c: 184.2, vol: 47 },
  { day: "Nov 10", o: 184.2, h: 188.6, l: 183.9, c: 188.1, vol: 55 },
  { day: "Nov 11", o: 188.1, h: 190.2, l: 186.8, c: 187.4, vol: 43 },
  { day: "Nov 12", o: 187.4, h: 191.5, l: 187.0, c: 190.9, vol: 49 },
  { day: "Nov 13", o: 190.9, h: 193.2, l: 189.7, c: 192.6, vol: 58 },
  { day: "Nov 14", o: 192.6, h: 193.0, l: 189.1, c: 190.0, vol: 44 },
  { day: "Nov 17", o: 190.0, h: 192.4, l: 188.2, c: 191.8, vol: 37 },
  { day: "Nov 18", o: 191.8, h: 195.6, l: 191.2, c: 195.1, vol: 63 },
  { day: "Nov 19", o: 195.1, h: 197.3, l: 193.4, c: 194.0, vol: 50 },
  { day: "Nov 20", o: 194.0, h: 194.8, l: 190.5, c: 191.3, vol: 56 },
];

export default function CandleChart({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);

  const w = 276;
  const h = 150;
  const volH = 22;
  const padL = 0;
  const axisW = 34;
  const plotW = w - axisW - padL;
  const hi = Math.max(...CANDLES.map((c) => c.h)) + 1;
  const lo = Math.min(...CANDLES.map((c) => c.l)) - 1;
  const span = hi - lo || 1;
  const y = (v: number) => 4 + ((hi - v) / span) * (h - volH - 12);
  const slot = plotW / CANDLES.length;
  const maxVol = Math.max(...CANDLES.map((c) => c.vol)) || 1;
  const ticks = [0, 1, 2, 3].map((i) => lo + (span * (3 - i)) / 3);

  const k = CANDLES[hover === null ? CANDLES.length - 1 : hover];
  const chg = k.c - k.o;
  const up = chg >= 0;

  return (
    <div
      style={{
        width: 330,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>ACME / USD</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, color: t.muted, fontFamily: MONO }}>1D candles</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, auto)", justifyContent: "space-between", marginTop: 10, fontFamily: MONO, fontSize: 10.5, fontVariantNumeric: "tabular-nums" }}>
        <span style={{ color: t.muted }}>{k.day}</span>
        {[
          ["O", k.o],
          ["H", k.h],
          ["L", k.l],
          ["C", k.c],
        ].map(([lab, val]) => (
          <span key={String(lab)} style={{ color: t.ink2 }}>
            <span style={{ color: t.muted }}>{lab} </span>
            <span style={{ color: lab === "C" ? (up ? t.ok : t.bad) : t.ink2 }}>{Number(val).toFixed(1)}</span>
          </span>
        ))}
      </div>

      <svg width={w} height={h} style={{ display: "block", marginTop: 8 }} onMouseLeave={() => setHover(null)}>
        {ticks.map((v, i) => (
          <g key={i}>
            <line x1="0" x2={plotW} y1={y(v)} y2={y(v)} stroke={t.line} strokeDasharray="2 3" />
            <text x={plotW + 6} y={y(v) + 3} fontSize="9" fill={t.muted} fontFamily={MONO}>
              {v.toFixed(0)}
            </text>
          </g>
        ))}
        {CANDLES.map((c, i) => {
          const isUp = c.c >= c.o;
          const color = isUp ? t.ok : t.bad;
          const cx = i * slot + slot / 2;
          const bodyTop = y(Math.max(c.o, c.c));
          const bodyH = Math.max(1.5, Math.abs(y(c.o) - y(c.c)));
          const active = hover === i;
          return (
            <g key={c.day} onMouseEnter={() => setHover(i)} opacity={hover === null || active ? 1 : 0.55}>
              <rect x={i * slot} y="0" width={slot} height={h} fill={active ? t.panel : "transparent"} opacity={active ? 0.7 : 0} />
              <line x1={cx} x2={cx} y1={y(c.h)} y2={y(c.l)} stroke={color} strokeWidth="1.2" />
              <rect x={cx - slot * 0.31} y={bodyTop} width={slot * 0.62} height={bodyH} rx="1.2" fill={color} />
              <rect x={cx - slot * 0.31} y={h - (c.vol / maxVol) * volH} width={slot * 0.62} height={(c.vol / maxVol) * volH} fill={color} opacity="0.28" />
            </g>
          );
        })}
      </svg>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, width: plotW, fontFamily: MONO, fontSize: 9, color: t.muted }}>
        <span>{CANDLES[0].day}</span>
        <span>{CANDLES[Math.floor(CANDLES.length / 2)].day}</span>
        <span>{CANDLES[CANDLES.length - 1].day}</span>
      </div>

      <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${t.line}`, display: "flex", fontSize: 10.5, color: t.muted }}>
        <span>Vol <span style={{ fontFamily: MONO, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>{k.vol}.0M</span></span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, color: up ? t.ok : t.bad, fontVariantNumeric: "tabular-nums" }}>
          {up ? "+" : "−"}{Math.abs(chg).toFixed(2)} ({up ? "+" : "−"}{Math.abs((chg / (k.o || 1)) * 100).toFixed(2)}%)
        </span>
      </div>
    </div>
  );
}
