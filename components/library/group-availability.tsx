"use client";

// Group Availability — single file, no dependencies besides React 18+.
// Copy this file into your app as components/group-availability.tsx and render <GroupAvailability />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = "ui-monospace, monospace";

const DAYS: string[] = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const DATES: string[] = ["2", "3", "4", "5", "6"];

// 1 = free, 0 = busy
const PEOPLE: { name: string; hue: number; free: number[] }[] = [
  { name: "Ava", hue: 328, free: [1, 0, 1, 1, 0] },
  { name: "Ben", hue: 212, free: [1, 1, 1, 0, 0] },
  { name: "Chloe", hue: 150, free: [0, 1, 1, 1, 1] },
  { name: "Dmitri", hue: 36, free: [1, 1, 1, 0, 1] },
  { name: "Esi", hue: 268, free: [1, 0, 1, 1, 1] },
];

export default function GroupAvailability({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [grid, setGrid] = useState<number[][]>(PEOPLE.map((p) => p.free));
  const [picked, setPicked] = useState<number | null>(null);

  const counts = DAYS.map((_, d) => grid.reduce((n, row) => n + row[d], 0));
  const best = Math.max(...counts);
  const bestDays = counts.map((c, i) => (c === best ? i : -1)).filter((i) => i >= 0);

  const toggle = (r: number, d: number) =>
    setGrid((g) => g.map((row, ri) => (ri === r ? row.map((v, di) => (di === d ? (v ? 0 : 1) : v)) : row)));

  const cols = "46px repeat(5, 1fr)";

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12.5, fontWeight: 600 }}>Pick a day for retro</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, fontFamily: MONO, color: t.muted }}>Dec 2 – 6</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: cols, gap: 4, marginTop: 12, alignItems: "center" }}>
        <span />
        {DAYS.map((d, i) => (
          <div key={d} style={{ textAlign: "center" }}>
            <div style={{ fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: MONO, color: picked === i ? t.accent : t.muted }}>{d}</div>
            <div style={{ fontSize: 11, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: t.ink2 }}>{DATES[i]}</div>
          </div>
        ))}

        {PEOPLE.map((p, r) => (
          <div key={p.name} style={{ display: "contents" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <span style={{ width: 16, height: 16, borderRadius: 999, background: `hsl(${p.hue} 48% 52%)`, color: "#fff", fontSize: 8, fontWeight: 700, display: "grid", placeItems: "center", flexShrink: 0 }}>{p.name[0]}</span>
              <span style={{ fontSize: 10.5, color: t.ink2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</span>
            </div>
            {DAYS.map((d, di) => {
              const free = grid[r][di] === 1;
              return (
                <button
                  key={d}
                  role="switch"
                  aria-checked={free}
                  aria-label={`${p.name} is ${free ? "free" : "busy"} on ${d}`}
                  onClick={() => toggle(r, di)}
                  style={{
                    height: 24,
                    borderRadius: 5,
                    border: `1px solid ${free ? `${t.ok}55` : t.line}`,
                    background: free ? `${t.ok}26` : t.panel,
                    color: free ? t.ok : t.muted,
                    fontSize: 10,
                    cursor: "pointer",
                    padding: 0,
                    outline: picked === di ? `1.5px solid ${t.accent}55` : "none",
                    transition: "background .12s ease",
                  }}
                >
                  {free ? "✓" : ""}
                </button>
              );
            })}
          </div>
        ))}

        <span style={{ fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: MONO, color: t.muted, paddingTop: 4 }}>free</span>
        {counts.map((c, i) => {
          const top = c === best;
          return (
            <button
              key={DAYS[i]}
              aria-label={`Pick ${DAYS[i]}`}
              onClick={() => setPicked(i)}
              style={{
                marginTop: 4,
                height: 24,
                borderRadius: 5,
                border: `1px solid ${picked === i ? t.accent : top ? t.ink : t.line}`,
                background: picked === i ? `${t.accent}14` : top ? t.ink : "transparent",
                color: picked === i ? t.accent : top ? t.bg : t.ink2,
                fontSize: 10.5,
                fontWeight: 600,
                fontFamily: MONO,
                fontVariantNumeric: "tabular-nums",
                cursor: "pointer",
                padding: 0,
              }}
            >
              {c}/{PEOPLE.length}
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 13, paddingTop: 11, borderTop: `1px solid ${t.line}`, fontSize: 11, color: t.ink2, lineHeight: 1.5 }}>
        {picked !== null ? (
          <>
            <b style={{ color: t.ink }}>{DAYS[picked]} Dec {DATES[picked]}</b> selected · {counts[picked]} of {PEOPLE.length} can make it.
          </>
        ) : (
          <>
            Best: <b style={{ color: t.ink }}>{bestDays.map((i) => DAYS[i]).join(" or ")}</b> with {best} of {PEOPLE.length} free.
          </>
        )}
      </div>
    </div>
  );
}
