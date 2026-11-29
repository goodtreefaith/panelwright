"use client";

// Commit Graph — single file, no dependencies besides React 18+.
// Copy this file into your app as components/commit-graph.tsx and render <CommitGraph />.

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

type Commit = {
  sha: string;
  msg: string;
  author: string;
  time: string;
  lane: 0 | 1 | 2;
  merge?: boolean;
  tag?: string;
};

const COMMITS: Commit[] = [
  { sha: "a3f19c2", msg: "fix: guard empty tool result in agent loop", author: "Mara", time: "2m", lane: 0, tag: "main" },
  { sha: "7d02be1", msg: "feat: stream token counts to the meter", author: "Ken", time: "26m", lane: 0 },
  { sha: "c81aa94", msg: "chore: bump drizzle to 0.44", author: "Ada", time: "1h", lane: 1 },
  { sha: "4e6b70d", msg: "refactor: split router from fallback", author: "Mara", time: "2h", lane: 0 },
  { sha: "b19cc53", msg: "Merge branch 'feat/evals' into main", author: "Ken", time: "3h", lane: 0, merge: true },
  { sha: "9f4d218", msg: "test: cover model fallback path", author: "Ken", time: "3h", lane: 2 },
  { sha: "2ac90fe", msg: "feat: eval scoreboard table", author: "Priya", time: "4h", lane: 2 },
  { sha: "e5b3317", msg: "docs: document the trace format", author: "Ada", time: "5h", lane: 0, tag: "v2.4.0" },
];

const LANE_COLORS = ["#0a6c86", "#1b7f4c", "#9a6200"];

export default function CommitGraph({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<string | null>(null);

  const rowH = 40;
  const laneX = [16, 34, 52];
  const h = COMMITS.length * rowH;

  // build lane paths: simple vertical continuity per lane with connector to main
  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "11px 14px", borderBottom: `1px solid ${t.line}`, background: t.panel }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={t.ink2} strokeWidth="2" strokeLinecap="round">
          <circle cx="6" cy="6" r="2.2" />
          <circle cx="6" cy="18" r="2.2" />
          <circle cx="18" cy="12" r="2.2" />
          <path d="M6 8.2v7.6M8.2 6h4.6a3 3 0 0 1 3 3v1" />
        </svg>
        <span style={{ fontSize: 12, fontWeight: 600 }}>main</span>
        <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 9.5, color: t.muted }}>
          8 commits ahead
        </span>
        <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 9, color: t.ok, display: "flex", alignItems: "center", gap: 4 }}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m20 6-11 11-5-5" />
          </svg>
          checks pass
        </span>
      </div>

      <div style={{ position: "relative", padding: "6px 0" }}>
        <svg width="62" height={h} style={{ position: "absolute", left: 8, top: 6 }} aria-hidden>
          {/* lane 0 continuous */}
          <line x1={laneX[0]} y1={rowH / 2} x2={laneX[0]} y2={h - rowH / 2} stroke={LANE_COLORS[0]} strokeWidth="1.6" opacity="0.45" />
          {/* lane 1 (commit index 2) */}
          <path
            d={`M ${laneX[1]} ${2 * rowH + rowH / 2} C ${laneX[1]} ${2 * rowH + 6}, ${laneX[0]} ${4 * rowH - 4}, ${laneX[0]} ${4 * rowH + rowH / 2}`}
            fill="none"
            stroke={LANE_COLORS[1]}
            strokeWidth="1.6"
            opacity="0.5"
          />
          {/* lane 2 (commits 5,6) */}
          <path
            d={`M ${laneX[2]} ${5 * rowH + rowH / 2} L ${laneX[2]} ${6 * rowH + rowH / 2}`}
            stroke={LANE_COLORS[2]}
            strokeWidth="1.6"
            opacity="0.5"
          />
          <path
            d={`M ${laneX[2]} ${6 * rowH + rowH / 2} C ${laneX[2]} ${7 * rowH}, ${laneX[0]} ${8 * rowH - 6}, ${laneX[0]} ${8 * rowH + rowH / 2}`}
            fill="none"
            stroke={LANE_COLORS[2]}
            strokeWidth="1.6"
            opacity="0.4"
          />
        </svg>

        {COMMITS.map((c) => (
          <div
            key={c.sha}
            onMouseEnter={() => setHover(c.sha)}
            onMouseLeave={() => setHover(null)}
            style={{
              display: "flex",
              alignItems: "center",
              height: rowH,
              paddingLeft: 74,
              paddingRight: 14,
              gap: 8,
              background: hover === c.sha ? t.panel : "transparent",
              transition: "background 0.12s ease",
            }}
          >
            <svg width="10" height="10" viewBox="0 0 10 10" style={{ position: "absolute", left: 8 + laneX[c.lane] - 5, pointerEvents: "none" }} aria-hidden>
              <circle
                cx="5"
                cy="5"
                r={c.merge ? 4 : 3.2}
                fill={c.merge ? t.bg : LANE_COLORS[c.lane]}
                stroke={LANE_COLORS[c.lane]}
                strokeWidth="1.8"
              />
            </svg>

            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  fontSize: 10.8,
                  color: t.ink,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {c.msg}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 1 }}>
                <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 8.8, color: t.muted }}>
                  {c.sha}
                </span>
                <span style={{ fontSize: 8.8, color: t.muted }}>·</span>
                <span style={{ fontSize: 8.8, color: t.muted }}>{c.author}</span>
                <span style={{ fontSize: 8.8, color: t.muted }}>·</span>
                <span style={{ fontSize: 8.8, color: t.muted }}>{c.time} ago</span>
              </div>
            </div>

            {c.tag && (
              <span
                style={{
                  fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
                  fontSize: 8,
                  color: c.tag === "main" ? t.accent : t.ink2,
                  border: `1px solid ${c.tag === "main" ? `${t.accent}55` : t.line}`,
                  background: c.tag === "main" ? `${t.accent}10` : "transparent",
                  borderRadius: 3,
                  padding: "1px 4px",
                  flexShrink: 0,
                }}
              >
                {c.tag}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
