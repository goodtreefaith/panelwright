"use client";

// Tag Input — single file, no dependencies besides React 18+.
// Copy this file into your app as components/tag-input.tsx and render <TagInput />.

import { useState, type KeyboardEvent } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const MAX = 6;
const CATALOG = ["TypeScript", "CSS", "Prototyping", "Motion", "Swift", "Python", "React", "Figma"];

export default function TagInput({
  theme = "dark",
  accent = { h: 191, s: 0.77, v: 0.91 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [tags, setTags] = useState<string[]>(["React", "Figma"]);
  const [draft, setDraft] = useState("");

  const full = tags.length >= MAX;
  const ideas = CATALOG.filter((name) => {
    const q = draft.trim().toLowerCase();
    if (!q || tags.some((tag) => tag.toLowerCase() === name.toLowerCase())) return false;
    return name.toLowerCase().includes(q);
  }).slice(0, 4);

  const add = (raw: string) => {
    const parts = raw.split(",").map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return;
    setTags((prev) => {
      const next = prev.slice();
      for (const part of parts) {
        if (next.length >= MAX) break;
        if (next.some((tag) => tag.toLowerCase() === part.toLowerCase())) continue;
        next.push(part);
      }
      return next;
    });
    setDraft("");
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add(draft);
      return;
    }
    if (e.key === "Backspace" && draft === "" && tags.length) {
      e.preventDefault();
      const last = tags[tags.length - 1] ?? "";
      setTags((prev) => prev.slice(0, -1));
      setDraft(last);
    }
  };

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
        position: "relative",
        overflow: "hidden",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(90% 90% at 50% 130%, ${t.accent}28, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <path d="M12 2 4 7.5 12 13l8-5.5L12 2Z" />
          <path d="M4 12.5 12 18l8-5.5" opacity="0.7" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Skills</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: full ? t.warn : t.muted, fontVariantNumeric: "tabular-nums" }}>
          {tags.length} / {MAX}
        </span>
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 12,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 6,
          minHeight: 40,
          padding: "6px 8px",
          borderRadius: 12,
          border: `1px solid ${t.line}`,
          background: t.sunken,
          boxSizing: "border-box",
        }}
      >
        {tags.map((tag) => (
          <span key={tag} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 4px 3px 9px", borderRadius: 999, border: `1px solid ${t.accent}`, color: t.accent, background: t.accentSoft, fontSize: 12 }}>
            {tag}
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={() => setTags((prev) => prev.filter((item) => item !== tag))}
              style={{ width: 16, height: 16, border: 0, borderRadius: "50%", background: "transparent", color: t.accent, cursor: "pointer", font: "inherit", fontSize: 12, lineHeight: 1, padding: 0 }}
            >
              ×
            </button>
          </span>
        ))}
        <input
          aria-label="Add a skill"
          value={draft}
          disabled={full}
          placeholder={full ? "Limit reached" : "Add more..."}
          onChange={(e) => {
            const v = e.target.value;
            if (v.includes(",")) add(v);
            else setDraft(v);
          }}
          onKeyDown={onKey}
          style={{
            flex: 1,
            minWidth: 80,
            border: 0,
            outline: "none",
            background: "transparent",
            color: t.ink,
            font: "inherit",
            fontSize: 12.5,
            padding: "4px 2px",
          }}
        />
      </div>

      {ideas.length > 0 && (
        <div style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
          {ideas.map((name) => (
            <button
              key={name}
              type="button"
              aria-label={`Add ${name}`}
              onClick={() => add(name)}
              style={{
                borderRadius: 999,
                border: `1px solid ${t.line}`,
                background: t.raised,
                color: t.ink2,
                font: "inherit",
                fontSize: 11,
                padding: "3px 8px",
                cursor: "pointer",
              }}
            >
              {name}
            </button>
          ))}
        </div>
      )}

      <div style={{ position: "relative", marginTop: 8, fontSize: 11, color: t.muted }}>
        Enter or comma to add · Backspace edits the last tag
      </div>
    </div>
  );
}
