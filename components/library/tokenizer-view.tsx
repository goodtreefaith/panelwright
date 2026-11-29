"use client";

// Tokenizer — single file, no dependencies besides React 18+.
// Copy this file into your app as components/tokenizer-view.tsx and render <TokenizerView />.

import { useMemo, useState } from "react";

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

type Enc = "compact" | "standard" | "large-vocab";

const STANDARD = [
  "Token", "izer", "s", " split", " text", " into", " sub", "word", " pieces", ":",
  ' "', "un", "believ", "ably", '"', " becomes", " several", " tokens", ",",
  " while", " common", " words", " stay", " whole", ".", " Numbers", " like",
  " 202", "6", " split", " too", ".",
];

const CANON = STANDARD.join("");
const PRICE: Record<Enc, number> = { compact: 0.25, standard: 3, "large-vocab": 15 };

function tokenId(piece: string, i: number) {
  let h = 2166136261;
  for (let c = 0; c < piece.length; c++) h = Math.imul(h ^ piece.charCodeAt(c), 16777619);
  return (Math.abs(h + i * 17) % 9000) + 100;
}

function generic(text: string, enc: Enc): string[] {
  const words = text.split(/(\s+)/).filter((p) => p.length > 0);
  if (enc === "large-vocab") {
    const out: string[] = [];
    for (let i = 0; i < words.length; i++) {
      const w = words[i] ?? "";
      if (/^\s+$/.test(w) && words[i + 1]) continue;
      const prev = i > 0 && /^\s+$/.test(words[i - 1] ?? "") ? " " : "";
      out.push(prev + w);
    }
    return out.length ? out : [text];
  }
  const out: string[] = [];
  words.forEach((w) => {
    if (/^\s+$/.test(w)) {
      out.push("·");
      return;
    }
    const size = enc === "compact" ? 3 : 4;
    if (w.length <= size) out.push(w);
    else for (let i = 0; i < w.length; i += size) out.push(w.slice(i, i + size));
  });
  return out.length ? out : [text];
}

function piecesFor(text: string, enc: Enc): string[] {
  if (text === CANON && enc === "standard") return STANDARD;
  if (text === CANON && enc === "compact") {
    const next = STANDARD.slice();
    const i = next.indexOf(" pieces");
    if (i >= 0) next.splice(i, 1, " piece", "s");
    return next;
  }
  if (text === CANON && enc === "large-vocab") {
    const next = STANDARD.slice();
    next.splice(0, 3, "Tokenizers");
    return next;
  }
  return generic(text, enc);
}

export default function TokenizerView({
  theme = "dark",
  accent = { h: 341, s: 0.72, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [text, setText] = useState(CANON);
  const [enc, setEnc] = useState<Enc>("standard");
  const [spaces, setSpaces] = useState(true);
  const [hover, setHover] = useState<number | null>(null);

  const pieces = useMemo(() => piecesFor(text, enc), [text, enc]);
  const counts = useMemo(
    () => ({
      compact: piecesFor(text, "compact").length,
      standard: piecesFor(text, "standard").length,
      "large-vocab": piecesFor(text, "large-vocab").length,
    }),
    [text],
  );
  const cost = (pieces.length * PRICE[enc]) / 1_000_000;
  const chars = text.length / (pieces.length || 1);
  const tip = hover === null ? null : pieces[hover];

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
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
            <path d="M7 4h10l2 4-7 12L5 8l2-4z" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Tokenizer</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted }}>{enc}</span>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 600))}
          rows={3}
          style={{ width: "100%", boxSizing: "border-box", marginTop: 10, resize: "none", borderRadius: 10, border: `1px solid ${t.line}`, background: t.sunken, color: t.ink, font: "inherit", fontSize: 12, lineHeight: 1.4, padding: 8 }}
        />
        <div style={{ textAlign: "right", fontFamily: MONO, fontSize: 10, color: text.length > 560 ? t.warn : t.muted }}>{text.length} / 600</div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 4 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{pieces.length}</span>
          <span style={{ fontSize: 11, color: t.ink2 }}>
            tokens · {chars.toFixed(2)} chars each · ${cost.toFixed(6)}
          </span>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 8, position: "relative" }} onMouseLeave={() => setHover(null)}>
          {pieces.map((p, i) => {
            const label = spaces ? p.replace(/^ /, "·") : p.replace(/^ /, "");
            if (!spaces && label === "") return null;
            return (
              <span
                key={`${p}-${i}`}
                onMouseEnter={() => setHover(i)}
                style={{
                  fontFamily: MONO,
                  fontSize: 11,
                  padding: "2px 5px",
                  borderRadius: 4,
                  background: t.accent,
                  color: "#1a0a10",
                  opacity: hover === i ? 1 : 0.55 + (i % 5) * 0.08,
                  boxShadow: hover === i ? t.accentGlow : "none",
                }}
              >
                {label || "·"}
              </span>
            );
          })}
        </div>
        <div style={{ display: "flex", alignItems: "center", marginTop: 8, minHeight: 16 }}>
          <span style={{ fontSize: 10.5, color: t.muted }}>{tip ? `#${tokenId(tip, hover ?? 0)}  ${JSON.stringify(tip)}` : "Point at a token for its id"}</span>
          <button
            type="button"
            onClick={() => setSpaces((v) => !v)}
            style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6, border: 0, background: "transparent", color: t.ink2, font: "inherit", fontSize: 11, cursor: "pointer" }}
          >
            Show spaces
            <span style={{ width: 28, height: 16, borderRadius: 99, background: spaces ? t.accent : t.raised, position: "relative", boxShadow: spaces ? t.accentGlow : "none" }}>
              <span style={{ position: "absolute", top: 2, left: spaces ? 14 : 2, width: 12, height: 12, borderRadius: 99, background: "#f5f5f4" }} />
            </span>
          </button>
        </div>

        <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
          {(Object.keys(PRICE) as Enc[]).map((id) => {
            const on = enc === id;
            const n = counts[id];
            const width = (n / (Math.max(counts.compact, counts.standard, counts["large-vocab"]) || 1)) * 100;
            return (
              <button key={id} type="button" onClick={() => setEnc(id)} style={{ display: "grid", gridTemplateColumns: "78px 1fr 28px 52px", gap: 6, alignItems: "center", border: `1px solid ${on ? t.accent : "transparent"}`, background: on ? t.accentSoft : "transparent", borderRadius: 8, padding: "4px 6px", color: t.ink, font: "inherit", cursor: "pointer", textAlign: "left" }}>
                <span style={{ fontSize: 11 }}>{id}</span>
                <span style={{ height: 5, borderRadius: 3, background: t.raised }}>
                  <span style={{ display: "block", width: `${width}%`, height: "100%", borderRadius: 3, background: t.accent, opacity: on ? 1 : 0.4, boxShadow: on ? t.accentGlow : "none" }} />
                </span>
                <span style={{ fontFamily: MONO, fontSize: 10, textAlign: "right" }}>{n}</span>
                <span style={{ fontFamily: MONO, fontSize: 9, color: t.muted, textAlign: "right" }}>${PRICE[id]}/M</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
