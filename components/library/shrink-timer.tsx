"use client";

// Shrink Timer — single file, no dependencies besides React 18+.
// Copy this file into your app as components/shrink-timer.tsx and render <ShrinkTimer />.

import { useEffect, useRef, useState } from "react";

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

export default function ShrinkTimer({
  theme = "light",
  seconds = 30,
  title = "Offer expires",
}: {
  theme?: "light" | "dark";
  seconds?: number;
  title?: string;
}) {
  const t = THEME[theme];
  const [left, setLeft] = useState(seconds);
  const running = useRef(true);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      if (!running.current) return;
      setLeft((l) => (l <= 1 ? seconds : l - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [seconds]);

  const pct = (left / seconds) * 100;
  const urgent = left <= 5;
  const warn = left <= seconds * 0.33 && !urgent;
  const color = urgent ? t.bad : warn ? t.warn : t.accent;

  return (
    <div
      style={{
        width: 306,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span
          style={{
            width: 22,
            height: 22,
            borderRadius: 6,
            background: `${color}18`,
            color,
            display: "grid",
            placeItems: "center",
            flexShrink: 0,
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <circle cx="12" cy="13" r="8" />
            <path d="M12 9v4l2.5 2M9 2h6" />
          </svg>
        </span>
        <div style={{ fontSize: 12, fontWeight: 600 }}>{title}</div>
        <button
          aria-pressed={paused}
          onClick={() => {
            running.current = !running.current;
            setPaused(!running.current);
          }}
          style={{
            marginLeft: "auto",
            border: `1px solid ${t.line}`,
            background: "transparent",
            borderRadius: 5,
            padding: "2px 7px",
            fontSize: 9.5,
            fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
            color: t.muted,
            cursor: "pointer",
          }}
        >
          {paused ? "resume" : "pause"}
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 12 }}>
        <span
          style={{
            fontSize: 32,
            fontWeight: 600,
            letterSpacing: "-0.04em",
            fontVariantNumeric: "tabular-nums",
            color: urgent ? t.bad : t.ink,
          }}
        >
          {String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}
        </span>
        <span style={{ fontSize: 10.5, color: t.muted }}>remaining on this hold</span>
      </div>

      <div style={{ height: 9, borderRadius: 999, background: t.panel, marginTop: 10, overflow: "hidden" }}>
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            borderRadius: 999,
            background: color,
            transition: "width 1s linear, background 0.3s ease",
          }}
        />
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 9.5, color: t.muted }}>
        <span>{Math.round(pct)}% left</span>
        <span>seat A-12</span>
      </div>

      <div style={{ marginTop: 12, fontSize: 11, color: urgent ? t.bad : t.muted }}>
        {urgent ? "Holding the last spot — this is about to go." : "We're holding these tickets for you."}
      </div>
    </div>
  );
}
