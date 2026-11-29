"use client";

// Job Queue — single file, no dependencies besides React 18+.
// Copy this file into your app as components/job-queue.tsx and render <JobQueue />.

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
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

type Queue = { name: string; running: number; waiting: number; failed: number; workers: number };

const QUEUES: Queue[] = [
  { name: "priority", running: 12, waiting: 34, failed: 1, workers: 16 },
  { name: "default", running: 28, waiting: 412, failed: 7, workers: 32 },
  { name: "bulk", running: 8, waiting: 1860, failed: 23, workers: 8 },
];

const THROUGHPUT: number[] = [212, 224, 218, 240, 256, 248, 262, 280, 271, 296, 288, 304, 311, 298, 322, 336];

export default function JobQueue({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sel, setSel] = useState("default");

  const maxDepth = Math.max(...QUEUES.map((q) => q.running + q.waiting + q.failed)) || 1;
  const last = THROUGHPUT[THROUGHPUT.length - 1];

  return (
    <div
      style={{
        width: 380,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>Job queues</span>
        <span style={{ marginLeft: "auto", display: "flex", gap: 10, fontFamily: MONO, fontSize: 9.5, color: t.muted }}>
          <Legend c={t.accent} l="running" />
          <Legend c={t.line} l="waiting" />
          <Legend c={t.bad} l="failed" />
        </span>
      </div>

      <div style={{ display: "grid", gap: 4, marginTop: 12 }}>
        {QUEUES.map((q) => {
          const total = q.running + q.waiting + q.failed;
          const on = sel === q.name;
          return (
            <button
              key={q.name}
              aria-label={`Select queue ${q.name}`}
              onClick={() => setSel(q.name)}
              style={{
                textAlign: "left",
                border: `1px solid ${on ? t.accent : "transparent"}`,
                background: on ? `${t.accent}0d` : "transparent",
                borderRadius: 9,
                padding: "9px 10px",
                color: "inherit",
                font: "inherit",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontFamily: MONO, fontSize: 11.5, fontWeight: 600 }}>{q.name}</span>
                <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted }}>{q.workers} workers</span>
                <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, fontVariantNumeric: "tabular-nums" }}>
                  {total.toLocaleString("en-US")}
                </span>
              </div>
              <div style={{ display: "flex", height: 6, borderRadius: 999, overflow: "hidden", background: t.panel, marginTop: 7 }}>
                <div style={{ width: `${(total / maxDepth) * (q.running / total) * 100}%`, background: t.accent }} />
                <div style={{ width: `${(total / maxDepth) * (q.waiting / total) * 100}%`, background: t.line }} />
                <div style={{ width: `${(total / maxDepth) * (q.failed / total) * 100}%`, background: t.bad }} />
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 6, fontFamily: MONO, fontSize: 10, fontVariantNumeric: "tabular-nums", color: t.muted }}>
                <span><span style={{ color: t.accent }}>{q.running}</span> running</span>
                <span><span style={{ color: t.ink2 }}>{q.waiting.toLocaleString("en-US")}</span> waiting</span>
                <span><span style={{ color: q.failed > 10 ? t.bad : t.ink2 }}>{q.failed}</span> failed</span>
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${t.line}`, display: "flex", alignItems: "flex-end", gap: 12 }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Throughput</div>
          <div style={{ marginTop: 4, display: "flex", alignItems: "baseline", gap: 4 }}>
            <span style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>{last}</span>
            <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>jobs/min</span>
          </div>
        </div>
        <div style={{ marginLeft: "auto" }}>
          <Spark values={THROUGHPUT} color={t.ok} />
        </div>
      </div>
    </div>
  );
}

function Legend({ c, l }: { c: string; l: string }) {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
      <span style={{ width: 6, height: 6, borderRadius: 2, background: c }} />
      {l}
    </span>
  );
}

function Spark({ values, color }: { values: number[]; color: string }) {
  const w = 150;
  const h = 40;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1 || 1)) * w;
    const y = h - 3 - ((v - min) / (max - min || 1)) * (h - 6);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return (
    <svg width={w} height={h} style={{ display: "block" }}>
      <polyline points={`0,${h} ${pts.join(" ")} ${w},${h}`} fill={color} opacity="0.12" />
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
