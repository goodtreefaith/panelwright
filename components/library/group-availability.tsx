"use client";

// Group Availability — single file, no dependencies besides React 18+.
// Copy this file into your app as components/group-availability.tsx and render <GroupAvailability />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

const DAYS: string[] = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const DATES: string[] = ["2", "3", "4", "5", "6"];

// 1 = free, 0 = busy
const PEOPLE: { name: string; hue: number; free: number[] }[] = [
  { name: "Ava", hue: 340, free: [1, 0, 1, 1, 0] },
  { name: "Ben", hue: 212, free: [1, 1, 1, 0, 0] },
  { name: "Chloe", hue: 150, free: [0, 1, 1, 1, 1] },
  { name: "Dmitri", hue: 36, free: [1, 1, 1, 0, 1] },
  { name: "Esi", hue: 14, free: [1, 0, 1, 1, 1] },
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
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  {free && (
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        ))}

        <span style={{ fontSize: 10.5, color: t.muted, paddingTop: 4 }}>Free</span>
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
            <b style={{ color: t.ink }}>{DAYS[picked]} Dec {DATES[picked]}</b> selected: {counts[picked]} of {PEOPLE.length} can make it.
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
