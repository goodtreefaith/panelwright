"use client";

// Bar Race — single file, no dependencies besides React 18+.
// Copy this file into your app as components/bar-race.tsx and render <BarRace />.

import { useEffect, useState } from "react";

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

const MONO = "ui-monospace, monospace";

type Entry = { name: string; color: string; values: number[] }; // values per round

const ROUNDS: string[] = ["Q1", "Q2", "Q3", "Q4"];

const ENTRIES: Entry[] = [
  { name: "Cebu", color: "#4b5bd6", values: [412, 468, 521, 574] },
  { name: "Davao", color: "#3f9aa8", values: [380, 455, 540, 566] },
  { name: "Manila", color: "#7a6fd6", values: [520, 531, 528, 549] },
  { name: "Iloilo", color: "#1f8a5b", values: [214, 262, 318, 401] },
  { name: "Baguio", color: "#b8791a", values: [296, 301, 342, 366] },
  { name: "Zamboanga", color: "#c0453a", values: [188, 214, 241, 289] },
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
            borderRadius: 999,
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
              color: round === i ? "#fff" : t.muted,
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
                {move > 0 ? `▲${move}` : move < 0 ? `▼${Math.abs(move)}` : "–"}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
