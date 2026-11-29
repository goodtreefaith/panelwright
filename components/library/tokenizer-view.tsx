"use client";

// Tokenizer View — single file, no dependencies besides React 18+.
// Copy this file into your app as components/tokenizer-view.tsx and render <TokenizerView />.

import { useState } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f7f6f3", ink: "#141312", ink2: "#4a4741",
    muted: "#8a857c", line: "#e4e0d8", accent: "#4b5bd6", ok: "#1f8a5b",
    warn: "#b8791a", bad: "#c0453a",
  },
  dark: {
    bg: "#171716", panel: "#201f1e", ink: "#f4f2ed", ink2: "#c4c0b8",
    muted: "#8a857c", line: "#2e2c29", accent: "#8b95ff", ok: "#4ecf9a",
    warn: "#e0ac54", bad: "#f07d70",
  },
};

const MONO = "ui-monospace, monospace";
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

type Tok = { text: string; id: number };

const TOKENS: Tok[] = [
  { text: "Tokenizers", id: 25863 },
  { text: " split", id: 6859 },
  { text: " text", id: 2420 },
  { text: " into", id: 1139 },
  { text: " sub", id: 1207 },
  { text: "word", id: 1178 },
  { text: " pieces", id: 12762 },
  { text: ",", id: 11 },
  { text: " not", id: 539 },
  { text: " whole", id: 4459 },
  { text: " words", id: 4339 },
  { text: ".", id: 13 },
  { text: " Un", id: 1844 },
  { text: "believ", id: 31310 },
  { text: "ably", id: 2915 },
  { text: " long", id: 1317 },
  { text: " words", id: 4339 },
  { text: " cost", id: 2853 },
  { text: " more", id: 810 },
  { text: ".", id: 13 },
];

export default function TokenizerView({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(5);

  const palette = [t.accent, t.ok, t.warn, t.bad];
  const text = TOKENS.map((k) => k.text).join("");
  const chars = text.length;
  const ratio = chars / (TOKENS.length || 1);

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
        <span style={{ fontWeight: 600, fontSize: 13 }}>Tokenizer</span>
        <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, border: `1px solid ${t.line}`, borderRadius: 4, padding: "1px 5px" }}>
          cl100k
        </span>
      </div>

      <div style={{ display: "flex", gap: 20, marginTop: 14 }}>
        <div>
          <div style={label}>Tokens</div>
          <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 2, fontVariantNumeric: "tabular-nums" }}>{TOKENS.length}</div>
        </div>
        <div>
          <div style={label}>Characters</div>
          <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 2, fontVariantNumeric: "tabular-nums", color: t.ink2 }}>{chars}</div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={label}>Chars / tok</div>
          <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 2, fontVariantNumeric: "tabular-nums", color: t.ink2 }}>{ratio.toFixed(1)}</div>
        </div>
      </div>

      <div
        style={{
          marginTop: 14,
          padding: 10,
          background: t.panel,
          border: `1px solid ${t.line}`,
          borderRadius: 10,
          fontFamily: MONO,
          fontSize: 12,
          lineHeight: 2,
          display: "flex",
          flexWrap: "wrap",
        }}
        onMouseLeave={() => setHover(null)}
      >
        {TOKENS.map((k, i) => {
          const c = palette[i % palette.length];
          const on = hover === i;
          return (
            <span
              key={i}
              onMouseEnter={() => setHover(i)}
              style={{
                background: `${c}${on ? "44" : "22"}`,
                color: t.ink,
                borderRadius: 3,
                padding: "0 1px",
                whiteSpace: "pre",
                boxShadow: on ? `inset 0 -2px 0 ${c}` : "none",
                cursor: "default",
              }}
            >
              {k.text}
            </span>
          );
        })}
      </div>

      <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8, height: 22, fontFamily: MONO, fontSize: 10.5 }}>
        {hover !== null ? (
          <>
            <span style={{ color: t.muted }}>token {hover + 1}</span>
            <span style={{ color: t.ink, background: t.panel, border: `1px solid ${t.line}`, borderRadius: 4, padding: "0 6px", whiteSpace: "pre" }}>
              {JSON.stringify(TOKENS[hover].text)}
            </span>
            <span style={{ marginLeft: "auto", color: t.accent, fontVariantNumeric: "tabular-nums" }}>id {TOKENS[hover].id}</span>
          </>
        ) : (
          <span style={{ color: t.muted }}>Hover a token to see its id</span>
        )}
      </div>

      <div style={{ ...label, marginTop: 12, marginBottom: 6 }}>Token ids</div>
      <div style={{ fontFamily: MONO, fontSize: 10, color: t.muted, lineHeight: 1.7, fontVariantNumeric: "tabular-nums", wordBreak: "break-word" }}>
        [{TOKENS.slice(0, 12).map((k) => k.id).join(", ")}, …]
      </div>
    </div>
  );
}
