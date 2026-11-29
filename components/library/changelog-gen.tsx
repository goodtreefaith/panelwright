"use client";

// Changelog — single file, no dependencies besides React 18+.
// Copy this file into your app as components/changelog-gen.tsx and render <ChangelogGen />.

import { useState, type CSSProperties } from "react";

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

type Kind = "feat" | "fix" | "perf" | "chore";
type Commit = { id: string; kind: Kind; hash: string; title: string; note: string; group: string };

const COMMITS: Commit[] = [
  { id: "a", kind: "feat", hash: "a91f2c", title: "add streaming responses to chat widget", note: "Replies now appear word by word as they are written", group: "Features" },
  { id: "b", kind: "feat", hash: "7c03be", title: "dark mode for embeds", note: "Embedded charts now match your dark theme", group: "Features" },
  { id: "c", kind: "fix", hash: "4e88d1", title: "csv export drops last row", note: "CSV exports no longer miss the final row", group: "Fixes" },
  { id: "d", kind: "perf", hash: "b2f7a0", title: "memoize dashboard queries", note: "Dashboards load noticeably faster", group: "Performance" },
  { id: "e", kind: "fix", hash: "19dd4e", title: "safari date picker overflow", note: "The date picker fits on screen in Safari", group: "Fixes" },
  { id: "f", kind: "chore", hash: "e0c6f3", title: "bump eslint to v9", note: "Tooling: eslint 9", group: "Chores" },
];

const MODES = ["Friendly", "Technical"] as const;

export default function ChangelogGen({
  theme = "dark",
  accent = { h: 258, s: 0.62, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [mode, setMode] = useState<(typeof MODES)[number]>("Friendly");
  const [on, setOn] = useState<Record<string, boolean>>({ a: true, b: true, c: true, d: true, e: true, f: false });
  const [copied, setCopied] = useState(false);
  const [published, setPublished] = useState(false);
  const picked = COMMITS.filter((c) => on[c.id]);
  const groups = ["Features", "Fixes", "Performance", "Chores"].filter((g) => picked.some((c) => c.group === g));

  const markdown = [
    "## v4.3.0",
    "",
    ...groups.flatMap((g) => [
      `### ${g}`,
      ...picked.filter((c) => c.group === g).map((c) => (mode === "Friendly" ? `- ${c.note}` : `- ${c.kind}: ${c.title} (${c.hash})`)),
      "",
    ]),
  ].join("\n");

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <rect x="4" y="5" width="16" height="15" rx="2" />
          <path d="M8 3v4M16 3v4M4 10h16" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Release notes</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
          {MODES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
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

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 26, fontWeight: 640, letterSpacing: "-0.03em" }}>v4.3.0</span>
        <span style={{ fontSize: 11, color: t.ink2 }}>minor · new features from v4.2.1</span>
      </div>
      <div style={{ position: "relative", marginTop: 8, fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
        {picked.length} OF {COMMITS.length} COMMITS
      </div>

      <div style={{ position: "relative", marginTop: 6, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <div>
          {COMMITS.map((c) => (
            <label key={c.id} style={{ display: "grid", gridTemplateColumns: "14px 1fr", gap: 6, padding: "5px 0", borderTop: `1px solid ${t.line}`, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={!!on[c.id]}
                onChange={() => setOn((s) => ({ ...s, [c.id]: !s[c.id] }))}
                style={{ accentColor: t.accent, marginTop: 2 }}
              />
              <span>
                <span style={{ fontFamily: MONO, fontSize: 10, color: on[c.id] ? t.accent : t.muted }}>
                  {c.kind} {c.hash}
                </span>
                <span style={{ display: "block", fontSize: 11, color: on[c.id] ? t.ink : t.muted, lineHeight: 1.3 }}>{c.title}</span>
              </span>
            </label>
          ))}
        </div>
        <div style={{ background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 12, padding: 10 }}>
          <div style={{ fontSize: 12, fontWeight: 650 }}>v4.3.0</div>
          {groups.length === 0 && <div style={{ marginTop: 8, fontSize: 11, color: t.muted }}>Nothing selected.</div>}
          {groups.map((g) => (
            <div key={g} style={{ marginTop: 8 }}>
              <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>{g.toUpperCase()}</div>
              {picked
                .filter((c) => c.group === g)
                .map((c) => (
                  <div key={c.id} style={{ display: "flex", gap: 6, marginTop: 4, fontSize: 11, lineHeight: 1.35, color: t.ink2 }}>
                    <span style={{ color: t.accent }}>•</span>
                    <span>{mode === "Friendly" ? c.note : `${c.kind}(${c.hash}) ${c.title}`}</span>
                  </div>
                ))}
            </div>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", gap: 6 }}>
        <button
          type="button"
          onClick={() => {
            setOn({ a: true, b: true, c: true, d: true, e: true, f: false });
            setPublished(false);
            setCopied(false);
          }}
          style={{
            flex: 1.3,
            height: 34,
            border: 0,
            borderRadius: 10,
            background: t.accent,
            color: t.dark ? "#140c22" : "#fff",
            font: "inherit",
            fontSize: 12,
            fontWeight: 640,
            cursor: "pointer",
            boxShadow: t.accentGlow,
          }}
        >
          ↺ Regenerate
        </button>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(markdown);
            setCopied(true);
          }}
          style={quiet(t)}
        >
          {copied ? "Copied" : "Copy Markdown"}
        </button>
        <button type="button" onClick={() => setPublished(true)} style={quiet(t)}>
          {published ? "Published" : "Publish"}
        </button>
      </div>
    </div>
  );
}

function quiet(t: ReturnType<typeof kit>): CSSProperties {
  return {
    flex: 1,
    height: 34,
    borderRadius: 10,
    border: `1px solid ${t.lineStrong}`,
    background: t.dark ? "rgba(255,255,255,0.03)" : t.raised,
    color: t.ink,
    font: "inherit",
    fontSize: 11,
    cursor: "pointer",
  };
}
