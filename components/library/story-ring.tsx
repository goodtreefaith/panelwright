"use client";

// Story Ring — single file, no dependencies besides React 18+.
// Copy this file into your app as components/story-ring.tsx and render <StoryRing />.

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

type Story = { name: string; hue: number; seen: boolean; count: number; you?: boolean };

const INITIAL: Story[] = [
  { name: "Your story", hue: 190, seen: true, count: 0, you: true },
  { name: "mara", hue: 226, seen: false, count: 4 },
  { name: "ken", hue: 152, seen: false, count: 2 },
  { name: "ada", hue: 38, seen: true, count: 3 },
  { name: "priya", hue: 268, seen: false, count: 1 },
  { name: "leo", hue: 352, seen: true, count: 5 },
];

export default function StoryRing({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [stories, setStories] = useState<Story[]>(INITIAL);
  const [viewing, setViewing] = useState<string | null>(null);
  const unseen = stories.filter((s) => !s.seen && !s.you).length;

  const view = (name: string) => {
    setViewing(name);
    setStories((p) => p.map((s) => (s.name === name ? { ...s, seen: true } : s)));
  };

  return (
    <div
      style={{
        width: 348,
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
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Stories</div>
        <span style={{ marginLeft: "auto", fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: unseen ? t.accent : t.muted, fontVariantNumeric: "tabular-nums" }}>
          {unseen} new
        </span>
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 14, overflowX: "auto", paddingBottom: 2 }}>
        {stories.map((s) => {
          const c = `hsl(${s.hue} 52% 52%)`;
          const ringBg = s.you ? t.line : s.seen ? t.line : `conic-gradient(from 200deg, ${t.accent}, hsl(320 70% 60%), hsl(30 90% 58%), ${t.accent})`;
          return (
            <button
              key={s.name}
              onClick={() => (s.you ? setViewing("Your story") : view(s.name))}
              aria-label={s.you ? "Add to your story" : `${s.name}'s story, ${s.seen ? "viewed" : "new"}`}
              style={{ all: "unset", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 5, flexShrink: 0 }}
            >
              <span style={{ width: 54, height: 54, borderRadius: 999, background: ringBg, padding: 2.5, boxSizing: "border-box", display: "grid", placeItems: "center", transition: "background 0.3s", position: "relative" }}>
                <span style={{ width: "100%", height: "100%", borderRadius: 999, background: t.bg, padding: 2, boxSizing: "border-box" }}>
                  <span style={{ display: "grid", placeItems: "center", width: "100%", height: "100%", borderRadius: 999, background: c, color: "#fff", fontSize: 14, fontWeight: 700, opacity: s.seen && !s.you ? 0.7 : 1 }}>
                    {s.name[0].toUpperCase()}
                  </span>
                </span>
                {s.you && (
                  <span style={{ position: "absolute", right: -1, bottom: -1, width: 17, height: 17, borderRadius: 999, background: t.accent, color: "#fff", display: "grid", placeItems: "center", fontSize: 13, fontWeight: 700, border: `2px solid ${t.bg}`, lineHeight: 1, boxSizing: "border-box" }}>+</span>
                )}
              </span>
              <span style={{ fontSize: 10, color: s.seen ? t.muted : t.ink, fontWeight: s.seen ? 400 : 600 }}>{s.name}</span>
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 13, display: "flex", alignItems: "center", gap: 10, background: t.panel, border: `1px solid ${t.line}`, borderRadius: 9, padding: "8px 11px", minHeight: 34, boxSizing: "border-box" }}>
        <span style={{ fontSize: 11, color: viewing ? t.ink2 : t.muted }}>{viewing ? `Playing ${viewing === "Your story" ? "your story" : `@${viewing}’s story`}…` : "Tap a ring to watch"}</span>
        {viewing && (
          <button onClick={() => setViewing(null)} aria-label="Close story" style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, fontSize: 10.5, fontFamily: MONO, cursor: "pointer" }}>
            close
          </button>
        )}
      </div>
      <div style={{ display: "flex", gap: 12, marginTop: 10, fontSize: 9.5, fontFamily: MONO, color: t.muted }}>
        <span><span style={{ color: t.accent }}>◉</span> unviewed</span>
        <span><span style={{ color: t.line }}>◉</span> viewed</span>
        <button onClick={() => setStories(INITIAL)} aria-label="Reset stories" style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, fontSize: 9.5, fontFamily: MONO, cursor: "pointer", padding: 0 }}>reset</button>
      </div>
    </div>
  );
}
