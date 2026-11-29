"use client";

// Commit Graph — single file, no dependencies besides React 18+.
// Copy this file into your app as components/commit-graph.tsx and render <CommitGraph />.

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

type Commit = {
  title: string;
  time: string;
  ago: string;
  lane: number;
  branch: "main" | "feat/podium" | "fix/tooltip";
  author: string;
  initial: string;
  hash: string;
  add: number;
  del: number;
  parents: number[];
  tags?: string[];
};

const COMMITS: Commit[] = [
  { title: "Merge feat/podium…", time: "12m", ago: "12m ago", lane: 0, branch: "main", author: "Noah", initial: "N", hash: "c4e91aa", add: 2, del: 1, parents: [1, 2], tags: ["HEAD", "v2.8.1"] },
  { title: "Add crown animation", time: "40m", ago: "40m ago", lane: 1, branch: "feat/podium", author: "Maya", initial: "M", hash: "b7d0f13", add: 38, del: 4, parents: [4] },
  { title: "Merge fix/tooltip", time: "1h", ago: "1h ago", lane: 0, branch: "main", author: "Noah", initial: "N", hash: "91ab330", add: 6, del: 2, parents: [3, 6] },
  { title: "Clamp tooltip to chart", time: "2h", ago: "2h ago", lane: 2, branch: "fix/tooltip", author: "Ivo", initial: "I", hash: "77c1e0d", add: 14, del: 9, parents: [5] },
  { title: "Tilted podium layout", time: "3h", ago: "3h ago", lane: 1, branch: "feat/podium", author: "Maya", initial: "M", hash: "e21aa90", add: 22, del: 6, parents: [7] },
  { title: "Start tooltip fix", time: "4h", ago: "4h ago", lane: 2, branch: "fix/tooltip", author: "Ivo", initial: "I", hash: "0ac88b1", add: 4, del: 0, parents: [6] },
  { title: "Bump dependencies", time: "5h", ago: "5h ago", lane: 0, branch: "main", author: "Noah", initial: "N", hash: "55d0192", add: 11, del: 11, parents: [8], tags: ["v2.8.0"] },
  { title: "Start podium branch", time: "6h", ago: "6h ago", lane: 1, branch: "feat/podium", author: "Maya", initial: "M", hash: "ab3310e", add: 1, del: 0, parents: [8] },
  { title: "Release notes", time: "1d", ago: "1d ago", lane: 0, branch: "main", author: "Noah", initial: "N", hash: "d09e441", add: 18, del: 3, parents: [] },
];

const LANE_X = [16, 34, 52];
const ROW = 26;

export default function CommitGraph({
  theme = "dark",
  accent = { h: 340, s: 0.69, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [sel, setSel] = useState(1);
  const [branch, setBranch] = useState<"all" | Commit["branch"]>("all");
  const current = COMMITS[sel] ?? COMMITS[0];
  const h = 12 + COMMITS.length * ROW;

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 15,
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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% 110%, ${t.accent}18, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="6" cy="6" r="2.2" />
          <circle cx="18" cy="12" r="2.2" />
          <circle cx="8" cy="18" r="2.2" />
          <path d="M8 7.5c6 0 6 3 8 4.5M8 16.5c4 0 6-2 8-4" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>History</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>9 COMMITS</span>
      </div>

      <div style={{ position: "relative", marginTop: 8, display: "flex", gap: 6 }}>
        {(["main", "feat/podium", "fix/tooltip"] as const).map((b) => {
          const on = branch === b;
          return (
            <button
              key={b}
              type="button"
              onClick={() => setBranch(branch === b ? "all" : b)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                border: `1px solid ${on ? t.accent : t.line}`,
                background: on ? t.accentSoft : "transparent",
                color: t.ink2,
                borderRadius: 999,
                padding: "2px 8px 2px 6px",
                font: "inherit",
                fontSize: 10.5,
                cursor: "pointer",
              }}
            >
              <span style={{ width: 7, height: 7, borderRadius: 99, background: b === "main" ? t.accent : "transparent", border: `1.5px solid ${t.accent}`, boxShadow: b === "main" ? t.accentGlow : "none" }} />
              {b}
            </button>
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 8 }}>
        <svg width="68" height={h} style={{ position: "absolute", left: 0, top: 0 }} aria-hidden>
          {COMMITS.map((c, i) =>
            c.parents.map((p) => {
              const parent = COMMITS[p];
              if (!parent) return null;
              const x1 = LANE_X[c.lane] ?? 16;
              const x2 = LANE_X[parent.lane] ?? 16;
              const y1 = 14 + i * ROW;
              const y2 = 14 + p * ROW;
              const dim = branch !== "all" && c.branch !== branch && parent.branch !== branch;
              const d = x1 === x2
                ? `M ${x1} ${y1} L ${x2} ${y2}`
                : `M ${x1} ${y1} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2}`;
              return <path key={`${i}-${p}`} d={d} fill="none" stroke={t.accent} strokeWidth="1.6" opacity={dim ? 0.15 : 0.8} />;
            }),
          )}
          {COMMITS.map((c, i) => {
            const x = LANE_X[c.lane] ?? 16;
            const y = 14 + i * ROW;
            const dim = branch !== "all" && c.branch !== branch;
            const hot = i === sel;
            return (
              <g key={c.hash} opacity={dim ? 0.25 : 1}>
                {hot && <circle cx={x} cy={y} r="7" fill="none" stroke={t.accent} strokeWidth="1" opacity="0.7" />}
                <circle cx={x} cy={y} r="3.4" fill={c.branch === "main" || hot ? t.accent : t.bg} stroke={t.accent} strokeWidth="1.6" style={{ filter: hot ? `drop-shadow(0 0 4px ${t.accent})` : undefined }} />
              </g>
            );
          })}
        </svg>

        {COMMITS.map((c, i) => {
          const dim = branch !== "all" && c.branch !== branch;
          const on = i === sel;
          return (
            <button
              key={c.hash}
              type="button"
              onClick={() => setSel(i)}
              style={{
                width: "100%",
                height: ROW,
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "0 4px 0 72px",
                border: 0,
                borderRadius: 6,
                background: on ? (t.dark ? "rgba(255,255,255,0.04)" : t.raised) : "transparent",
                color: t.ink,
                font: "inherit",
                cursor: "pointer",
                opacity: dim ? 0.35 : 1,
                textAlign: "left",
              }}
            >
              <span style={{ fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 }}>{c.title}</span>
              {c.tags?.map((tag) => (
                <span
                  key={tag}
                  style={{
                    fontFamily: MONO,
                    fontSize: 9,
                    borderRadius: 999,
                    padding: "1px 5px",
                    background: tag === "HEAD" ? t.accent : "transparent",
                    color: tag === "HEAD" ? (t.dark ? "#2a1018" : "#fff") : t.ink2,
                    border: tag === "HEAD" ? "none" : `1px solid ${t.lineStrong}`,
                    boxShadow: tag === "HEAD" ? t.accentGlow : "none",
                  }}
                >
                  {tag}
                </span>
              ))}
              <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted }}>{c.time}</span>
            </button>
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 8, display: "flex", alignItems: "center", gap: 8, padding: "8px 8px", borderRadius: 12, background: t.sunken, border: `1px solid ${t.line}` }}>
        <span style={{ width: 22, height: 22, borderRadius: 99, background: t.accent, color: t.dark ? "#2a1018" : "#fff", display: "grid", placeItems: "center", fontSize: 11, fontWeight: 700, boxShadow: t.accentGlow }}>
          {current.initial}
        </span>
        <span style={{ minWidth: 0 }}>
          <span style={{ display: "block", fontSize: 12, fontWeight: 620 }}>{current.title}</span>
          <span style={{ display: "block", fontSize: 10.5, color: t.muted }}>
            {current.author} · {current.ago} · {current.branch}
          </span>
        </span>
        <span style={{ marginLeft: "auto", textAlign: "right" }}>
          <span style={{ display: "block", fontFamily: MONO, fontSize: 10, color: t.ink2, border: `1px solid ${t.line}`, borderRadius: 6, padding: "2px 6px" }}>#{current.hash}</span>
          <span style={{ display: "block", marginTop: 3, fontFamily: MONO, fontSize: 10 }}>
            <b style={{ color: t.ok, fontWeight: 600 }}>+{current.add}</b>{" "}
            <b style={{ color: t.bad, fontWeight: 600 }}>−{current.del}</b>
          </span>
        </span>
      </div>
    </div>
  );
}
