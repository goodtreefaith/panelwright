"use client";

// Search Queries — single file, no dependencies besides React 18+.
// Copy this file into your app as components/search-queries.tsx and render <SearchQueries />.

import { useState } from "react";

type Accent = { h: number; s: number; v: number };

function kit(theme: "light" | "dark", a: Accent) {
  const A = (l: number, s = a.s * 100) => `hsl(${a.h} ${s}% ${l}%)`;
  const dark = theme === "dark";
  return {
    dark,
    bg: dark ? "#181818" : "#ffffff",
    raised: dark ? "#202020" : "#f6f6f5",
    sunken: dark ? "#141414" : "#fafafa",
    ink: dark ? "#f5f5f4" : "#101010",
    ink2: dark ? "#a3a3a1" : "#4a4a48",
    muted: dark ? "#6f6f6d" : "#8a8a86",
    line: dark ? "rgba(255,255,255,0.075)" : "rgba(0,0,0,0.085)",
    lineStrong: dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.16)",
    accent: A(dark ? 66 : 46),
    accentSoft: A(dark ? 22 : 92),
    accentGlow: `0 0 20px ${A(62)}55`,
    ok: dark ? "#3ddc97" : "#12855a",
    warn: dark ? "#f0b354" : "#a86a10",
    bad: dark ? "#f2705f" : "#bf4132",
  };
}

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const QUERIES = [
  { q: "react dashboard widgets", clicks: 1840, ctr: 8.6, pos: 3.1, move: 1.3 },
  { q: "saas analytics components", clicks: 1120, ctr: 5.9, pos: 4.8, move: -0.2 },
  { q: "oversight widgets", clicks: 980, ctr: 75.4, pos: 1.0, move: 0 },
  { q: "tailwind kpi card", clicks: 410, ctr: 1.8, pos: 7.9, move: 1.4 },
  { q: "react gauge chart", clicks: 360, ctr: 5.6, pos: 5.2, move: -0.8 },
  { q: "notification toast ui", clicks: 210, ctr: 1.4, pos: 11.4, move: -1.3 },
];

function compact(n: number) {
  if (n >= 1000) {
    const v = n / 1000;
    return `${v.toFixed(v >= 10 ? 0 : 1)}k`;
  }
  return n.toLocaleString();
}

function impressions(clicks: number, ctr: number) {
  return Math.round(clicks / ((ctr || 1) / 100));
}

export default function SearchQueries({
  theme = "dark",
  accent = { h: 192, s: 0.67, v: 0.91 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [mode, setMode] = useState<"Clicks" | "Impressions">("Clicks");
  const [q, setQ] = useState("");
  const [onlyOpp, setOnlyOpp] = useState(false);

  const rows = QUERIES.map((row) => ({
    ...row,
    impressions: impressions(row.clicks, row.ctr),
    opp: row.ctr < 3 && row.pos > 5,
  })).filter((row) => {
    const matches = row.q.includes(q.trim().toLowerCase());
    return matches && (!onlyOpp || row.opp);
  });

  const total = rows.reduce((a, row) => a + (mode === "Clicks" ? row.clicks : row.impressions), 0);
  const room = rows.filter((row) => row.opp).length;

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="11" cy="11" r="6" />
          <path d="M16 16l4 4" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Search queries</span>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            gap: 1,
            padding: 2,
            borderRadius: 7,
            background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
            border: `1px solid ${t.line}`,
          }}
        >
          {(["Clicks", "Impressions"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: mode === m ? t.raised : "transparent",
                color: mode === m ? t.ink : t.muted,
                boxShadow: mode === m ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 6, marginTop: 12 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {total.toLocaleString()}
        </span>
        <span style={{ fontSize: 12.5, color: t.ink2 }}>{mode === "Clicks" ? "clicks" : "impressions"}</span>
      </div>
      <div style={{ position: "relative", marginTop: 2, fontSize: 11.5, color: t.muted }}>
        From {rows.length} {rows.length === 1 ? "query" : "queries"} · {room} with room to grow
      </div>

      <div style={{ position: "relative", display: "flex", gap: 8, marginTop: 12 }}>
        <div style={{ position: "relative", flex: 1 }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={t.muted} strokeWidth="2" style={{ position: "absolute", left: 8, top: 8 }} aria-hidden>
            <circle cx="11" cy="11" r="6" />
            <path d="M16 16l4 4" />
          </svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter queries"
            aria-label="Filter queries"
            style={{
              width: "100%",
              boxSizing: "border-box",
              background: t.sunken,
              border: `1px solid ${t.line}`,
              borderRadius: 8,
              padding: "7px 8px 7px 26px",
              color: t.ink,
              font: "inherit",
              fontSize: 11.5,
              outline: "none",
            }}
          />
        </div>
        <button
          type="button"
          aria-pressed={onlyOpp}
          onClick={() => setOnlyOpp((v) => !v)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            borderRadius: 8,
            border: `1px solid ${onlyOpp ? t.accent : t.line}`,
            background: onlyOpp ? t.accentSoft : "transparent",
            color: onlyOpp ? t.accent : t.ink2,
            font: "inherit",
            fontSize: 11,
            padding: "0 8px",
            cursor: "pointer",
          }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />
          </svg>
          Opportunities
        </button>
      </div>

      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 6, marginTop: 10 }}>
        {rows.length === 0 && (
          <div style={{ padding: "16px 8px", textAlign: "center", color: t.muted, fontSize: 12 }}>No queries match.</div>
        )}
        {rows.map((row) => {
          const metric = mode === "Clicks" ? row.clicks : row.impressions;
          const improved = row.move > 0;
          return (
            <div
              key={row.q}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr auto",
                gap: 8,
                padding: "8px 10px",
                borderRadius: 10,
                background: row.opp ? t.accentSoft : t.sunken,
                border: `1px solid ${t.line}`,
              }}
            >
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>{row.q}</div>
                <div style={{ marginTop: 2, fontSize: 10.5, color: t.muted, fontFamily: MONO }}>
                  CTR {row.ctr.toFixed(1)}%
                  <span style={{ marginLeft: 8 }}>
                    Position {row.pos.toFixed(1)}
                    {row.move !== 0 && (
                      <span style={{ color: improved ? t.ok : t.bad }}>
                        {" "}
                        {improved ? "↑" : "↓"} {Math.abs(row.move).toFixed(1)}
                      </span>
                    )}
                  </span>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {row.opp && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill={t.accent} aria-label="Opportunity">
                    <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />
                  </svg>
                )}
                <span style={{ fontFamily: MONO, fontSize: 13, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>
                  {compact(metric)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
