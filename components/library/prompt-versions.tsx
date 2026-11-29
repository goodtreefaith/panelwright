"use client";

// Prompt Versions — single file, no dependencies besides React 18+.
// Copy this file into your app as components/prompt-versions.tsx and render <PromptVersions />.

import { useState } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f7f6f3", ink: "#141312", ink2: "#4a4741",
    muted: "#8a857c", line: "#e4e0d8", accent: "#4b5bd6", ok: "#1f8a5b",
    warn: "#b8791a", bad: "#c0453a",
  },
  dark: {
    bg: "#171716", panel: "#201f1e", ink: "#f4f2ed", ink2: "#c4c0b8",
    muted: "#8a857c", line: "#2e2c29", accent: "#8b95ff", ok: "#4ecf9a",
    warn: "#e0ac54", bad: "#f07d70",
  },
};

const VERSIONS = [
  {
    v: "v14",
    note: "tighten tool-call instructions",
    author: "Mara",
    time: "2h ago",
    live: true,
    score: 94.2,
    delta: 2.1,
  },
  {
    v: "v13",
    note: "add few-shot for refunds",
    author: "Ken",
    time: "yesterday",
    live: false,
    score: 92.1,
    delta: 4.8,
  },
  {
    v: "v12",
    note: "shorter system preamble",
    author: "Ada",
    time: "3 days ago",
    live: false,
    score: 87.3,
    delta: -1.4,
  },
  {
    v: "v11",
    note: "initial production cut",
    author: "Mara",
    time: "1 week ago",
    live: false,
    score: 88.7,
    delta: 0,
  },
];

export default function PromptVersions({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [selected, setSelected] = useState("v14");

  return (
    <div
      style={{
        width: 348,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Prompt versions</div>
        <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 9.5, color: t.muted }}>
          support-agent
        </span>
        <button
          style={{
            marginLeft: "auto",
            border: `1px solid ${t.line}`,
            background: "transparent",
            color: t.ink2,
            borderRadius: 5,
            padding: "2px 7px",
            fontSize: 9.5,
            fontFamily: "ui-monospace, monospace",
            cursor: "pointer",
          }}
        >
          + new version
        </button>
      </div>

      <div style={{ marginTop: 11, display: "grid", gap: 2 }}>
        {VERSIONS.map((v) => {
          const active = selected === v.v;
          const up = v.delta > 0;
          return (
            <button
              key={v.v}
              onClick={() => setSelected(v.v)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                textAlign: "left",
                padding: "8px 9px",
                borderRadius: 8,
                border: `1px solid ${active ? t.line : "transparent"}`,
                background: active ? t.panel : "transparent",
                cursor: "pointer",
                font: "inherit",
                color: t.ink,
                position: "relative",
              }}
            >
              <span
                style={{
                  fontFamily: "ui-monospace, monospace",
                  fontSize: 9.5,
                  fontWeight: 600,
                  color: v.live ? "#fff" : t.ink2,
                  background: v.live ? t.ok : "transparent",
                  border: v.live ? "none" : `1px solid ${t.line}`,
                  borderRadius: 4,
                  padding: "1px 5px",
                  flexShrink: 0,
                  minWidth: 26,
                  textAlign: "center",
                }}
              >
                {v.v}
              </span>

              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 10.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {v.note}
                </div>
                <div style={{ fontFamily: "ui-monospace, monospace", fontSize: 8.5, color: t.muted, marginTop: 1 }}>
                  {v.author} · {v.time}
                  {v.live ? " · live" : ""}
                </div>
              </div>

              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <div style={{ fontFamily: "ui-monospace, monospace", fontSize: 10.5, fontVariantNumeric: "tabular-nums" }}>
                  {v.score.toFixed(1)}
                  <span style={{ fontSize: 8, color: t.muted }}>%</span>
                </div>
                <div
                  style={{
                    fontFamily: "ui-monospace, monospace",
                    fontSize: 8,
                    color: v.delta === 0 ? t.muted : up ? t.ok : t.bad,
                  }}
                >
                  {v.delta === 0 ? "baseline" : `${up ? "▲" : "▼"}${Math.abs(v.delta).toFixed(1)}`}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 11,
          paddingTop: 10,
          borderTop: `1px solid ${t.line}`,
          display: "flex",
          alignItems: "center",
          gap: 7,
        }}
      >
        <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 9, color: t.muted }}>
          selected {selected}
        </span>
        <span style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          <span
            style={{
              fontFamily: "ui-monospace, monospace",
              fontSize: 9,
              color: t.ink2,
              border: `1px solid ${t.line}`,
              borderRadius: 4,
              padding: "1px 6px",
              cursor: "pointer",
            }}
          >
            diff
          </span>
          <span
            style={{
              fontFamily: "ui-monospace, monospace",
              fontSize: 9,
              color: t.accent,
              border: `1px solid ${t.accent}55`,
              borderRadius: 4,
              padding: "1px 6px",
              cursor: "pointer",
            }}
          >
            promote
          </span>
        </span>
      </div>
    </div>
  );
}
