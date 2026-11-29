"use client";

// Star Rating — single file, no dependencies besides React 18+.
// Copy this file into your app as components/star-rating.tsx and render <StarRating />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const BASE = [0, 20, 35, 70, 180, 420];
const BASE_SUM = 725;
const BASE_WEIGHT = 3110;

export default function StarRating({
  theme = "dark",
  accent = { h: 38, s: 0.79, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [value, setValue] = useState(0);
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  const total = BASE_SUM + (value ? 1 : 0);
  const weight = BASE_WEIGHT + value;
  const avg = weight / (total || 1);
  const counts = BASE.map((n, i) => n + (value === i ? 1 : 0));
  const max = Math.max(...counts, 1);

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
        position: "relative",
        overflow: "hidden",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(100% 80% at 50% 120%, ${t.accent}18, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <path d="m12 2.4 2.4 6.8h7.2l-5.8 4.3 2.2 6.9L12 16.4 6 20.4l2.2-6.9L2.4 9.2h7.2L12 2.4Z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Rate your session</span>
      </div>

      <div style={{ position: "relative", marginTop: 12, fontSize: 13, color: t.ink2 }}>How was your session with Ava?</div>

      <div role="radiogroup" aria-label="Rating" onMouseLeave={() => setHover(0)} style={{ position: "relative", display: "flex", justifyContent: "center", gap: 8, marginTop: 12 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n === 1 ? "" : "s"}`}
            onMouseEnter={() => setHover(n)}
            onFocus={() => setHover(n)}
            onBlur={() => setHover(0)}
            onClick={() => setValue(n)}
            style={{ border: 0, background: "transparent", padding: 0, cursor: "pointer" }}
          >
            <Star filled={n <= shown} color={n <= shown ? t.accent : t.dark ? "#3a3a38" : "#d6d6d3"} />
          </button>
        ))}
      </div>
      <div style={{ position: "relative", textAlign: "center", marginTop: 8, fontSize: 11.5, color: t.muted }}>
        {value ? `You rated ${value} star${value === 1 ? "" : "s"}` : hover ? `${hover} star${hover === 1 ? "" : "s"}` : "Tap a star to rate"}
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "flex-end", gap: 14, marginTop: 16 }}>
        <div>
          <div style={{ fontSize: 32, fontWeight: 640, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{avg.toFixed(2)}</div>
          <div style={{ marginTop: 4, fontSize: 11, color: t.muted }}>{total.toLocaleString()} reviews</div>
        </div>
        <div style={{ flex: 1, display: "grid", gap: 5 }}>
          {[5, 4, 3, 2, 1].map((n) => {
            const c = counts[n] ?? 0;
            const pct = (c / max) * 100;
            return (
              <div key={n} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 8, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{n}</span>
                <span style={{ position: "relative", flex: 1, height: 6, borderRadius: 3, overflow: "hidden", backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 3px, transparent 3px 6px)` }}>
                  <span style={{ display: "block", width: `${Math.max(pct > 0 ? 4 : 0, pct)}%`, height: "100%", borderRadius: 3, background: t.accent, boxShadow: n === 5 ? t.accentGlow : "none" }} />
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Star({ filled, color }: { filled: boolean; color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden>
      <path d="m12 2.2 2.5 6.9h7.3l-5.9 4.4 2.2 7.1L12 16.6 6 20.6l2.2-7.1L2.2 9.1h7.3L12 2.2Z" fill={color} opacity={filled ? 1 : 0.9} />
    </svg>
  );
}
