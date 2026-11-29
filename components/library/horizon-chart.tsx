"use client";

// Horizon Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/horizon-chart.tsx and render <HorizonChart />.

import { useState } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f7f6f3", ink: "#141312", ink2: "#4a4741",
    muted: "#8a857c", line: "#e4e0d8", accent: "#4b5bd6", ok: "#1f8a5b",
    warn: "#b8791a", bad: "#c0453a",
  },
  dark: {
    bg: "#171716", panel: "#201f1e", ink: "#f4f2ed", ink2: "#c4c0b8",
    muted: "#8a857c", line: "#2e2c29", accent: "#8b95ff", ok: "#4ecf9a",
    warn: "#e0ac54", bad: "#f07d70",
  },
};

type Row = { label: string; data: number[] };

const N = 36;
const BANDS = 3;
const BAND_SIZE = 12; // °C anomaly per band → ±36 range

// Deterministic monthly temperature anomaly series (°C × 10-ish scale).
const make = (phase: number, amp: number, drift: number): number[] =>
  Array.from({ length: N }, (_, i) =>
    Math.round(Math.sin(i / 3.1 + phase) * amp + Math.cos(i / 1.7 + phase * 2) * (amp / 3) + (i - N / 2) * drift),
  );

const ROWS: Row[] = [
  { label: "Manila", data: make(0.4, 15, 0.35) },
  { label: "Seoul", data: make(1.9, 24, 0.12) },
  { label: "Nairobi", data: make(3.1, 11, -0.2) },
  { label: "Oslo", data: make(5.0, 28, 0.25) },
];

export default function HorizonChart({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);

  const W = 310;
  const left = 54;
  const rowH = 28;
  const gap = 6;
  const iw = W - left;
  const H = ROWS.length * (rowH + gap) + 14;
  const x = (i: number) => left + (i / (N - 1)) * iw;
  const POS = "#4b5bd6";
  const NEG = "#c0453a";

  const bandPath = (data: number[], band: number, sign: 1 | -1, base: number): string => {
    const pts = data.map((v, i) => {
      const m = sign * v;
      const f = Math.min(Math.max(m - band * BAND_SIZE, 0), BAND_SIZE) / BAND_SIZE;
      return `${x(i).toFixed(1)},${(base - f * rowH).toFixed(1)}`;
    });
    return `M ${x(0)},${base} L ${pts.join(" L ")} L ${x(N - 1)},${base} Z`;
  };

  const active = hover !== null ? ROWS[hover] : null;
  const peak = active ? Math.max(...active.data) : 0;
  const trough = active ? Math.min(...active.data) : 0;

  return (
    <div
      style={{
        width: 344,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Temperature anomaly</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: "ui-monospace, monospace" }}>
          36 months
        </span>
      </div>

      <svg width={W} height={H} style={{ display: "block", marginTop: 10 }}>
        {ROWS.map((r, ri) => {
          const base = 4 + ri * (rowH + gap) + rowH;
          const dim = hover !== null && hover !== ri;
          return (
            <g
              key={r.label}
              onMouseEnter={() => setHover(ri)}
              onMouseLeave={() => setHover(null)}
              opacity={dim ? 0.35 : 1}
              style={{ transition: "opacity 0.15s ease", cursor: "default" }}
            >
              <rect x={left} y={base - rowH} width={iw} height={rowH} fill={t.panel} rx="3" />
              {Array.from({ length: BANDS }, (_, b) => (
                <path key={`p${b}`} d={bandPath(r.data, b, 1, base)} fill={POS} opacity={0.28 + b * 0.26} />
              ))}
              {Array.from({ length: BANDS }, (_, b) => (
                <path key={`n${b}`} d={bandPath(r.data, b, -1, base)} fill={NEG} opacity={0.28 + b * 0.26} />
              ))}
              <text x={left - 8} y={base - rowH / 2 + 3} textAnchor="end" fontSize="10" fill={t.ink2} fontFamily="ui-monospace, monospace">
                {r.label}
              </text>
            </g>
          );
        })}
        {["Jan '24", "Jan '25", "Jan '26"].map((m, i) => (
          <text key={m} x={x(i * 12)} y={H - 1} textAnchor={i === 0 ? "start" : "middle"} fontSize="8.5" fill={t.muted} fontFamily="ui-monospace, monospace">
            {m}
          </text>
        ))}
      </svg>

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10, fontSize: 10.5, color: t.ink2 }}>
        <span style={{ display: "flex", gap: 1 }}>
          {[0, 1, 2].map((b) => (
            <span key={b} style={{ width: 10, height: 8, background: NEG, opacity: 0.28 + (2 - b) * 0.26 }} />
          ))}
          {[0, 1, 2].map((b) => (
            <span key={b} style={{ width: 10, height: 8, background: POS, opacity: 0.28 + b * 0.26 }} />
          ))}
        </span>
        <span style={{ color: t.muted, fontFamily: "ui-monospace, monospace", fontSize: 10 }}>±{BAND_SIZE} per band</span>
        <span style={{ marginLeft: "auto", fontFamily: "ui-monospace, monospace", fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {active ? `${active.label} ${trough} … +${peak}` : "hover a row"}
        </span>
      </div>
    </div>
  );
}
