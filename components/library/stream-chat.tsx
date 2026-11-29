"use client";

// Stream Chat — single file, no dependencies besides React 18+.
// Copy this file into your app as components/stream-chat.tsx and render <StreamChat />.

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

function shade(a: Accent, l: number, s = a.s * 100) {
  return `hsl(${a.h} ${s}% ${l}%)`;
}

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Tone = "ink" | "accent" | "heart";
type Line = { id: number; name: string; text: string; tone: Tone };

const SEED: Line[] = [
  { id: 1, name: "devon_r", text: "how long did the prototype take?", tone: "ink" },
  { id: 2, name: "mochi.ux", text: "first time here, hi!", tone: "heart" },
  { id: 3, name: "kai_ships", text: "can you share the figma file?", tone: "ink" },
  { id: 4, name: "noor", text: "that spring easing", tone: "accent" },
  { id: 5, name: "tomas", text: "LET'S GOOO", tone: "accent" },
];

export default function StreamChat({
  theme = "dark",
  accent = { h: 22, s: 0.85, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [lines, setLines] = useState<Line[]>(SEED);
  const [text, setText] = useState("");
  const [likes, setLikes] = useState(318);
  const [liked, setLiked] = useState(false);
  const [playing, setPlaying] = useState(false);
  const watching = 2481;

  const send = () => {
    const body = text.trim();
    if (!body) return;
    setLines((rows) => [...rows, { id: Date.now(), name: "you", text: body, tone: "accent" }]);
    setText("");
  };

  const nameColor = (tone: Tone) => (tone === "heart" ? t.bad : tone === "accent" ? t.accent : t.ink);

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 14,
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
      <div
        style={{
          position: "relative",
          height: 148,
          borderRadius: 14,
          overflow: "hidden",
          background: `linear-gradient(125deg, ${shade(accent, 68)} 0%, ${shade(accent, 52)} 48%, ${shade(accent, 40)} 100%)`,
        }}
      >
        <div style={{ position: "absolute", top: 10, left: 10, display: "flex", gap: 6 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "rgba(0,0,0,0.38)", color: "#fff", borderRadius: 6, padding: "3px 7px", fontSize: 10, fontWeight: 750, letterSpacing: "0.06em" }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: t.bad }} />
            LIVE
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "rgba(0,0,0,0.38)", color: "#fff", borderRadius: 6, padding: "3px 7px", fontFamily: MONO, fontSize: 10 }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" aria-hidden>
              <path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z" />
              <circle cx="12" cy="12" r="2" />
            </svg>
            {watching.toLocaleString()}
          </span>
        </div>
        <button
          onClick={() => setPlaying((v) => !v)}
          aria-label={playing ? "Pause" : "Play"}
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            width: 46,
            height: 46,
            borderRadius: "50%",
            border: 0,
            background: "#f5f5f4",
            cursor: "pointer",
            display: "grid",
            placeItems: "center",
          }}
        >
          {playing ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#171412" aria-hidden>
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#171412" aria-hidden>
              <path d="M8 5.5v13l11-6.5L8 5.5z" />
            </svg>
          )}
        </button>
        <button
          onClick={() => {
            setLiked((v) => !v);
            setLikes((n) => n + (liked ? -1 : 1));
          }}
          aria-pressed={liked}
          style={{
            position: "absolute",
            right: 10,
            bottom: 10,
            border: 0,
            borderRadius: 8,
            background: "rgba(0,0,0,0.4)",
            color: "#fff",
            font: "inherit",
            fontSize: 11,
            fontFamily: MONO,
            padding: "4px 8px",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill={liked ? "#fff" : "none"} stroke="#fff" strokeWidth="2" aria-hidden>
            <path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" />
          </svg>
          {likes}
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginTop: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13.5, fontWeight: 650, letterSpacing: "-0.01em" }}>Prototyping in Figma, live</div>
          <div style={{ fontSize: 11.5, color: t.muted, marginTop: 2 }}>mira.designs</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: MONO, fontSize: 20, fontWeight: 650, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{watching.toLocaleString()}</div>
          <div style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.12em", color: t.muted }}>WATCHING</div>
        </div>
      </div>

      <div style={{ marginTop: 10, maxHeight: 118, overflow: "auto", display: "flex", flexDirection: "column", gap: 5 }}>
        {lines.map((line) => (
          <div key={line.id} style={{ fontSize: 12, lineHeight: 1.35 }}>
            {line.tone === "heart" && (
              <svg width="10" height="10" viewBox="0 0 24 24" fill={t.bad} aria-hidden style={{ marginRight: 4, verticalAlign: "-1px" }}>
                <path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" />
              </svg>
            )}
            <b style={{ color: nameColor(line.tone), fontWeight: 700 }}>{line.name}</b>{" "}
            <span style={{ color: t.ink2 }}>{line.text}</span>
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        style={{ display: "flex", gap: 8, marginTop: 10 }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Say something..."
          aria-label="Chat message"
          style={{
            flex: 1,
            borderRadius: 10,
            border: `1px solid ${t.line}`,
            background: t.sunken,
            color: t.ink,
            font: "inherit",
            fontSize: 12.5,
            padding: "9px 12px",
            outline: "none",
          }}
        />
        <button
          type="submit"
          style={{
            borderRadius: 8,
            border: `1px solid ${text.trim() ? t.accent : t.line}`,
            background: text.trim() ? t.accent : "transparent",
            color: text.trim() ? (t.dark ? "#1a0e08" : "#fff") : t.ink,
            font: "inherit",
            fontSize: 12,
            fontWeight: 650,
            padding: "0 12px",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M3 11.5 21 3l-7 18-2.4-7.2L3 11.5z" />
          </svg>
          Chat
        </button>
      </form>
    </div>
  );
}
