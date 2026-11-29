"use client";

// Format Save — single file, no dependencies besides React 18+.
// Copy this file into your app as components/format-save.tsx and render <FormatSave />.

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Fmt = "PNG" | "JPG" | "HEIC";
const FMTS: Fmt[] = ["PNG", "JPG", "HEIC"];
const PNG_MB = 8.2;
const STEPS = 20;

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}
function estimate(fmt: Fmt, q: number) {
  if (fmt === "PNG") return PNG_MB;
  const jpg = PNG_MB * (0.08 + 0.25 * (q / 100));
  return fmt === "JPG" ? jpg : jpg * 0.7;
}

export default function FormatSave({
  theme = "dark",
  accent = { h: 149, s: 0.76, v: 0.86 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const onAccent = t.dark ? "#141414" : "#ffffff";
  const bar = useRef<HTMLDivElement>(null);
  const [fmt, setFmt] = useState<Fmt>("JPG");
  const [quality, setQuality] = useState(80);
  const [phase, setPhase] = useState<"idle" | "saving" | "saved">("idle");
  const drag = useRef(false);

  useEffect(() => {
    if (phase === "idle") return;
    const id = window.setTimeout(() => setPhase((p) => (p === "saving" ? "saved" : "idle")), phase === "saving" ? 650 : 1100);
    return () => window.clearTimeout(id);
  }, [phase]);

  const lossy = fmt !== "PNG";
  const mb = estimate(fmt, quality);
  const smaller = Math.round((1 - mb / PNG_MB) * 100);
  const filled = Math.round(quality / 5);
  const ext = fmt === "JPG" ? "jpg" : fmt === "HEIC" ? "heic" : "png";

  const fromX = (clientX: number) => {
    const r = bar.current?.getBoundingClientRect();
    if (!r) return;
    const f = clamp((clientX - r.left) / (r.width || 1), 0, 1);
    setQuality(Math.max(5, Math.round(f * STEPS) * 5));
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!lossy) return;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      setQuality((q) => Math.min(100, q + (e.shiftKey ? 10 : 5)));
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      setQuality((q) => Math.max(5, q - (e.shiftKey ? 10 : 5)));
    } else if (e.key === "Home") {
      e.preventDefault();
      setQuality(5);
    } else if (e.key === "End") {
      e.preventDefault();
      setQuality(100);
    }
  };

  const label = phase === "saving" ? "Saving…" : phase === "saved" ? "Saved" : `Save as ${fmt}`;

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

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 4v10" />
          <path d="m8 10 4 4 4-4" />
          <path d="M5 19h14" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Export</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10.5, color: t.muted }}>harbour-edit.{ext}</span>
      </div>

      <div style={{ marginTop: 16, display: "flex", alignItems: "baseline", gap: 8, position: "relative" }}>
        <span style={{ fontSize: 32, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
          {mb.toFixed(1)}
        </span>
        <span style={{ fontSize: 13, color: t.ink2 }}>MB estimated</span>
      </div>

      <div
        style={{
          marginTop: 14,
          display: "flex",
          gap: 2,
          padding: 2,
          borderRadius: 8,
          background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
          border: `1px solid ${t.line}`,
          position: "relative",
        }}
      >
        {FMTS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={fmt === f}
            onClick={() => {
              setFmt(f);
              setPhase("idle");
            }}
            style={{
              flex: 1,
              border: 0,
              borderRadius: 6,
              padding: "6px 0",
              font: "inherit",
              fontSize: 11.5,
              fontWeight: 650,
              letterSpacing: "0.04em",
              cursor: "pointer",
              background: fmt === f ? t.raised : "transparent",
              color: fmt === f ? t.ink : t.muted,
              boxShadow: fmt === f ? `0 1px 0 ${t.lineStrong}` : "none",
            }}
          >
            {f}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 14, display: "flex", alignItems: "baseline", position: "relative" }}>
        <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>QUALITY</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 12, fontWeight: 650, fontVariantNumeric: "tabular-nums", color: lossy ? t.ink : t.muted }}>
          {lossy ? `${quality}%` : "—"}
        </span>
      </div>

      <div
        ref={bar}
        role="slider"
        tabIndex={lossy ? 0 : -1}
        aria-valuemin={5}
        aria-valuemax={100}
        aria-valuenow={lossy ? quality : 100}
        aria-label="Quality"
        aria-disabled={!lossy}
        onKeyDown={onKey}
        onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
          if (!lossy) return;
          drag.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          fromX(e.clientX);
        }}
        onPointerMove={(e: PointerEvent<HTMLDivElement>) => {
          if (!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          fromX(e.clientX);
        }}
        onPointerUp={() => {
          drag.current = false;
        }}
        style={{
          marginTop: 8,
          display: "grid",
          gridTemplateColumns: `repeat(${STEPS}, 1fr)`,
          gap: 3,
          height: 14,
          alignItems: "center",
          cursor: lossy ? "ew-resize" : "default",
          opacity: lossy ? 1 : 0.4,
          touchAction: "none",
          outline: "none",
          position: "relative",
        }}
      >
        {Array.from({ length: STEPS }, (_, i) => {
          const on = lossy && i < filled;
          const last = on && i === filled - 1;
          return (
            <span
              key={i}
              style={{
                height: 8,
                borderRadius: 2,
                background: on ? t.accent : t.raised,
                boxShadow: last ? t.accentGlow : "none",
              }}
            />
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => setPhase("saving")}
        disabled={phase !== "idle"}
        style={{
          marginTop: 16,
          width: "100%",
          height: 44,
          border: 0,
          borderRadius: 8,
          background: t.accent,
          color: onAccent,
          font: "inherit",
          fontSize: 14,
          fontWeight: 700,
          cursor: phase === "idle" ? "pointer" : "default",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          boxShadow: t.accentGlow,
          position: "relative",
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 4v10" />
          <path d="m8 10 4 4 4-4" />
          <path d="M5 19h14" />
        </svg>
        {label}
      </button>
      <div style={{ marginTop: 8, textAlign: "center", fontSize: 11, color: t.muted, position: "relative" }}>
        {lossy ? `${smaller}% smaller than PNG` : "Lossless"}
      </div>
    </div>
  );
}
