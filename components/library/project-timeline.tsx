"use client";

// Project Timeline — single file, no dependencies besides React 18+.
// Copy this file into your app as components/project-timeline.tsx and render <ProjectTimeline />.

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

type Task = { name: string; owner: string; start: number; end: number; done: number; color: string };

// start/end are days from Mar 1 (0-based, 0..27)
const TASKS: Task[] = [
  { name: "Discovery", owner: "MK", start: 0, end: 6, done: 1, color: "#0a6c86" },
  { name: "Design system", owner: "LR", start: 3, end: 12, done: 1, color: "#c2611f" },
  { name: "API v2", owner: "JT", start: 7, end: 19, done: 0.6, color: "#1b7f4c" },
  { name: "Web client", owner: "AS", start: 10, end: 23, done: 0.35, color: "#3f9aa8" },
  { name: "QA & hardening", owner: "PN", start: 18, end: 26, done: 0.05, color: "#9a6200" },
  { name: "Launch", owner: "MK", start: 25, end: 27, done: 0, color: "#b8322a" },
];

const DAYS = 28;
const TODAY = 15;

export default function ProjectTimeline({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);
  const labelW = 86;
  const trackW = 340 - 32 - labelW; // root inner width minus label column

  const dayLabel = (d: number) => `Mar ${d + 1}`;
  const overallDone = TASKS.reduce((a, k) => a + k.done * (k.end - k.start + 1), 0) /
    (TASKS.reduce((a, k) => a + (k.end - k.start + 1), 0) || 1);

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
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Atlas rollout</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
          {Math.round(overallDone * 100)}% complete
        </span>
      </div>

      <div style={{ display: "flex", marginTop: 12, paddingLeft: labelW, fontSize: 9.5, fontFamily: MONO, color: t.muted }}>
        {["Mar 1", "Mar 8", "Mar 15", "Mar 22"].map((l) => (
          <span key={l} style={{ width: trackW / 4 }}>{l}</span>
        ))}
      </div>

      <div style={{ position: "relative", marginTop: 4 }}>
        {/* week gridlines + today marker */}
        <div style={{ position: "absolute", left: labelW, top: 0, bottom: 0, width: trackW, pointerEvents: "none" }}>
          {[0, 7, 14, 21].map((d) => (
            <div key={d} style={{ position: "absolute", left: (d / DAYS) * trackW, top: 0, bottom: 0, borderLeft: `1px dashed ${t.line}` }} />
          ))}
          <div style={{ position: "absolute", left: ((TODAY + 0.5) / DAYS) * trackW, top: -2, bottom: 0, borderLeft: `1.5px solid ${t.accent}` }}>
            <span
              style={{
                position: "absolute",
                top: -2,
                left: -13,
                fontSize: 8.5,
                padding: "1px 4px",
                borderRadius: 3,
                background: t.accent,
                color: "#fff",
                fontFamily: MONO,
                transform: "translateY(-100%)",
              }}
            >
              today
            </span>
          </div>
        </div>

        <div style={{ display: "grid", gap: 6, paddingTop: 8 }}>
          {TASKS.map((k, i) => {
            const left = (k.start / DAYS) * trackW;
            const width = ((k.end - k.start + 1) / DAYS) * trackW;
            const active = hover === i;
            return (
              <div
                key={k.name}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                style={{ display: "flex", alignItems: "center", height: 24, opacity: hover === null || active ? 1 : 0.5, transition: "opacity 0.15s ease" }}
              >
                <div style={{ width: labelW, fontSize: 11, color: t.ink2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", paddingRight: 6 }}>
                  {k.name}
                </div>
                <div style={{ position: "relative", width: trackW, height: 16 }}>
                  <div
                    style={{
                      position: "absolute",
                      left,
                      width,
                      height: 16,
                      borderRadius: 5,
                      background: k.color,
                      opacity: 0.22,
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left,
                      width: Math.max(0, width * k.done),
                      height: 16,
                      borderRadius: 5,
                      background: k.color,
                    }}
                  />
                  <span
                    style={{
                      position: "absolute",
                      left: left + width + 4,
                      top: 2,
                      fontSize: 9,
                      fontFamily: MONO,
                      color: t.muted,
                      whiteSpace: "nowrap",
                      display: left + width + 24 > trackW ? "none" : "block",
                    }}
                  >
                    {k.owner}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ marginTop: 12, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontSize: 10.5, color: t.muted, minHeight: 16, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
        {hover === null
          ? "Hover a bar for dates"
          : `${TASKS[hover].name} · ${dayLabel(TASKS[hover].start)} → ${dayLabel(TASKS[hover].end)} · ${Math.round(TASKS[hover].done * 100)}%`}
      </div>
    </div>
  );
}
