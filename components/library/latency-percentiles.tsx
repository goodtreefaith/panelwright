"use client";

// Latency Percentiles — single file, no dependencies besides React 18+.
// Copy this file into your app as components/latency-percentiles.tsx and render <LatencyPercentiles />.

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

const COUNTS = [5, 14, 34, 58, 84, 95, 94, 72, 50, 34, 18, 12, 7, 5, 3, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1];
const BIN = 40;
const AXIS = 1200;
const TARGET = 95;

function percentile(p: number): number {
  const n = COUNTS.reduce((a, b) => a + b, 0) || 1;
  const goal = n * p;
  let acc = 0;
  for (let i = 0; i < COUNTS.length; i++) {
    const c = COUNTS[i] ?? 0;
    if (acc + c >= goal && c > 0) return (i + (goal - acc) / c) * BIN;
    acc += c;
  }
  return AXIS;
}

function within(ms: number): number {
  const n = COUNTS.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  for (let i = 0; i < COUNTS.length; i++) {
    const c = COUNTS[i] ?? 0;
    const lo = i * BIN;
    const hi = lo + BIN;
    if (hi <= ms) acc += c;
    else if (lo < ms) acc += c * ((ms - lo) / BIN);
    else break;
  }
  return (acc / n) * 100;
}

export default function LatencyPercentiles({
  theme = "dark",
  accent = { h: 39, s: 0.79, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [which, setWhich] = useState<"p50" | "p95" | "p99">("p95");
  const [slo, setSlo] = useState(700);
  const total = COUNTS.reduce((a, b) => a + b, 0);
  const marks = useMemo(
    () => ({ p50: percentile(0.5), p95: percentile(0.95), p99: percentile(0.99) }),
    [],
  );
  const value = marks[which];
  const share = within(slo);
  const max = Math.max(...COUNTS, 1);
  const chartH = 92;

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
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
            <circle cx="12" cy="13" r="7" />
            <path d="M12 13V9M12 6V4M10 2h4" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Response time</span>
          <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
            {(["p50", "p95", "p99"] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={which === k}
                onClick={() => setWhich(k)}
                style={{
                  border: 0,
                  borderRadius: 5,
                  padding: "3px 7px",
                  font: "inherit",
                  fontSize: 9.5,
                  cursor: "pointer",
                  background: which === k ? t.raised : "transparent",
                  color: which === k ? t.ink : t.muted,
                  boxShadow: which === k ? `0 1px 0 ${t.lineStrong}` : "none",
                }}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 12 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{Math.round(value)}</span>
          <span style={{ fontSize: 11, color: t.ink2 }}>
            ms {which} · {total} requests
          </span>
        </div>

        <div style={{ position: "relative", height: chartH, marginTop: 16 }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: chartH }}>
            {COUNTS.map((c, i) => {
              const tall = c === max;
              return (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: Math.max(2, (c / max) * chartH),
                    borderRadius: 2,
                    background: t.accent,
                    opacity: tall ? 1 : c === 0 ? 0.2 : 0.42 + (c / max) * 0.35,
                    boxShadow: tall ? t.accentGlow : "none",
                  }}
                />
              );
            })}
          </div>
          <Marker t={t} left={(value / AXIS) * 100} label={`${which} ${Math.round(value)}`} accent />
          <Marker t={t} left={(slo / AXIS) * 100} label="SLO" accent={false} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontFamily: MONO, fontSize: 9, color: t.muted }}>
          {[0, 300, 600, 900, 1200].map((n) => (
            <span key={n}>{n === 1200 ? "1200 ms" : n}</span>
          ))}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontFamily: MONO, fontSize: 10, color: t.ink2 }}>
          <span>SLO {slo} ms</span>
          <span style={{ color: share >= TARGET ? t.ok : t.warn }}>
            {share.toFixed(1)}% within / {TARGET}%
          </span>
        </div>
        <div style={{ position: "relative", height: 22, marginTop: 6 }}>
          <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 9, height: 8, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 6px)`, opacity: 0.7 }} />
          <div style={{ position: "absolute", left: 0, top: 10, height: 5, width: `${(slo / AXIS) * 100}%`, borderRadius: 3, background: t.accent, boxShadow: t.accentGlow }} />
          <div
            style={{
              position: "absolute",
              top: 4,
              left: `calc(${(slo / AXIS) * 100}% - 7px)`,
              width: 14,
              height: 14,
              borderRadius: 99,
              background: t.dark ? "#f5f5f4" : "#fff",
              border: `2px solid ${t.accent}`,
              boxShadow: t.accentGlow,
              pointerEvents: "none",
            }}
          />
          <input
            type="range"
            min={80}
            max={AXIS}
            value={slo}
            aria-label="SLO threshold"
            onChange={(e) => setSlo(Number(e.target.value))}
            style={{ position: "absolute", inset: 0, width: "100%", opacity: 0, cursor: "pointer", margin: 0 }}
          />
        </div>
      </div>
    </div>
  );
}

function Marker({
  t,
  left,
  label,
  accent,
}: {
  t: ReturnType<typeof kit>;
  left: number;
  label: string;
  accent: boolean;
}) {
  const clamped = Math.max(8, Math.min(92, left));
  return (
    <div style={{ position: "absolute", left: `${clamped}%`, top: -14, bottom: 0, transform: "translateX(-50%)", pointerEvents: "none" }}>
      <div style={{ fontFamily: MONO, fontSize: 8.5, color: accent ? t.accent : t.ink, whiteSpace: "nowrap", textAlign: "center" }}>{label}</div>
      <div style={{ width: 1.5, height: "calc(100% - 12px)", margin: "2px auto 0", background: accent ? t.accent : t.ink, boxShadow: accent ? t.accentGlow : "none" }} />
    </div>
  );
}
