"use client";

// Tag Input — single file, no dependencies besides React 18+.
// Copy this file into your app as components/tag-input.tsx and render <TagInput />.

import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";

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

const MAX_TAGS = 8;
const SUGGESTIONS: string[] = ["design-system", "accessibility", "q1-planning", "onboarding"];

export default function TagInput({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [tags, setTags] = useState<string[]>(["roadmap", "frontend", "needs-review"]);
  const [draft, setDraft] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const add = (raw: string) => {
    const v = raw.trim().toLowerCase().replace(/\s+/g, "-");
    if (!v || tags.includes(v) || tags.length >= MAX_TAGS) return;
    setTags((p) => [...p, v]);
    setDraft("");
  };
  const remove = (tag: string) => setTags((p) => p.filter((x) => x !== tag));

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add(draft);
    } else if (e.key === "Backspace" && !draft && tags.length) {
      setTags((p) => p.slice(0, -1));
    }
  };

  const full = tags.length >= MAX_TAGS;
  const dup = draft.trim() !== "" && tags.includes(draft.trim().toLowerCase());

  return (
    <div
      style={{
        width: 344,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <label htmlFor="tag-input-field" style={{ fontSize: 12, fontWeight: 600 }}>
          Labels
        </label>
        <span style={{ marginLeft: "auto", fontSize: 10, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: full ? t.warn : t.muted, fontVariantNumeric: "tabular-nums" }}>
          {tags.length}/{MAX_TAGS}
        </span>
      </div>

      <div
        onClick={() => inputRef.current?.focus()}
        style={{
          marginTop: 10,
          minHeight: 72,
          padding: 8,
          borderRadius: 10,
          background: t.panel,
          border: `1px solid ${focused ? t.accent : t.line}`,
          boxShadow: focused ? `0 0 0 3px ${t.accent}22` : "none",
          display: "flex",
          flexWrap: "wrap",
          alignContent: "flex-start",
          gap: 6,
          cursor: "text",
          transition: "border-color 0.15s ease, box-shadow 0.15s ease",
        }}
      >
        {tags.map((tag) => (
          <span
            key={tag}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              height: 24,
              padding: "0 4px 0 9px",
              borderRadius: 999,
              background: t.bg,
              border: `1px solid ${t.line}`,
              fontSize: 11.5,
              color: t.ink2,
            }}
          >
            <span style={{ color: t.accent }}>#</span>
            {tag}
            <button
              aria-label={`Remove ${tag}`}
              onClick={(e) => {
                e.stopPropagation();
                remove(tag);
              }}
              style={{
                width: 16,
                height: 16,
                borderRadius: 999,
                border: "none",
                background: "transparent",
                color: t.muted,
                cursor: "pointer",
                display: "grid",
                placeItems: "center",
                padding: 0,
              }}
            >
              <svg width="8" height="8" viewBox="0 0 8 8">
                <path d="M1 1 L7 7 M7 1 L1 7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </button>
          </span>
        ))}
        <input
          id="tag-input-field"
          ref={inputRef}
          value={draft}
          disabled={full}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKey}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            add(draft);
          }}
          placeholder={full ? "Limit reached" : tags.length ? "Add label…" : "Type and press Enter"}
          aria-label="Add a label"
          style={{
            flex: 1,
            minWidth: 90,
            height: 24,
            border: "none",
            outline: "none",
            background: "transparent",
            color: t.ink,
            caretColor: t.accent,
            fontSize: 12,
            fontFamily: "inherit",
          }}
        />
      </div>

      <div style={{ marginTop: 8, fontSize: 10.5, color: dup ? t.bad : t.muted, minHeight: 14 }}>
        {dup ? "That label is already added." : "Press Enter or comma to add · Backspace removes the last label."}
      </div>

      <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.muted }}>
          Suggested
        </span>
        {SUGGESTIONS.filter((s) => !tags.includes(s)).map((s) => (
          <button
            key={s}
            aria-label={`Add ${s}`}
            onClick={() => add(s)}
            style={{
              height: 22,
              padding: "0 8px",
              borderRadius: 999,
              border: `1px dashed ${t.line}`,
              background: "transparent",
              color: t.muted,
              fontSize: 11,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            + {s}
          </button>
        ))}
      </div>
    </div>
  );
}
