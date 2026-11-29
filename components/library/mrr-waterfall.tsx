"use client";

// MRR Waterfall — single file, no dependencies besides React 18+.
// Copy this file into your app as components/mrr-waterfall.tsx and render <MrrWaterfall />.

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

const STEPS: { id: string; label: string; delta: number; total?: boolean }[] = [
  { id: "start", label: "Start", delta: 142, total: true },
  { id: "new", label: "New", delta: 12.4 },
  { id: "exp", label: "Expansion", delta: 8.2 },
  { id: "react", label: "Reactivation", delta: 1.6 },
  { id: "contr", label: "Contraction", delta: -2.4 },
  { id: "churn", label: "Churn", delta: -2.3 },
  { id: "end", label: "End", delta: 0, total: true },
];

export default function MrrWaterfall({
  theme = "dark",
  accent = { h: 145, s: 0.75, v: 0.86 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [hover, setHover] = useState<string | null>(null);
  const running: { from: number; to: number }[] = [];
  let cursor = 0;
  STEPS.forEach((step) => {
    if (step.id === "start") {
      running.push({ from: 0, to: step.delta });
      cursor = step.delta;
    } else if (step.id === "end") {
      running.push({ from: 0, to: cursor });
    } else {
      running.push({ from: cursor, to: cursor + step.delta });
      cursor += step.delta;
    }
  });
  const end = cursor;
  const net = end - STEPS[0].delta;
  const max = Math.max(...running.map((r) => Math.max(r.from, r.to))) * 1.08 || 1;
  const H = 124;
  const y = (v: number) => 8 + (1 - v / max) * (H - 16);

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
            background: `radial-gradient(120% 60% at 50% -20%, ${t.accent}12, transparent 55%), radial-gradient(90% 42% at 50% 120%, ${t.accent}24, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
            <path d="M4 16h4V8H4v8zm6 0h4V4h-4v12zm6 0h4v-6h-4v6z" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>MRR movement · November</span>
          <span
            style={{
              marginLeft: "auto",
              fontFamily: MONO,
              fontSize: 10,
              fontWeight: 650,
              color: t.accent,
              background: t.accentSoft,
              border: `1px solid ${t.accent}44`,
              borderRadius: 999,
              padding: "3px 7px",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            ↑ +${net.toFixed(1)}k
          </span>
        </div>

        <div style={{ marginTop: 12, fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          ${Math.round(end * 1000).toLocaleString()}
        </div>
        <div style={{ marginTop: 2, fontSize: 11.5, color: t.accent }}>
          +${net.toFixed(1)}k net since the start of the period
        </div>

        <div style={{ position: "relative", height: H, marginTop: 12 }} onMouseLeave={() => setHover(null)}>
          {STEPS.map((step, i) => {
            const seg = running[i];
            const top = y(Math.max(seg.from, seg.to));
            const height = Math.max(4, Math.abs(y(seg.from) - y(seg.to)));
            const loss = step.delta < 0;
            const gain = step.delta > 0 && !step.total;
            const left = `calc(${(i + 0.18) * (100 / STEPS.length)}%)`;
            const width = `${100 / STEPS.length - 3.2}%`;
            const hot = hover === step.id || step.id === "new";
            return (
              <button
                key={step.id}
                type="button"
                onMouseEnter={() => setHover(step.id)}
                onFocus={() => setHover(step.id)}
                aria-label={`${step.label} ${step.total ? `$${seg.to.toFixed(1)}k` : `${step.delta > 0 ? "+" : ""}${step.delta.toFixed(1)}k`}`}
                style={{
                  position: "absolute",
                  left,
                  width,
                  top,
                  height,
                  border: 0,
                  padding: 0,
                  borderRadius: 3,
                  cursor: "pointer",
                  background: step.total ? (t.dark ? "#3a3a3a" : "#d4d4d2") : gain ? t.accent : "transparent",
                  boxShadow: hot && gain ? t.accentGlow : "none",
                  backgroundImage: loss ? `repeating-linear-gradient(${t.bad} 0 2px, transparent 2px 5px)` : undefined,
                  outline: loss ? `1.5px solid ${t.bad}` : "none",
                  opacity: hover && hover !== step.id ? 0.55 : 1,
                }}
              />
            );
          })}
          {running.slice(0, -1).map((seg, i) => {
            const level = seg.to;
            const x1 = (i + 0.72) * (100 / STEPS.length);
            const x2 = (i + 1.18) * (100 / STEPS.length);
            return (
              <div
                key={`c-${i}`}
                style={{
                  position: "absolute",
                  left: `${x1}%`,
                  width: `${x2 - x1}%`,
                  top: y(level),
                  borderTop: `1px dashed ${t.muted}`,
                  opacity: 0.7,
                  pointerEvents: "none",
                }}
              />
            );
          })}
          {hover && (
            <div
              style={{
                position: "absolute",
                top: 0,
                left: `${(STEPS.findIndex((s) => s.id === hover) / STEPS.length) * 100}%`,
                fontFamily: MONO,
                fontSize: 9,
                color: t.ink,
                background: t.raised,
                border: `1px solid ${t.lineStrong}`,
                borderRadius: 5,
                padding: "2px 5px",
                pointerEvents: "none",
              }}
            >
              {(() => {
                const step = STEPS.find((s) => s.id === hover);
                const seg = running[STEPS.findIndex((s) => s.id === hover)];
                if (!step) return null;
                return step.total ? `$${seg.to.toFixed(1)}k` : `${step.delta > 0 ? "+" : ""}$${step.delta.toFixed(1)}k`;
              })()}
            </div>
          )}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: `repeat(${STEPS.length}, 1fr)`, marginTop: 4 }}>
          {STEPS.map((step) => (
            <span key={step.label} style={{ textAlign: "center", fontSize: 7.5, color: hover === step.id ? t.ink : t.muted, letterSpacing: "-0.04em" }}>
              {step.label}
            </span>
          ))}
        </div>

        <div style={{ display: "flex", gap: 12, marginTop: 10, fontSize: 10.5, color: t.ink2 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: t.accent }} /> Gained
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, outline: `1.5px solid ${t.bad}`, backgroundImage: `repeating-linear-gradient(${t.bad} 0 1px, transparent 1px 3px)` }} /> Lost
          </span>
        </div>
      </div>
    </div>
  );
}
