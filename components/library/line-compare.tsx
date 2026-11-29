"use client";

// Line Compare — single file, no dependencies besides React 18+.
// Copy this file into your app as components/line-compare.tsx and render <LineCompare />.

import { useRef, useState } from "react";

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

function wave(base: number, trend: number, amp: number, freq: number, phase: number) {
  return Array.from({ length: 60 }, (_, i) => {
    const t = i / 59;
    return base + trend * t + Math.sin(i * freq + phase) * amp + Math.sin(i * freq * 0.47 + phase * 1.3) * amp * 0.45;
  });
}

const OVERSIGHT = (() => {
  const raw = wave(132, 26, 9, 0.46, 0.3);
  const shift = 176 - (raw[59] ?? 0);
  return raw.map((v) => Math.round((v + shift) * 10) / 10);
})();
const COMP_A = wave(158, 8, 7, 0.33, 1.4).map((v) => Math.round(v * 10) / 10);
const COMP_B = wave(118, -6, 8, 0.4, 2.2).map((v) => Math.round(v * 10) / 10);

const SERIES = [
  { id: "Oversight", data: OVERSIGHT, kind: "accent" as const },
  { id: "Competitor A", data: COMP_A, kind: "solid" as const },
  { id: "Competitor B", data: COMP_B, kind: "dash" as const },
];

export default function LineCompare({
  theme = "dark",
  accent = { h: 191, s: 0.7, v: 0.9 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [mode, setMode] = useState<"value" | "pct">("value");
  const [on, setOn] = useState<Record<string, boolean>>({ Oversight: true, "Competitor A": true, "Competitor B": true });
  const [win, setWin] = useState<[number, number]>([0, 59]);
  const [hover, setHover] = useState<number | null>(null);
  const drag = useRef<number | null>(null);

  const [a, b] = win[0] <= win[1] ? win : [win[1], win[0]];
  const slice = (data: number[]) => data.slice(a, b + 1);
  const shown = (data: number[]) => {
    const part = slice(data);
    if (mode === "value") return part;
    const base = part[0] || 1;
    return part.map((v) => ((v - base) / Math.abs(base)) * 100);
  };

  const active = SERIES.filter((s) => on[s.id]);
  const primary = active.find((s) => s.id === "Oversight") ?? active[0];
  const primaryShown = primary ? shown(primary.data) : [];
  const idx = hover === null ? primaryShown.length - 1 : Math.min(primaryShown.length - 1, Math.max(0, hover - a));
  const readout = primaryShown[idx] ?? 0;
  const day = a + Math.max(0, idx);

  const plotW = 328;
  const plotH = 92;
  const allY = active.flatMap((s) => shown(s.data));
  const yMin = Math.min(...allY, 0);
  const yMax = Math.max(...allY, 1);
  const xOf = (i: number, n: number) => (n <= 1 ? 0 : (i / (n - 1)) * plotW);
  const yOf = (v: number) => plotH - ((v - yMin) / (yMax - yMin || 1)) * plotH;
  const pathOf = (data: number[]) => {
    const part = shown(data);
    return part.map((v, i) => `${i ? "L" : "M"}${xOf(i, part.length).toFixed(1)},${yOf(v).toFixed(1)}`).join(" ");
  };

  const indexFrom = (clientX: number, el: Element, width: number) => {
    const rect = el.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (clientX - rect.left) / (rect.width || 1)));
    return Math.round(p * (width - 1));
  };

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(90% 40% at 50% 100%, ${t.accent}16, transparent 70%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <path d="M4 16c2-4 3-4 5 0s3 4 5 0 3-4 5 0" />
          <path d="M4 10c2-3 3-1 5 1" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Growth vs competitors</span>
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
          {(["value", "pct"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: mode === m ? t.raised : "transparent",
                color: mode === m ? t.ink : t.muted,
                boxShadow: mode === m ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {m === "value" ? "Value" : "% change"}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {mode === "value" ? Math.round(readout) : `${readout >= 0 ? "+" : ""}${readout.toFixed(1)}%`}
        </span>
        <span style={{ fontSize: 12, color: t.ink2 }}>
          {primary ? primary.id : "No series"} · Day {day + 1}
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
        {SERIES.map((s) => {
          const activeChip = on[s.id];
          return (
            <button
              key={s.id}
              onClick={() => setOn((cur) => ({ ...cur, [s.id]: !cur[s.id] }))}
              aria-pressed={activeChip}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                border: `1px solid ${activeChip ? t.lineStrong : t.line}`,
                background: t.sunken,
                color: activeChip ? t.ink : t.muted,
                borderRadius: 20,
                padding: "3px 8px",
                font: "inherit",
                fontSize: 10.5,
                cursor: "pointer",
                opacity: activeChip ? 1 : 0.55,
              }}
            >
              <svg width="16" height="8" aria-hidden>
                <line x1="0" x2="16" y1="4" y2="4" stroke={s.kind === "accent" ? t.accent : t.ink2} strokeWidth="1.6" strokeDasharray={s.kind === "dash" ? "2 2" : "0"} />
              </svg>
              {s.id}
            </button>
          );
        })}
      </div>

      <svg
        width={plotW}
        height={plotH}
        style={{ display: "block", marginTop: 10 }}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => setHover(a + indexFrom(e.clientX, e.currentTarget, b - a + 1))}
        role="img"
        aria-label="Growth compared with two competitors"
      >
        {active.map((s) => (
          <path
            key={s.id}
            d={pathOf(s.data)}
            fill="none"
            stroke={s.kind === "accent" ? t.accent : s.kind === "dash" ? t.muted : t.ink2}
            strokeWidth={s.kind === "accent" ? 2 : 1.4}
            strokeDasharray={s.kind === "dash" ? "3 3" : "0"}
          />
        ))}
        {primary && primaryShown.length > 0 && (
          <circle
            cx={xOf(primaryShown.length - 1, primaryShown.length)}
            cy={yOf(primaryShown[primaryShown.length - 1] ?? 0)}
            r={3.5}
            fill={t.accent}
            style={{ filter: `drop-shadow(0 0 5px ${t.accent})` }}
          />
        )}
        {hover !== null && (
          <line x1={xOf(Math.min(b, Math.max(a, hover)) - a, b - a + 1)} x2={xOf(Math.min(b, Math.max(a, hover)) - a, b - a + 1)} y1={0} y2={plotH} stroke={t.ink2} strokeDasharray="2 2" />
        )}
      </svg>

      <div
        style={{
          position: "relative",
          marginTop: 8,
          height: 36,
          borderRadius: 6,
          background: t.sunken,
          border: `1px solid ${t.line}`,
          overflow: "hidden",
          touchAction: "none",
          cursor: "ew-resize",
        }}
        onPointerDown={(e) => {
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
          const i = indexFrom(e.clientX, e.currentTarget, 60);
          drag.current = i;
          setWin([i, i]);
        }}
        onPointerMove={(e) => {
          if (drag.current === null || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const i = indexFrom(e.clientX, e.currentTarget, 60);
          const lo = Math.min(drag.current, i);
          const hi = Math.max(drag.current, i);
          setWin(hi - lo < 6 ? [lo, Math.min(59, lo + 6)] : [lo, hi]);
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
      >
        <svg width="100%" height="36" viewBox={`0 0 ${plotW} 36`} preserveAspectRatio="none">
          {SERIES.filter((s) => on[s.id]).map((s) => {
            const y0 = Math.min(...s.data);
            const y1 = Math.max(...s.data);
            const d = s.data.map((v, i) => {
              const x = (i / 59) * plotW;
              const y = 32 - ((v - y0) / (y1 - y0 || 1)) * 26;
              return `${i ? "L" : "M"}${x},${y}`;
            }).join(" ");
            return <path key={s.id} d={d} fill="none" stroke={s.kind === "accent" ? t.accent : t.ink2} strokeWidth="1.2" opacity={0.8} />;
          })}
        </svg>
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${(a / 59) * 100}%`,
            width: `${((b - a) / 59) * 100}%`,
            border: `1px solid ${t.accent}`,
            background: `${t.accent}22`,
            boxShadow: t.accentGlow,
            pointerEvents: "none",
          }}
        />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: 10, color: t.muted }}>
        <span>Day {a + 1} – Day {b + 1}</span>
        <span>Drag the strip to zoom</span>
      </div>
    </div>
  );
}
