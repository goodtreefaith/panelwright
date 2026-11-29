"use client";

// Regex Tester — single file, no dependencies besides React 18+.
// Copy this file into your app as components/regex-tester.tsx and render <RegexTester />.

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

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

const SAMPLE =
  "Invoice INV-2026-0412 was sent to billing@acme.io on 2026-03-14.\nReminder for INV-2026-0388 goes to ops@northwind.dev.";

type Match = { start: number; end: number; groups: string[] };

function run(pattern: string, text: string): { matches: Match[]; error: string | null } {
  if (!pattern) return { matches: [], error: null };
  try {
    const re = new RegExp(pattern, "g");
    const out: Match[] = [];
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      if (m[0] === "") {
        re.lastIndex++;
        continue;
      }
      out.push({ start: m.index, end: m.index + m[0].length, groups: m.slice(1).map((g) => g ?? "") });
      if (out.length > 200) break;
    }
    return { matches: out, error: null };
  } catch (e) {
    return { matches: [], error: e instanceof Error ? e.message.replace(/^Invalid regular expression: /, "") : "Invalid pattern" };
  }
}

export default function RegexTester({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [pattern, setPattern] = useState("INV-(\\d{4})-(\\d{4})");
  const [text, setText] = useState(SAMPLE);

  const { matches, error } = run(pattern, text);

  const segments: { text: string; hit: boolean }[] = [];
  let cursor = 0;
  matches.forEach((m) => {
    if (m.start > cursor) segments.push({ text: text.slice(cursor, m.start), hit: false });
    segments.push({ text: text.slice(m.start, m.end), hit: true });
    cursor = m.end;
  });
  if (cursor < text.length) segments.push({ text: text.slice(cursor), hit: false });

  const box = {
    boxSizing: "border-box" as const,
    border: `1px solid ${t.line}`,
    borderRadius: 8,
    padding: "9px 10px",
    margin: 0,
    fontFamily: MONO,
    fontSize: 11,
    lineHeight: 1.75,
    whiteSpace: "pre-wrap" as const,
    wordBreak: "break-word" as const,
  };

  const label = { fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase" as const, fontFamily: MONO, color: t.muted };

  return (
    <div
      style={{
        width: 380,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>Regex tester</span>
        <span
          style={{
            marginLeft: "auto",
            fontFamily: MONO,
            fontSize: 10.5,
            color: error ? t.bad : matches.length ? t.ok : t.muted,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {error ? "invalid" : `${matches.length} ${matches.length === 1 ? "match" : "matches"}`}
        </span>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          marginTop: 12,
          background: theme === "dark" ? "#0e1214" : t.panel,
          border: `1px solid ${error ? t.bad : t.line}`,
          borderRadius: 8,
          padding: "0 10px",
          fontFamily: MONO,
          fontSize: 12,
        }}
      >
        <span style={{ color: t.muted }}>/</span>
        <input
          aria-label="Regex pattern"
          value={pattern}
          onChange={(e) => setPattern(e.target.value)}
          spellCheck={false}
          style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent", color: t.accent, fontFamily: MONO, fontSize: 12, padding: "9px 4px" }}
        />
        <span style={{ color: t.muted }}>/g</span>
      </div>
      {error && <div style={{ marginTop: 5, fontFamily: MONO, fontSize: 10, color: t.bad }}>{error}</div>}

      <div style={{ ...label, marginTop: 14, marginBottom: 6 }}>Test string</div>
      <div style={{ position: "relative" }}>
        <div style={{ ...box, color: t.ink2 }}>
          {segments.map((s, i) =>
            s.hit ? (
              <mark key={i} style={{ background: `${t.accent}30`, color: t.ink, borderRadius: 3, padding: "1px 0", boxShadow: `0 0 0 1px ${t.accent}66` }}>
                {s.text}
              </mark>
            ) : (
              <span key={i}>{s.text}</span>
            )
          )}
          {"\n"}
        </div>
        <textarea
          aria-label="Test string"
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          style={{
            ...box,
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            background: "transparent",
            color: "transparent",
            caretColor: t.ink,
            resize: "none",
            outline: "none",
            overflow: "hidden",
          }}
        />
      </div>

      <div style={{ ...label, marginTop: 14, marginBottom: 6 }}>Capture groups</div>
      <div style={{ display: "grid", gap: 0 }}>
        {matches.slice(0, 3).map((m, i) => (
          <div
            key={i}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 0", borderTop: `1px solid ${t.line}`, fontFamily: MONO, fontSize: 10.5, fontVariantNumeric: "tabular-nums" }}
          >
            <span style={{ color: t.muted, width: 30 }}>#{i + 1}</span>
            <span style={{ color: t.muted, width: 52 }}>
              {m.start}–{m.end}
            </span>
            {m.groups.length === 0 && <span style={{ color: t.muted }}>no groups</span>}
            {m.groups.map((g, k) => (
              <span
                key={k}
                style={{ color: t.accent, background: `${t.accent}14`, border: `1px solid ${t.accent}40`, borderRadius: 4, padding: "0 5px" }}
              >
                ${k + 1}={g}
              </span>
            ))}
          </div>
        ))}
        {matches.length === 0 && (
          <div style={{ padding: "6px 0", borderTop: `1px solid ${t.line}`, fontFamily: MONO, fontSize: 10.5, color: t.muted }}>no matches</div>
        )}
      </div>
    </div>
  );
}
