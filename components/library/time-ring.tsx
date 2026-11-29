"use client";

// Time Ring — single file, no dependencies besides React 18+.
// Copy this file into your app as components/time-ring.tsx and render <TimeRing />.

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

export default function TimeRing({
  theme = "light",
  totalMin = 45,
}: {
  theme?: "light" | "dark";
  totalMin?: number;
}) {
  const t = THEME[theme];
  const [elapsed, setElapsed] = useState(18 * 60 + 24);

  useEffect(() => {
    const id = setInterval(() => setElapsed((e) => (e >= totalMin * 60 ? 0 : e + 1)), 1000);
    return () => clearInterval(id);
  }, [totalMin]);

  const total = totalMin * 60;
  const frac = elapsed / total;
  const size = 168;
  const stroke = 11;
  const rad = (size - stroke) / 2;
  const circ = 2 * Math.PI * rad;
  const remaining = total - elapsed;
  const color = frac > 0.85 ? t.bad : frac > 0.6 ? t.warn : t.accent;

  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");
  const rm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const rs = String(remaining % 60).padStart(2, "0");

  return (
    <div
      style={{
        width: 320,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
        display: "flex",
        gap: 14,
        alignItems: "center",
      }}
    >
      <div style={{ position: "relative", flexShrink: 0 }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={size / 2} cy={size / 2} r={rad} fill="none" stroke={t.panel} strokeWidth={stroke} />
          {/* tick marks */}
          {Array.from({ length: 60 }, (_, i) => {
            const a = (i / 60) * Math.PI * 2;
            const r1 = rad + stroke / 2 + 3;
            const r2 = r1 + (i % 5 === 0 ? 5 : 2.5);
            const cx = size / 2;
            const cy = size / 2;
            return (
              <line
                key={i}
                x1={cx + Math.cos(a) * r1}
                y1={cy + Math.sin(a) * r1}
                x2={cx + Math.cos(a) * r2}
                y2={cy + Math.sin(a) * r2}
                stroke={t.line}
                strokeWidth="1"
              />
            );
          })}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={rad}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${circ * frac} ${circ}`}
            style={{ transition: "stroke-dasharray 1s linear, stroke 0.3s ease" }}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            textAlign: "center",
          }}
        >
          <div>
            <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", lineHeight: 1.1 }}>
              {mm}:{ss}
            </div>
            <div style={{ fontSize: 9, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', letterSpacing: "0.08em", textTransform: "uppercase" }}>
              elapsed
            </div>
          </div>
        </div>
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.12em", color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          Focus block
        </div>
        <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>Deep work</div>

        <div style={{ marginTop: 12, display: "grid", gap: 6 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5 }}>
            <span style={{ color: t.muted }}>Remaining</span>
            <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.ink2 }}>
              {rm}:{rs}
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5 }}>
            <span style={{ color: t.muted }}>Session</span>
            <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.ink2 }}>{totalMin} min</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5 }}>
            <span style={{ color: t.muted }}>Completions</span>
            <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.ink2 }}>3 today</span>
          </div>
        </div>

        <div style={{ marginTop: 12, height: 3, borderRadius: 999, background: t.panel, overflow: "hidden" }}>
          <div style={{ width: `${frac * 100}%`, height: "100%", background: color, transition: "width 1s linear" }} />
        </div>
      </div>
    </div>
  );
}
