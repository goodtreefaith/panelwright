"use client";

// Peak Hours — single file, no dependencies besides React 18+.
// Copy this file into your app as components/peak-hours.tsx and render <PeakHours />.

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
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Deterministic activity model: two daily humps (10:00 and 15:00) scaled per weekday.
function activity(day: number, hour: number): number {
  const weekday = day < 5 ? 1 : day === 5 ? 0.42 : 0.3;
  const morning = Math.exp(-Math.pow(hour - 10, 2) / 7);
  const afternoon = Math.exp(-Math.pow(hour - 15, 2) / 9) * 0.9;
  const night = Math.exp(-Math.pow(hour - 21, 2) / 10) * (day >= 5 ? 0.55 : 0.25);
  const wobble = 0.92 + ((day * 7 + hour * 3) % 5) * 0.04;
  return Math.round((morning + afternoon + night) * weekday * wobble * 480 + 6);
}

export default function PeakHours({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<[number, number] | null>(null);

  const grid: number[][] = DAYS.map((_, d) => Array.from({ length: 24 }, (_, h) => activity(d, h)));
  const flat = grid.flat();
  const max = Math.max(...flat, 1);

  let peak: [number, number] = [0, 0];
  grid.forEach((row, d) =>
    row.forEach((v, h) => {
      if (v > grid[peak[0]][peak[1]]) peak = [d, h];
    }),
  );

  const focus = hover ?? peak;
  const fv = grid[focus[0]][focus[1]];
  const hh = (h: number) => `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? "a" : "p"}`;
  const hhLong = (h: number) => `${h % 12 === 0 ? 12 : h % 12}:00 ${h < 12 ? "AM" : "PM"}`;

  return (
    <div
      style={{
        width: 360,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Peak hours</div>
        <div style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: MONO }}>events / hour · UTC+8</div>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 7, marginTop: 5 }}>
        <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {DAYS[focus[0]]} {hhLong(focus[1]).replace(":00", "")}
        </span>
        <span style={{ fontSize: 11.5, color: t.muted }}>{hover ? "selected" : "busiest slot"}</span>
      </div>
      <div style={{ fontFamily: MONO, fontSize: 11, color: t.ink2, marginTop: 3, fontVariantNumeric: "tabular-nums" }}>
        {fv.toLocaleString()} events · {((fv / max) * 100).toFixed(0)}% of peak
      </div>

      <div style={{ marginTop: 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: "28px repeat(24, 1fr)", gap: 2, alignItems: "center" }}>
          <span />
          {Array.from({ length: 24 }, (_, h) => (
            <span key={h} style={{ fontSize: 7.5, fontFamily: MONO, color: t.muted, textAlign: "center", overflow: "visible", whiteSpace: "nowrap" }}>
              {h % 6 === 0 ? hh(h) : ""}
            </span>
          ))}
          {DAYS.map((d, di) => (
            <div key={d} style={{ display: "contents" }}>
              <span style={{ fontSize: 9, fontFamily: MONO, color: hover && hover[0] === di ? t.ink : t.muted }}>{d}</span>
              {grid[di].map((v, h) => {
                const k = v / max;
                const isFocus = focus[0] === di && focus[1] === h;
                return (
                  <span
                    key={h}
                    aria-label={`${d} ${hhLong(h)}: ${v} events`}
                    onMouseEnter={() => setHover([di, h])}
                    onMouseLeave={() => setHover(null)}
                    style={{
                      height: 18,
                      borderRadius: 2.5,
                      background: `color-mix(in srgb, ${t.accent} ${Math.round(8 + k * 82)}%, ${t.panel})`,
                      outline: isFocus ? `1.5px solid ${t.ink}` : "none",
                      outlineOffset: 0,
                      cursor: "default",
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 13, paddingTop: 11, borderTop: `1px solid ${t.line}` }}>
        <span style={{ fontSize: 9.5, color: t.muted, fontFamily: MONO }}>quiet</span>
        <div style={{ width: 80, height: 4, borderRadius: 999, background: `linear-gradient(90deg, ${t.panel}, ${t.accent})` }} />
        <span style={{ fontSize: 9.5, color: t.muted, fontFamily: MONO }}>busy</span>
        <span style={{ marginLeft: "auto", fontSize: 10.5, color: t.ink2 }}>
          Weekdays peak <b style={{ color: t.ink }}>10a</b> &amp; <b style={{ color: t.ink }}>3p</b>
        </span>
      </div>
    </div>
  );
}
