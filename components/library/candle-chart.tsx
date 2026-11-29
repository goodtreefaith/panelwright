"use client";

// Candle Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/candle-chart.tsx and render <CandleChart />.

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

type Candle = { o: number; h: number; l: number; c: number; v: number };
type Frame = "1H" | "4H" | "1D" | "1W";

function mulberry32(seed: number) {
  let s = seed;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

function makeCandles(seed: number, n: number, start: number, vol: number, last: number): Candle[] {
  const rand = mulberry32(seed);
  const out: Candle[] = [];
  let prev = start;
  for (let i = 0; i < n; i++) {
    const target = start + ((last - start) * (i + 1)) / n;
    const open = prev;
    const close = round2(target + (rand() - 0.5) * vol);
    const wick = vol * (0.35 + rand() * 0.8);
    const high = round2(Math.max(open, close) + wick * rand());
    const low = round2(Math.min(open, close) - wick * rand());
    out.push({ o: round2(open), h: high, l: low, c: close, v: Math.round(16 + rand() * 100) });
    prev = close;
  }
  const tail = out[n - 1];
  const prevC = out[n - 2];
  if (tail && prevC) {
    prevC.c = round2(last / 1.001);
    tail.o = round2(prevC.c + vol * 0.15);
    tail.c = last;
    tail.h = round2(Math.max(tail.o, tail.c, tail.h));
    tail.l = round2(Math.min(tail.o, tail.c, tail.l));
  }
  const dip = out[Math.floor(n * 0.45)];
  if (dip) dip.l = round2(Math.min(dip.l, last - vol * 2.4));
  return out;
}

const FRAMES: { id: Frame; n: number; seed: number; vol: number }[] = [
  { id: "1H", n: 36, seed: 3, vol: 0.42 },
  { id: "4H", n: 32, seed: 11, vol: 0.85 },
  { id: "1D", n: 28, seed: 19, vol: 1.6 },
  { id: "1W", n: 20, seed: 27, vol: 2.8 },
];

export default function CandleChart({
  theme = "dark",
  accent = { h: 18, s: 0.71, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [frame, setFrame] = useState<Frame>("4H");
  const [hover, setHover] = useState<number | null>(null);

  const candles = useMemo(() => {
    const spec = FRAMES.find((f) => f.id === frame) ?? FRAMES[1];
    const base = makeCandles(spec?.seed ?? 11, spec?.n ?? 32, 139.4, spec?.vol ?? 0.85, 142.14);
    if (frame === "4H") {
      const last = base[base.length - 1];
      const prev = base[base.length - 2];
      if (last && prev) {
        prev.c = 142;
        last.o = 142.58;
        last.h = 142.94;
        last.l = 141;
        last.c = 142.14;
      }
      const mid = base[14];
      if (mid) mid.l = Math.min(mid.l, 137.15);
    }
    return base;
  }, [frame]);

  const idx = hover ?? candles.length - 1;
  const c = candles[idx] ?? candles[candles.length - 1];
  const prevClose = candles[Math.max(0, idx - 1)]?.c ?? c?.c ?? 1;
  const change = (((c?.c ?? 0) - prevClose) / (prevClose || 1)) * 100;
  const up = (c?.c ?? 0) >= (c?.o ?? 0);

  const lows = candles.map((k) => k.l);
  const highs = candles.map((k) => k.h);
  const min = Math.min(...lows);
  const max = Math.max(...highs);
  const pad = (max - min) * 0.08 || 1;
  const yMin = min - pad;
  const yMax = max + pad;
  const plotW = 300;
  const priceH = 108;
  const volH = 32;
  const yOf = (v: number) => ((yMax - v) / (yMax - yMin || 1)) * priceH;
  const slot = plotW / (candles.length || 1);
  const maxVol = Math.max(...candles.map((k) => k.v), 1);

  const ticks = [yMax - pad * 0.2, (yMax + yMin) / 2, yMin + pad * 0.3];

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 70% at 80% 80%, ${t.accent}12, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <span
          style={{
            width: 18,
            height: 18,
            borderRadius: 6,
            background: t.accentSoft,
            color: t.accent,
            display: "grid",
            placeItems: "center",
            fontSize: 10,
            fontWeight: 700,
          }}
        >
          N
        </span>
        <div>
          <div style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em", lineHeight: 1.1 }}>Nova Labs</div>
          <div style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.08em", color: t.muted }}>NOVA · {frame}</div>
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
          {FRAMES.map((f) => (
            <button
              key={f.id}
              onClick={() => {
                setFrame(f.id);
                setHover(null);
              }}
              aria-pressed={frame === f.id}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 6px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: frame === f.id ? t.raised : "transparent",
                color: frame === f.id ? t.ink : t.muted,
                boxShadow: frame === f.id ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {f.id}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          ${Math.floor(c?.c ?? 0)}
          <span style={{ fontSize: 15 }}>.{((c?.c ?? 0) % 1).toFixed(2).slice(2)}</span>
        </span>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 3,
            background: change >= 0 ? "#3ddc9722" : "#f2705f22",
            color: change >= 0 ? t.ok : t.bad,
            borderRadius: 20,
            padding: "2px 7px",
            fontFamily: MONO,
            fontSize: 10,
          }}
        >
          {change >= 0 ? "↗" : "↘"} {change >= 0 ? "+" : ""}
          {change.toFixed(2)}%
        </span>
      </div>
      <div style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, marginTop: 3, display: "flex", gap: 8 }}>
        <span>O {c?.o.toFixed(2)}</span>
        <span>H {c?.h.toFixed(2)}</span>
        <span>L {c?.l.toFixed(2)}</span>
        <span style={{ color: up ? t.ok : t.accent }}>C {c?.c.toFixed(2)}</span>
      </div>

      <svg
        width={plotW + 28}
        height={priceH + volH + 8}
        style={{ display: "block", marginTop: 8 }}
        onMouseLeave={() => setHover(null)}
        role="img"
        aria-label="Nova Labs candlestick chart"
      >
        {[0.2, 0.5, 0.8].map((g) => (
          <line key={g} x1={0} x2={plotW} y1={priceH * g} y2={priceH * g} stroke={t.line} strokeDasharray="2 3" />
        ))}
        <line x1={0} x2={plotW} y1={yOf(candles[candles.length - 1]?.c ?? 0)} y2={yOf(candles[candles.length - 1]?.c ?? 0)} stroke={t.accent} strokeDasharray="2 3" opacity={0.7} />
        {candles.map((k, i) => {
          const x = i * slot + slot / 2;
          const rising = k.c >= k.o;
          const color = rising ? t.ok : t.accent;
          const latest = i === candles.length - 1;
          const bodyTop = yOf(Math.max(k.o, k.c));
          const bodyH = Math.max(1.5, Math.abs(yOf(k.o) - yOf(k.c)));
          return (
            <g key={i} onMouseEnter={() => setHover(i)}>
              <line x1={x} x2={x} y1={yOf(k.h)} y2={yOf(k.l)} stroke={color} strokeWidth={latest ? 1.4 : 1} />
              <rect
                x={x - Math.max(1.6, slot * 0.28)}
                y={bodyTop}
                width={Math.max(3.2, slot * 0.56)}
                height={bodyH}
                rx={0.6}
                fill={color}
                opacity={latest || i === idx ? 1 : 0.78}
                style={{ filter: latest ? `drop-shadow(0 0 5px ${color})` : "none" }}
              />
            </g>
          );
        })}
        {hover !== null && (
          <line x1={hover * slot + slot / 2} x2={hover * slot + slot / 2} y1={0} y2={priceH + volH} stroke={t.ink2} strokeDasharray="2 2" opacity={0.6} />
        )}
        {ticks.map((v, i) => (
          <text key={i} x={plotW + 4} y={yOf(v) + 3} fontSize="8" fontFamily={MONO} fill={t.muted}>
            {v.toFixed(0)}
          </text>
        ))}
        <text x={plotW - 2} y={yOf(candles[candles.length - 1]?.c ?? 0) - 4} textAnchor="end" fontSize="8" fontFamily={MONO} fill={t.accent}>
          Latest
        </text>
        {candles.map((k, i) => (
          <rect
            key={`v${i}`}
            x={i * slot + slot * 0.22}
            y={priceH + 8 + volH - (k.v / maxVol) * volH}
            width={Math.max(1.5, slot * 0.5)}
            height={(k.v / maxVol) * volH}
            fill={t.ink2}
            opacity={0.35}
          />
        ))}
      </svg>
    </div>
  );
}
