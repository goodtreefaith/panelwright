"use client";

// Status Picker — single file, no dependencies besides React 18+.
// Copy this file into your app as components/status-picker.tsx and render <StatusPicker />.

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

type Preset = { emoji: string; text: string; clear: string };
const PRESETS: Preset[] = [
  { emoji: "📅", text: "In a meeting", clear: "1 hour" },
  { emoji: "🚌", text: "Commuting", clear: "30 minutes" },
  { emoji: "🤒", text: "Out sick", clear: "Today" },
  { emoji: "🌴", text: "On vacation", clear: "This week" },
  { emoji: "🎯", text: "Focusing", clear: "2 hours" },
];
const CLEAR: string[] = ["30 minutes", "1 hour", "2 hours", "Today", "This week", "Don’t clear"];
const EMOJIS: string[] = ["💬", "☕", "🎧", "🚀", "🧘", "🍜"];

export default function StatusPicker({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [emoji, setEmoji] = useState("🎯");
  const [text, setText] = useState("Focusing");
  const [clear, setClear] = useState("2 hours");
  const [saved, setSaved] = useState<Preset | null>(null);
  const [pickEmoji, setPickEmoji] = useState(false);

  const apply = (p: Preset) => {
    setEmoji(p.emoji);
    setText(p.text);
    setClear(p.clear);
  };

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
      <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Set a status</div>

      <div style={{ display: "flex", gap: 7, marginTop: 12, position: "relative" }}>
        <button
          onClick={() => setPickEmoji((o) => !o)}
          aria-label="Choose emoji"
          style={{ width: 36, height: 36, borderRadius: 9, border: `1px solid ${t.line}`, background: t.panel, fontSize: 18, cursor: "pointer", flexShrink: 0, padding: 0 }}
        >
          {emoji}
        </button>
        <input
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 60))}
          aria-label="Status text"
          placeholder="What’s your status?"
          style={{ flex: 1, minWidth: 0, height: 36, borderRadius: 9, border: `1px solid ${t.line}`, background: t.panel, color: t.ink, padding: "0 11px", fontSize: 12, fontFamily: "inherit", outline: "none" }}
        />
        {pickEmoji && (
          <div style={{ position: "absolute", left: 0, top: 42, zIndex: 5, display: "flex", gap: 2, background: t.bg, border: `1px solid ${t.line}`, borderRadius: 11, padding: 4, boxShadow: "0 12px 28px -14px rgba(0,0,0,.45)" }}>
            {EMOJIS.map((e) => (
              <button key={e} onClick={() => { setEmoji(e); setPickEmoji(false); }} aria-label={`Use ${e}`} style={{ width: 30, height: 30, borderRadius: 7, border: 0, background: "transparent", fontSize: 16, cursor: "pointer" }}>{e}</button>
            ))}
          </div>
        )}
      </div>

      <div style={{ marginTop: 12 }}>
        {PRESETS.map((p, i) => (
          <button
            key={p.text}
            onClick={() => apply(p)}
            aria-label={`Use status ${p.text}`}
            style={{ all: "unset", boxSizing: "border-box", width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "6px 4px", borderTop: i ? `1px solid ${t.line}` : "none", cursor: "pointer" }}
          >
            <span style={{ fontSize: 15 }}>{p.emoji}</span>
            <span style={{ fontSize: 11.5, color: t.ink }}>{p.text}</span>
            <span style={{ marginLeft: "auto", fontSize: 10, fontFamily: MONO, color: t.muted }}>{p.clear}</span>
          </button>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, paddingTop: 12, borderTop: `1px solid ${t.line}` }}>
        <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Clear after</span>
        <select
          value={clear}
          onChange={(e) => setClear(e.target.value)}
          aria-label="Clear status after"
          style={{ marginLeft: "auto", height: 28, borderRadius: 7, border: `1px solid ${t.line}`, background: t.panel, color: t.ink, padding: "0 8px", fontSize: 11, fontFamily: "inherit", outline: "none" }}
        >
          {CLEAR.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <button
          onClick={() => setSaved({ emoji, text, clear })}
          disabled={!text.trim()}
          aria-label="Save status"
          style={{ flex: 1, height: 32, borderRadius: 8, border: 0, background: t.ink, color: t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: text.trim() ? "pointer" : "not-allowed", opacity: text.trim() ? 1 : 0.4 }}
        >
          Save
        </button>
        <button
          onClick={() => { setText(""); setEmoji("💬"); setSaved(null); }}
          aria-label="Clear status"
          style={{ height: 32, padding: "0 13px", borderRadius: 8, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, fontSize: 11.5, fontFamily: "inherit", cursor: "pointer" }}
        >
          Clear
        </button>
      </div>
      <div style={{ height: 14, marginTop: 8, fontSize: 10.5, color: t.ok }}>{saved ? `Saved: ${saved.emoji} ${saved.text}, ${saved.clear === "Don’t clear" ? "never clears" : `clears in ${saved.clear.toLowerCase()}`}` : ""}</div>
    </div>
  );
}
