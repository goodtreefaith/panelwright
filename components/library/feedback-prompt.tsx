"use client";

// Feedback Prompt — single file, no dependencies besides React 18+.
// Copy this file into your app as components/feedback-prompt.tsx and render <FeedbackPrompt />.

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

const MOODS: { mouth: string; label: string }[] = [
  { mouth: "M8.5 16.5c1-1.4 2.2-2 3.5-2s2.5.6 3.5 2", label: "Frustrating" },
  { mouth: "M9 16l6-1.5", label: "Confusing" },
  { mouth: "M9 15.5h6", label: "Okay" },
  { mouth: "M8.5 14.5c1 1.3 2.2 2 3.5 2s2.5-.7 3.5-2", label: "Helpful" },
  { mouth: "M8 13.5h8c-.6 2.2-2 3.5-4 3.5s-3.4-1.3-4-3.5z", label: "Loved it" },
];

function Face({ mouth, size = 20 }: { mouth: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: "block" }}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9.5v1M15 9.5v1" />
      <path d={mouth} />
    </svg>
  );
}

export default function FeedbackPrompt({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [mood, setMood] = useState<number | null>(null);
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const MAX = 240;

  if (sent) {
    return (
      <div
        style={{
          width: 330,
          background: t.bg,
          border: `1px solid ${t.line}`,
          borderRadius: 14,
          padding: 24,
          textAlign: "center",
          color: t.ink,
          fontFamily: SANS,
          boxSizing: "border-box",
        }}
      >
        <div style={{ display: "flex", justifyContent: "center", color: t.accent }}>
          <Face mouth={MOODS[mood ?? 3].mouth} size={30} />
        </div>
        <div style={{ fontSize: 14, fontWeight: 600, marginTop: 8 }}>Thanks for the feedback</div>
        <div style={{ fontSize: 11.5, color: t.ink2, marginTop: 4 }}>It goes straight to the team that owns this page.</div>
        <button
          onClick={() => {
            setSent(false);
            setMood(null);
            setText("");
          }}
          aria-label="Send more feedback"
          style={{ marginTop: 12, border: 0, background: "transparent", color: t.accent, fontSize: 10.5, fontFamily: MONO, cursor: "pointer" }}
        >
          send another
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        width: 330,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Quick feedback</div>
      <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em", marginTop: 5 }}>How was this page?</div>

      <div style={{ display: "flex", gap: 6, marginTop: 12 }} role="radiogroup" aria-label="Rating">
        {MOODS.map((m, i) => {
          const on = mood === i;
          return (
            <button
              key={m.label}
              role="radio"
              aria-checked={on}
              aria-label={m.label}
              onClick={() => setMood(i)}
              style={{
                flex: 1,
                height: 40,
                borderRadius: 10,
                border: `1px solid ${on ? t.accent : t.line}`,
                background: on ? `${t.accent}12` : t.panel,
                color: on ? t.accent : t.ink2,
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
                opacity: mood === null || on ? 1 : 0.6,
                transition: "all 0.16s ease",
                padding: 0,
              }}
            >
              <Face mouth={m.mouth} />
            </button>
          );
        })}
      </div>
      <div style={{ height: 14, fontSize: 10.5, color: t.muted, marginTop: 6, textAlign: "center", fontFamily: MONO }}>
        {mood !== null ? MOODS[mood].label : "Pick one"}
      </div>

      <div style={{ position: "relative", marginTop: 8 }}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX))}
          aria-label="Additional feedback"
          placeholder="Anything we could do better? (optional)"
          rows={3}
          style={{
            width: "100%",
            boxSizing: "border-box",
            resize: "none",
            borderRadius: 9,
            border: `1px solid ${t.line}`,
            background: t.panel,
            color: t.ink,
            padding: "8px 10px 20px",
            fontSize: 11.5,
            fontFamily: "inherit",
            outline: "none",
          }}
        />
        <span style={{ position: "absolute", right: 9, bottom: 7, fontSize: 9.5, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {text.length}/{MAX}
        </span>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 12, alignItems: "center" }}>
        <button
          onClick={() => setSent(true)}
          disabled={mood === null}
          aria-label="Send feedback"
          style={{
            flex: 1,
            height: 32,
            borderRadius: 8,
            border: 0,
            background: t.ink,
            color: t.bg,
            fontSize: 11.5,
            fontWeight: 550,
            fontFamily: "inherit",
            cursor: mood === null ? "not-allowed" : "pointer",
            opacity: mood === null ? 0.4 : 1,
          }}
        >
          Send feedback
        </button>
        <button
          aria-label="Skip"
          style={{ border: 0, background: "transparent", color: t.muted, fontSize: 11, fontFamily: "inherit", cursor: "pointer", padding: "0 6px" }}
        >
          Skip
        </button>
      </div>
    </div>
  );
}
