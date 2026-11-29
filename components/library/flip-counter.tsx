"use client";

// Flip Counter — single file, no dependencies besides React 18+.
// Copy this file into your app as components/flip-counter.tsx and render <FlipCounter />.

import { useEffect, useState } from "react";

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
const DIGIT_H = 52;

// Small stroke arrow used for trend deltas (0 = up, 180 = down).
function Arrow({ deg = 0, size = 9 }: { deg?: number; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 10 10"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      style={{ display: "inline-block", verticalAlign: "-1px", transform: `rotate(${deg}deg)`, flexShrink: 0 }}
    >
      <path d="M5 8.5V1.8M2 4.6l3-3 3 3" />
    </svg>
  );
}

export default function FlipCounter({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [value, setValue] = useState<number>(1284936);
  const [today, setToday] = useState<number>(3412);

  useEffect(() => {
    const id = setInterval(() => {
      const inc = 1 + Math.floor(Math.random() * 9);
      setValue((v) => v + inc);
      setToday((v) => v + inc);
    }, 1800);
    return () => clearInterval(id);
  }, []);

  const str = value.toLocaleString("en-US");
  const yesterday = 3188;
  const delta = ((today - yesterday) / (yesterday || 1)) * 100;

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: 999,
            background: t.ok,
            animation: "fcpulse 2s ease-in-out infinite",
          }}
        />
        <span style={{ fontSize: 12, fontWeight: 600, color: t.ink }}>
          Total API requests served
        </span>
      </div>

      <div
        role="img"
        aria-label={`${str} requests`}
        style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 3, marginTop: 14 }}
      >
        {str.split("").map((ch, i, arr) => {
          // index from the right so existing digits keep identity when length grows
          const fromRight = arr.length - 1 - i;
          if (ch === ",") {
            return (
              <span key={`c${fromRight}`} style={{ fontFamily: MONO, fontSize: 26, color: t.muted, alignSelf: "flex-end", paddingBottom: 6 }}>
                ,
              </span>
            );
          }
          const d = Number(ch);
          return (
            <div
              key={`d${fromRight}`}
              style={{
                width: 31,
                height: DIGIT_H,
                overflow: "hidden",
                position: "relative",
                borderRadius: 7,
                background: t.panel,
                border: `1px solid ${t.line}`,
                boxShadow: `inset 0 -1px 0 ${t.line}`,
              }}
            >
              <div
                style={{
                  transform: `translateY(${-d * DIGIT_H}px)`,
                  transition: "transform 0.6s cubic-bezier(.2,.8,.2,1)",
                }}
              >
                {Array.from({ length: 10 }, (_, n) => (
                  <div
                    key={n}
                    style={{
                      height: DIGIT_H,
                      display: "grid",
                      placeItems: "center",
                      fontFamily: MONO,
                      fontSize: 30,
                      fontWeight: 600,
                      fontVariantNumeric: "tabular-nums",
                      color: t.ink,
                    }}
                  >
                    {n}
                  </div>
                ))}
              </div>
              <div
                aria-hidden
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: "50%",
                  height: 1,
                  background: t.line,
                  opacity: 0.9,
                }}
              />
            </div>
          );
        })}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginTop: 16,
          paddingTop: 11,
          borderTop: `1px solid ${t.line}`,
          fontSize: 10.5,
          color: t.muted,
        }}
      >
        <span>
          today{" "}
          <b style={{ color: t.ink2, fontWeight: 550, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{today.toLocaleString()}</b>
        </span>
        <span
          style={{
            marginLeft: "auto",
            fontSize: 11,
            fontWeight: 550,
            color: delta >= 0 ? t.ok : t.bad,
            background: `${delta >= 0 ? t.ok : t.bad}14`,
            padding: "1px 6px",
            borderRadius: 5,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          <Arrow deg={delta >= 0 ? 0 : 180} /> {Math.abs(delta).toFixed(1)}% vs yesterday
        </span>
      </div>

      <style>{`@keyframes fcpulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
    </div>
  );
}
