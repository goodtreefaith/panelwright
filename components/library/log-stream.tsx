"use client";

// Log Stream — single file, no dependencies besides React 18+.
// Copy this file into your app as components/log-stream.tsx and render <LogStream />.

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

type Level = "info" | "warn" | "error" | "debug";

const SCRIPT: [Level, string, string][] = [
  ["info", "gateway", "request accepted route=/v1/chat model=sonnet-4.5"],
  ["debug", "router", "cache hit key=prompt:9f2a ttl=312s"],
  ["info", "worker-2", "streaming response 128 tokens in 412ms"],
  ["warn", "rate-limit", "org_8842 approaching quota 92% of 50k rpm"],
  ["info", "worker-1", "embedding batch size=64 dims=1536"],
  ["error", "db-pool", "connection reset by peer, retrying (1/3)"],
  ["info", "db-pool", "connection re-established after 84ms"],
  ["debug", "cache", "evicting 214 stale entries lru"],
  ["info", "billing", "metered 4,812 tokens org_1204"],
  ["warn", "gateway", "upstream p99 latency 1840ms exceeds 1200ms"],
  ["info", "worker-3", "tool call web_search completed in 902ms"],
  ["info", "gateway", "request accepted route=/v1/embeddings"],
  ["debug", "router", "fallback model selected gpt-4o-mini"],
  ["info", "worker-2", "streaming response 64 tokens in 288ms"],
  ["error", "webhook", "delivery failed endpoint=acme.io hook 504"],
  ["info", "webhook", "queued for retry in 30s attempt=2"],
];

const levelColor = (t: (typeof THEME)["light"], l: Level) =>
  l === "error" ? t.bad : l === "warn" ? t.warn : l === "debug" ? t.muted : t.accent;

export default function LogStream({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [count, setCount] = useState(7);
  const [paused, setPaused] = useState(false);
  const [filter, setFilter] = useState<"all" | Level>("all");
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setCount((c) => (c >= SCRIPT.length ? 7 : c + 1)), 1500);
    return () => clearInterval(id);
  }, [paused]);

  useEffect(() => {
    if (boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight;
  }, [count]);

  const visible = SCRIPT.slice(0, count).filter((r) => filter === "all" || r[0] === filter);

  return (
    <div
      style={{
        width: 380,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "10px 12px",
          borderBottom: `1px solid ${t.line}`,
          background: t.panel,
        }}
      >
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: 999,
            background: paused ? t.muted : t.ok,
            boxShadow: paused ? "none" : `0 0 0 3px ${t.ok}22`,
            animation: paused ? "none" : "lp 1.8s ease-in-out infinite",
          }}
        />
        <span style={{ fontSize: 12, fontWeight: 600 }}>logs</span>
        <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10, color: t.muted }}>
          {paused ? "paused" : "streaming"}
        </span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 3 }}>
          {(["all", "warn", "error"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                border: `1px solid ${filter === f ? t.ink : t.line}`,
                background: filter === f ? t.ink : "transparent",
                color: filter === f ? t.bg : t.muted,
                borderRadius: 5,
                fontSize: 9.5,
                padding: "2px 6px",
                fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
                cursor: "pointer",
              }}
            >
              {f}
            </button>
          ))}
          <button
            onClick={() => setPaused((p) => !p)}
            style={{
              border: `1px solid ${t.line}`,
              background: "transparent",
              color: t.ink2,
              borderRadius: 5,
              fontSize: 9.5,
              padding: "2px 6px",
              fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
              cursor: "pointer",
            }}
          >
            {paused ? "play" : "pause"}
          </button>
        </div>
      </div>

      <div
        ref={boxRef}
        style={{
          height: 196,
          overflow: "auto",
          padding: "8px 12px",
          fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
          fontSize: 10.2,
          lineHeight: 1.85,
        }}
      >
        {visible.map(([level, scope, msg], i) => (
          <div key={i} style={{ display: "flex", gap: 7, whiteSpace: "nowrap", overflow: "hidden" }}>
            <span style={{ color: t.muted, flexShrink: 0 }}>
              {String(13 + Math.floor(i / 6)).padStart(2, "0")}:{String(2 + i * 3).padStart(2, "0")}:0{i % 10}
            </span>
            <span
              style={{
                color: levelColor(t, level),
                width: 34,
                flexShrink: 0,
                textTransform: "uppercase",
                fontSize: 9,
                paddingTop: 1,
              }}
            >
              {level}
            </span>
            <span style={{ color: t.ink2, flexShrink: 0 }}>{scope}</span>
            <span style={{ color: t.muted, overflow: "hidden", textOverflow: "ellipsis" }}>
              {msg}
            </span>
          </div>
        ))}
        {visible.length === 0 && (
          <div style={{ color: t.muted }}>no {filter} lines</div>
        )}
      </div>

      <style>{`@keyframes lp{0%,100%{opacity:1}50%{opacity:.35}}`}</style>
    </div>
  );
}
