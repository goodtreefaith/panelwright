"use client";

// Post Composer — single file, no dependencies besides React 18+.
// Copy this file into your app as components/post-composer.tsx and render <PostComposer />.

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
const MAX = 280;

const TOOLS: { key: string; label: string; path: string }[] = [
  { key: "image", label: "Add image", path: "M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4M9 9.5a1 1 0 100 .01" },
  { key: "gif", label: "Add GIF", path: "M4 6h16v12H4zM8 10.500v3M11 10.500v3M14 10.500h2.500M14 12h2" },
  { key: "poll", label: "Add poll", path: "M5 19V9M12 19V5M19 19v-7" },
  { key: "emoji", label: "Add emoji", path: "M12 21a9 9 0 100-18 9 9 0 000 18zM8.500 14a4 4 0 007 0M9 9.500v.5M15 9.500v.5" },
];

export default function PostComposer({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [text, setText] = useState("");
  const [attached, setAttached] = useState<string[]>(["image"]);
  const [posted, setPosted] = useState<string | null>(null);
  const left = MAX - text.length;
  const ringPct = Math.min(1, text.length / MAX);
  const over = left < 0;
  const warn = left <= 20;
  const R = 8;
  const C = 2 * Math.PI * R;
  const canPost = text.trim().length > 0 && !over;

  const toggle = (k: string) => setAttached((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));

  if (posted) {
    return (
      <div style={{ width: 340, background: t.bg, border: `1px solid ${t.line}`, borderRadius: 14, padding: 18, color: t.ink, fontFamily: SANS, boxSizing: "border-box" }}>
        <div style={{ fontSize: 11.5, fontWeight: 600, color: t.ok, display: "flex", alignItems: "center", gap: 5 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          Posted just now
        </div>
        <div style={{ fontSize: 12, color: t.ink2, marginTop: 8, lineHeight: 1.5 }}>{posted}</div>
        <button onClick={() => { setPosted(null); setText(""); }} aria-label="Write another post" style={{ marginTop: 10, border: 0, background: "transparent", color: t.accent, fontSize: 11, fontFamily: "inherit", cursor: "pointer", padding: 0 }}>
          Write another post
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 14,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", gap: 10 }}>
        <span style={{ width: 32, height: 32, borderRadius: 999, background: "hsl(190 52% 48%)", color: "#fff", display: "grid", placeItems: "center", fontSize: 11, fontWeight: 700, flexShrink: 0 }}>NK</span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Post text"
          placeholder="What did you ship today?"
          rows={4}
          style={{ flex: 1, minWidth: 0, border: 0, outline: "none", resize: "none", background: "transparent", color: t.ink, fontSize: 13, lineHeight: 1.5, fontFamily: "inherit", padding: "5px 0" }}
        />
      </div>

      {attached.includes("image") && (
        <div style={{ marginLeft: 42, marginTop: 4, display: "flex", alignItems: "center", gap: 9, height: 48, padding: "0 6px 0 6px", borderRadius: 8, background: t.panel, border: `1px solid ${t.line}`, boxSizing: "border-box" }}>
          <span style={{ width: 36, height: 36, borderRadius: 6, background: `${t.accent}1a`, color: t.accent, display: "grid", placeItems: "center", flexShrink: 0 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={TOOLS[0].path} />
            </svg>
          </span>
          <span style={{ minWidth: 0, flex: 1 }}>
            <span style={{ display: "block", fontSize: 11, color: t.ink, fontFamily: MONO, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>launch-day.png</span>
            <span style={{ display: "block", fontSize: 10, color: t.muted, fontFamily: MONO }}>1.2 MB</span>
          </span>
          <button onClick={() => toggle("image")} aria-label="Remove image" style={{ width: 24, height: 24, borderRadius: 6, border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 0, display: "grid", placeItems: "center" }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 2, marginTop: 10, paddingTop: 10, borderTop: `1px solid ${t.line}` }}>
        {TOOLS.map((tool) => {
          const on = attached.includes(tool.key);
          return (
            <button key={tool.key} onClick={() => toggle(tool.key)} aria-label={tool.label} aria-pressed={on} style={{ width: 30, height: 30, borderRadius: 8, border: 0, background: on ? `${t.accent}16` : "transparent", color: on ? t.accent : t.muted, cursor: "pointer", display: "grid", placeItems: "center", padding: 0 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={tool.path} /></svg>
            </button>
          );
        })}

        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
          <svg width="22" height="22" viewBox="0 0 22 22" style={{ transform: "rotate(-90deg)" }}>
            <circle cx="11" cy="11" r={R} fill="none" stroke={t.line} strokeWidth="2.2" />
            <circle cx="11" cy="11" r={R} fill="none" stroke={over ? t.bad : warn ? t.warn : t.accent} strokeWidth="2.2" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - ringPct)} style={{ transition: "stroke-dashoffset 0.12s" }} />
          </svg>
          <span style={{ fontSize: 10.5, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: over ? t.bad : warn ? t.warn : t.muted, minWidth: 22, textAlign: "right" }}>{left}</span>
          <button
            onClick={() => setPosted(text.trim())}
            disabled={!canPost}
            aria-label="Post"
            style={{ height: 30, padding: "0 15px", borderRadius: 8, border: 0, background: t.ink, color: t.bg, fontSize: 11.5, fontWeight: 600, fontFamily: "inherit", cursor: canPost ? "pointer" : "not-allowed", opacity: canPost ? 1 : 0.35 }}
          >
            Post
          </button>
        </span>
      </div>
    </div>
  );
}
