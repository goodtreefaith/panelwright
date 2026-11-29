"use client";

// Segment Compare — single file, no dependencies besides React 18+.
// Copy this file into your app as components/segment-compare.tsx and render <SegmentCompare />.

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

type Row = { label: string; a: number; b: number; fmt: "pct" | "usd" | "num"; sig: boolean };

const PAIRS: { name: string; a: string; b: string; rows: Row[] }[] = [
  {
    name: "New vs Returning",
    a: "New",
    b: "Returning",
    rows: [
      { label: "Conversion", a: 2.1, b: 4.8, fmt: "pct", sig: true },
      { label: "Order value", a: 64, b: 82, fmt: "usd", sig: true },
      { label: "Sessions / user", a: 1.6, b: 4.2, fmt: "num", sig: true },
      { label: "D30 retention", a: 22, b: 47, fmt: "pct", sig: true },
      { label: "NPS", a: 31, b: 44, fmt: "num", sig: false },
    ],
  },
  {
    name: "Mobile vs Desktop",
    a: "Mobile",
    b: "Desktop",
    rows: [
      { label: "Conversion", a: 1.8, b: 3.9, fmt: "pct", sig: true },
      { label: "Order value", a: 71, b: 76, fmt: "usd", sig: false },
      { label: "Sessions / user", a: 2.4, b: 3.1, fmt: "num", sig: true },
      { label: "D30 retention", a: 28, b: 36, fmt: "pct", sig: true },
      { label: "NPS", a: 41, b: 38, fmt: "num", sig: false },
    ],
  },
  {
    name: "Free vs Paid",
    a: "Free",
    b: "Paid",
    rows: [
      { label: "Conversion", a: 0.6, b: 6.4, fmt: "pct", sig: true },
      { label: "Order value", a: 0, b: 96, fmt: "usd", sig: true },
      { label: "Sessions / user", a: 1.2, b: 5.5, fmt: "num", sig: true },
      { label: "D30 retention", a: 11, b: 62, fmt: "pct", sig: true },
      { label: "NPS", a: 22, b: 51, fmt: "num", sig: true },
    ],
  },
];

function formatValue(n: number, fmt: Row["fmt"]) {
  if (fmt === "pct") return `${n}%`;
  if (fmt === "usd") return `$${n}`;
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

export default function SegmentCompare({
  theme = "dark",
  accent = { h: 342, s: 0.71, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [pairIdx, setPairIdx] = useState(0);
  const [open, setOpen] = useState(false);
  const [swapped, setSwapped] = useState(false);
  const pair = PAIRS[pairIdx] ?? PAIRS[0];
  const leftName = swapped ? pair.b : pair.a;
  const rightName = swapped ? pair.a : pair.b;

  const rows = pair.rows.map((row) => {
    const left = swapped ? row.b : row.a;
    const right = swapped ? row.a : row.b;
    const winner = left === right ? "tie" : left > right ? "left" : "right";
    return { ...row, left, right, winner };
  });
  const leftWins = rows.filter((r) => r.winner === "left").length;
  const rightWins = rows.filter((r) => r.winner === "right").length;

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
            background: `radial-gradient(90% 40% at 50% 120%, ${t.accent}28, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="9" cy="8" r="3" />
          <circle cx="16" cy="9" r="2.2" />
          <path d="M4 19c1-3 3-4.5 5-4.5S13 16 14 19M14 19c.4-2 1.6-3.2 3.2-3.2 1.4 0 2.5.8 3.2 2.2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Segment compare</span>
        <div style={{ marginLeft: "auto", position: "relative" }}>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            style={{
              border: `1px solid ${t.line}`,
              borderRadius: 8,
              background: t.raised,
              color: t.ink,
              font: "inherit",
              fontSize: 10.5,
              padding: "4px 8px",
              cursor: "pointer",
            }}
          >
            {pair.name} ▾
          </button>
          {open && (
            <div
              style={{
                position: "absolute",
                right: 0,
                top: 28,
                zIndex: 2,
                minWidth: 160,
                background: t.raised,
                border: `1px solid ${t.lineStrong}`,
                borderRadius: 8,
                padding: 4,
                boxShadow: "0 12px 30px rgba(0,0,0,0.35)",
              }}
            >
              {PAIRS.map((p, i) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => {
                    setPairIdx(i);
                    setSwapped(false);
                    setOpen(false);
                  }}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    border: 0,
                    borderRadius: 6,
                    background: i === pairIdx ? t.sunken : "transparent",
                    color: t.ink,
                    font: "inherit",
                    fontSize: 11,
                    padding: "6px 8px",
                    cursor: "pointer",
                  }}
                >
                  {p.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 12, fontSize: 11, color: t.ink2 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 8, height: 8, borderRadius: 2, background: t.accent, opacity: 0.35 }} />
          {leftName}
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          {rightName}
          <span style={{ width: 8, height: 8, borderRadius: 2, background: t.accent }} />
        </span>
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", marginTop: 8 }}>
        <div>
          <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em" }}>{leftWins}</div>
          <div style={{ fontSize: 11, color: t.muted }}>of {rows.length} wins</div>
        </div>
        <button
          type="button"
          aria-label="Swap segments"
          onClick={() => setSwapped((v) => !v)}
          style={{
            width: 28,
            height: 28,
            borderRadius: 99,
            border: `1px solid ${t.line}`,
            background: t.raised,
            color: t.ink2,
            cursor: "pointer",
            font: "inherit",
          }}
        >
          ⇄
        </button>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em", color: t.accent }}>{rightWins}</div>
          <div style={{ fontSize: 11, color: t.muted }}>of {rows.length} wins</div>
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
        {rows.map((row) => {
          const max = Math.max(row.left, row.right, 0.001);
          const leftW = (row.left / max) * 100;
          const rightW = (row.right / max) * 100;
          return (
            <div key={row.label}>
              <div style={{ textAlign: "center", fontSize: 11, color: t.ink2, marginBottom: 4 }}>
                {row.label}{" "}
                <span style={{ color: row.sig ? t.accent : t.muted }}>{row.sig ? "●" : "○"}</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "52px 1fr 8px 1fr 52px", alignItems: "center", gap: 4 }}>
                <span style={{ fontFamily: MONO, fontSize: 11, color: t.ink2 }}>{formatValue(row.left, row.fmt)}</span>
                <div style={{ height: 8, display: "flex", justifyContent: "flex-end" }}>
                  <div
                    style={{
                      width: `${leftW}%`,
                      height: "100%",
                      borderRadius: 2,
                      background: row.winner === "left" ? t.accent : t.accentSoft,
                      backgroundImage:
                        row.winner === "left"
                          ? "none"
                          : `repeating-linear-gradient(-45deg, ${t.accent}66 0 2px, transparent 2px 5px)`,
                      boxShadow: row.winner === "left" ? t.accentGlow : "none",
                    }}
                  />
                </div>
                <span />
                <div style={{ height: 8 }}>
                  <div
                    style={{
                      width: `${rightW}%`,
                      height: "100%",
                      borderRadius: 2,
                      background: row.winner === "right" ? t.accent : t.accentSoft,
                      backgroundImage:
                        row.winner === "right"
                          ? "none"
                          : `repeating-linear-gradient(-45deg, ${t.accent}66 0 2px, transparent 2px 5px)`,
                      boxShadow: row.winner === "right" ? t.accentGlow : "none",
                    }}
                  />
                </div>
                <span style={{ fontFamily: MONO, fontSize: 11, textAlign: "right", color: t.ink }}>
                  {formatValue(row.right, row.fmt)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ position: "relative", display: "flex", justifyContent: "center", gap: 14, marginTop: 12, fontSize: 10.5, color: t.muted }}>
        <span>
          <span style={{ color: t.accent }}>●</span> Significant
        </span>
        <span>○ Could be noise</span>
      </div>
    </div>
  );
}
