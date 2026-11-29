"use client";

// CI Matrix — single file, no dependencies besides React 18+.
// Copy this file into your app as components/ci-matrix.tsx and render <CiMatrix />.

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

type Cell = "pass" | "fail" | "run" | "skip";

const RUNNERS = ["ubuntu", "macos", "windows"];
const VERSIONS = ["18", "20", "22", "24"];

const CELLS: Record<string, Cell> = {
  "ubuntu-18": "pass",
  "ubuntu-20": "pass",
  "ubuntu-22": "pass",
  "ubuntu-24": "run",
  "macos-18": "pass",
  "macos-20": "pass",
  "macos-22": "pass",
  "macos-24": "skip",
  "windows-18": "pass",
  "windows-20": "fail",
  "windows-22": "pass",
  "windows-24": "skip",
};

const DURATIONS: Record<string, string> = {
  "ubuntu-18": "2m 14s",
  "ubuntu-20": "2m 08s",
  "ubuntu-22": "1m 56s",
  "ubuntu-24": "0m 41s",
  "macos-18": "3m 02s",
  "macos-20": "2m 58s",
  "macos-22": "3m 11s",
  "windows-18": "4m 20s",
  "windows-20": "1m 12s",
  "windows-22": "4m 05s",
};

const glyph: Record<Cell, string> = { pass: "✓", fail: "✕", run: "◐", skip: "—" };

export default function CiMatrix({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<string | null>(null);

  const color = (c: Cell) =>
    c === "pass" ? t.ok : c === "fail" ? t.bad : c === "run" ? t.accent : t.muted;

  const total = Object.keys(CELLS).length;
  const passed = Object.values(CELLS).filter((c) => c === "pass").length;
  const failed = Object.values(CELLS).filter((c) => c === "fail").length;

  return (
    <div
      style={{
        width: 352,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Test matrix</div>
        <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 9.5, color: t.muted }}>
          push · a3f19c2
        </span>
        <span
          style={{
            marginLeft: "auto",
            fontFamily: "ui-monospace, monospace",
            fontSize: 9,
            color: failed ? t.bad : t.ok,
            border: `1px solid ${failed ? `${t.bad}55` : `${t.ok}55`}`,
            background: failed ? `${t.bad}10` : `${t.ok}10`,
            borderRadius: 4,
            padding: "1px 5px",
          }}
        >
          {failed ? `${failed} failed` : "all green"}
        </span>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "62px repeat(4, 1fr)",
          gap: 4,
          marginTop: 14,
          fontSize: 9,
        }}
      >
        <div />
        {VERSIONS.map((v) => (
          <div
            key={v}
            style={{
              textAlign: "center",
              fontFamily: "ui-monospace, monospace",
              color: t.muted,
              paddingBottom: 2,
            }}
          >
            node {v}
          </div>
        ))}

        {RUNNERS.map((r) => (
          <RowKey key={r}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                fontFamily: "ui-monospace, monospace",
                fontSize: 9,
                color: t.ink2,
              }}
            >
              {r}
            </div>
            {VERSIONS.map((v) => {
              const id = `${r}-${v}`;
              const c = CELLS[id];
              const active = hover === id;
              return (
                <div
                  key={id}
                  onMouseEnter={() => setHover(id)}
                  onMouseLeave={() => setHover(null)}
                  title={`${r} · node ${v}${DURATIONS[id] ? ` · ${DURATIONS[id]}` : ""}`}
                  style={{
                    height: 30,
                    borderRadius: 5,
                    display: "grid",
                    placeItems: "center",
                    gridAutoFlow: "column",
                    gap: 2,
                    border: `1px solid ${active ? color(c) : t.line}`,
                    background: c === "skip" ? "transparent" : `${color(c)}14`,
                    color: color(c),
                    fontFamily: "ui-monospace, monospace",
                    fontSize: 10.5,
                    fontWeight: 600,
                    cursor: "default",
                    opacity: c === "skip" ? 0.5 : 1,
                    transition: "border-color 0.12s ease",
                    position: "relative",
                  }}
                >
                  <span>{glyph[c]}</span>
                  {active && DURATIONS[id] && (
                    <span style={{ fontSize: 7.5, opacity: 0.75, fontWeight: 400 }}>
                      {DURATIONS[id]}
                    </span>
                  )}
                  {c === "run" && (
                    <span
                      style={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: 5,
                        border: `1px solid ${t.accent}`,
                        animation: "cm 1.4s ease-in-out infinite",
                      }}
                    />
                  )}
                </div>
              );
            })}
          </RowKey>
        ))}
      </div>

      <div
        style={{
          marginTop: 13,
          paddingTop: 10,
          borderTop: `1px solid ${t.line}`,
          display: "flex",
          gap: 12,
          fontFamily: "ui-monospace, monospace",
          fontSize: 9,
          color: t.muted,
        }}
      >
        <span style={{ color: t.ok }}>✓ {passed} passed</span>
        <span style={{ color: t.bad }}>✕ {failed} failed</span>
        <span style={{ color: t.muted }}>— 3 skipped</span>
        <span style={{ marginLeft: "auto" }}>{total} jobs</span>
      </div>

      <style>{`@keyframes cm{0%,100%{opacity:.25}50%{opacity:.9}}`}</style>
    </div>
  );
}

function RowKey({ children }: { children: React.ReactNode }) {
  return <div style={{ display: "contents" }}>{children}</div>;
}
