"use client";

// Star Rating — single file, no dependencies besides React 18+.
// Copy this file into your app as components/star-rating.tsx and render <StarRating />.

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
const STAR = "M8 1.2l2.1 4.5 4.9.6-3.6 3.4.9 4.9L8 12.2 3.7 14.6l.9-4.9L1 6.3l4.9-.6z";
const LABELS: string[] = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

// Votes for 1..5 stars before the viewer rates
const BASE: number[] = [38, 54, 143, 412, 637];

function Star({ fill, size, color, empty }: { fill: number; size: number; color: string; empty: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <path d={STAR} fill={empty} />
      <clipPath id={`sr-clip-${Math.round(fill * 100)}-${size}`}>
        <rect x="0" y="0" width={16 * fill} height="16" />
      </clipPath>
      <path d={STAR} fill={color} clipPath={`url(#sr-clip-${Math.round(fill * 100)}-${size})`} />
    </svg>
  );
}

export default function StarRating({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [value, setValue] = useState(4);
  const [hover, setHover] = useState<number | null>(null);
  const [barHover, setBarHover] = useState<number | null>(null);

  const shown = hover ?? value;
  const votes = BASE.map((v, i) => v + (value === i + 1 ? 1 : 0));
  const total = votes.reduce((a, v) => a + v, 0) || 1;
  const avg = votes.reduce((a, v, i) => a + v * (i + 1), 0) / total;
  const maxV = Math.max(...votes, 1);
  const gold = "#e0a21b";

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
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div>
          <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{avg.toFixed(1)}</div>
          <div style={{ display: "flex", gap: 1, marginTop: 6 }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Star key={i} fill={Math.max(0, Math.min(1, avg - i))} size={13} color={gold} empty={t.line} />
            ))}
          </div>
          <div style={{ fontSize: 10.5, color: t.muted, marginTop: 4, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
            {total.toLocaleString("en-US")} reviews
          </div>
        </div>

        <div style={{ flex: 1, display: "grid", gap: 4 }} onMouseLeave={() => setBarHover(null)}>
          {[5, 4, 3, 2, 1].map((s) => {
            const v = votes[s - 1];
            const on = barHover === s;
            return (
              <div
                key={s}
                onMouseEnter={() => setBarHover(s)}
                style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10, fontFamily: MONO, color: on ? t.ink : t.muted, opacity: barHover === null || on ? 1 : 0.5, transition: "opacity 0.15s ease" }}
              >
                <span style={{ width: 8, textAlign: "right" }}>{s}</span>
                <div style={{ flex: 1, height: 6, background: t.panel, borderRadius: 999, overflow: "hidden" }}>
                  <div style={{ width: `${(v / maxV) * 100}%`, height: "100%", background: gold, borderRadius: 999, transition: "width 0.3s ease" }} />
                </div>
                <span style={{ width: 28, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{((v / total) * 100).toFixed(0)}%</span>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ marginTop: 16, paddingTop: 14, borderTop: `1px solid ${t.line}` }}>
        <div style={{ display: "flex", alignItems: "baseline" }}>
          <span style={{ fontSize: 12, fontWeight: 600 }}>Rate Harbor Café</span>
          <span style={{ marginLeft: "auto", fontSize: 11, color: shown ? t.warn : t.muted, fontFamily: MONO }}>
            {shown ? LABELS[shown] : "Tap a star"}
          </span>
        </div>
        <div style={{ display: "flex", gap: 4, marginTop: 8 }} onMouseLeave={() => setHover(null)}>
          {[1, 2, 3, 4, 5].map((s) => (
            <button
              key={s}
              aria-label={`Rate ${s} star${s > 1 ? "s" : ""}`}
              aria-pressed={value === s}
              onMouseEnter={() => setHover(s)}
              onClick={() => setValue((v) => (v === s ? 0 : s))}
              style={{
                background: "none",
                border: "none",
                padding: 2,
                cursor: "pointer",
                transform: hover === s ? "scale(1.18)" : "scale(1)",
                transition: "transform 0.12s ease",
                lineHeight: 0,
              }}
            >
              <Star fill={s <= shown ? 1 : 0} size={30} color={gold} empty={t.line} />
            </button>
          ))}
        </div>
        <div style={{ fontSize: 10.5, color: t.muted, marginTop: 8 }}>
          {value ? `You rated ${value}/5 — click again to undo.` : "Your rating updates the distribution above."}
        </div>
      </div>
    </div>
  );
}
