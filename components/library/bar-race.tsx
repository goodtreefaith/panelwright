"use client";

// Bar Race — single file, no dependencies besides React 18+.
// Copy this file into your app as components/bar-race.tsx and render <BarRace />.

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

type Entry = { name: string; color: string; values: number[] }; // values per round

const ROUNDS: string[] = ["Q1", "Q2", "Q3", "Q4"];

const ENTRIES: Entry[] = [
  { name: "Cebu", color: "#0a6c86", values: [412, 468, 521, 574] },
  { name: "Davao", color: "#3f9aa8", values: [380, 455, 540, 566] },
  { name: "Manila", color: "#c2611f", values: [520, 531, 528, 549] },
  { name: "Iloilo", color: "#1b7f4c", values: [214, 262, 318, 401] },
  { name: "Baguio", color: "#9a6200", values: [296, 301, 342, 366] },
  { name: "Zamboanga", color: "#b8322a", values: [188, 214, 241, 289] },
];

const ROW_H = 30;

function rankAt(round: number): Record<string, number> {
  const sorted = [...ENTRIES].sort((a, b) => b.values[round] - a.values[round]);
  const out: Record<string, number> = {};
  sorted.forEach((e, i) => (out[e.name] = i));
  return out;
}

export default function BarRace({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [round, setRound] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setRound((r) => (r + 1) % ROUNDS.length), 1600);
    return () => clearInterval(id);
  }, [playing]);

  const ranks = rankAt(round);
  const prevRanks = round === 0 ? ranks : rankAt(round - 1);
  const max = Math.max(...ENTRIES.map((e) => e.values[round]), 1);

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
      <div style={{ display: "flex", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600 }}>Branch enrollments</div>
          <div style={{ fontSize: 10.5, color: t.muted, marginTop: 1 }}>Ranked by students enrolled</div>
        </div>
        <button
          aria-label={playing ? "Pause race" : "Play race"}
          onClick={() => setPlaying((p) => !p)}
          style={{
            marginLeft: "auto",
            width: 28,
            height: 28,
            borderRadius: 8,
            border: `1px solid ${t.line}`,
            background: t.panel,
            cursor: "pointer",
            display: "grid",
            placeItems: "center",
            color: t.ink,
          }}
        >
          <svg width="10" height="10" viewBox="0 0 10 10">
            {playing ? (
              <g fill="currentColor"><rect x="1.5" y="1" width="2.4" height="8" rx="0.8" /><rect x="6.1" y="1" width="2.4" height="8" rx="0.8" /></g>
            ) : (
              <path d="M2 1 L9 5 L2 9 Z" fill="currentColor" />
            )}
          </svg>
        </button>
      </div>

      <div style={{ display: "flex", gap: 4, marginTop: 12 }}>
        {ROUNDS.map((r, i) => (
          <button
            key={r}
            aria-label={`Show ${r}`}
            onClick={() => {
              setRound(i);
              setPlaying(false);
            }}
            style={{
              flex: 1,
              padding: "4px 0",
              borderRadius: 6,
              fontSize: 10,
              fontFamily: MONO,
              cursor: "pointer",
              border: `1px solid ${round === i ? t.accent : t.line}`,
              background: round === i ? t.accent : "transparent",
              color: round === i ? t.bg : t.muted,
            }}
          >
            {r}
          </button>
        ))}
      </div>

      <div style={{ position: "relative", height: ENTRIES.length * ROW_H, marginTop: 14 }}>
        {ENTRIES.map((e) => {
          const rank = ranks[e.name];
          const move = prevRanks[e.name] - rank; // positive = moved up
          const v = e.values[round];
          return (
            <div
              key={e.name}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 0,
                height: ROW_H - 6,
                transform: `translateY(${rank * ROW_H}px)`,
                transition: "transform 0.6s cubic-bezier(.3,.8,.3,1)",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span style={{ width: 14, fontFamily: MONO, fontSize: 10.5, color: t.muted, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                {rank + 1}
              </span>
              <span style={{ width: 62, fontSize: 11.5, color: t.ink2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.name}</span>
              <div style={{ flex: 1, height: 16, background: t.panel, borderRadius: 4, overflow: "hidden" }}>
                <div style={{ width: `${(v / max) * 100}%`, height: "100%", background: e.color, borderRadius: 4, transition: "width 0.6s cubic-bezier(.3,.8,.3,1)" }} />
              </div>
              <span style={{ width: 30, fontFamily: MONO, fontSize: 11, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{v}</span>
              <span
                style={{
                  width: 24,
                  fontFamily: MONO,
                  fontSize: 9.5,
                  color: move > 0 ? t.ok : move < 0 ? t.bad : t.muted,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {move === 0 ? (
                  "–"
                ) : (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
                    <svg width="7" height="7" viewBox="0 0 8 8" aria-hidden="true">
                      <path d={move > 0 ? "M4 1 L7.5 7 H0.5 Z" : "M4 7 L7.5 1 H0.5 Z"} fill="currentColor" />
                    </svg>
                    {Math.abs(move)}
                  </span>
                )}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
