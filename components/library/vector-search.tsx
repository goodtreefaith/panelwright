"use client";

// Vector Search — single file, no dependencies besides React 18+.
// Copy this file into your app as components/vector-search.tsx and render <VectorSearch />.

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

type Chunk = { path: string; text: string; terms: Record<string, number> };

const CHUNKS: Chunk[] = [
  { path: "runbooks/oom.md", text: "Out of memory during build usually means a huge dependency or icon set; reduce bundle size.", terms: { reduce: 0.9, build: 0.8, memory: 1, bundle: 0.5, oom: 0.7 } },
  { path: "docs/build.md", text: "Increase Node memory for large builds with max-old-space-size and split heavy chunks.", terms: { memory: 0.55, build: 0.7, node: 0.4, chunks: 0.35 } },
  { path: "docs/caching.md", text: "Cache embeddings and API responses to reduce latency and token cost.", terms: { reduce: 0.45, cache: 0.8, latency: 0.6, token: 0.4, responses: 0.55 } },
  { path: "docs/streaming.md", text: "Stream tokens as they arrive so the first response feels faster than a buffered reply.", terms: { stream: 0.8, faster: 0.7, response: 0.6, tokens: 0.4 } },
  { path: "runbooks/limits.md", text: "A 429 means the client should back off, honor Retry-After, and shed load before retrying.", terms: { throttle: 0.9, retry: 0.6, limit: 0.7, handle: 0.4 } },
  { path: "runbooks/latency.md", text: "Tail latency drops when you cache hot prompts and skip a model hop on short requests.", terms: { latency: 0.8, faster: 0.5, cache: 0.4, requests: 0.3 } },
];

const PRESET_SCORES: Record<string, Record<string, number>> = {
  "reduce build memory": { "runbooks/oom.md": 0.64, "docs/build.md": 0.33, "docs/caching.md": 0.18 },
  "make responses faster": { "docs/streaming.md": 0.71, "runbooks/latency.md": 0.52, "docs/caching.md": 0.29 },
  "handle 429 throttle": { "runbooks/limits.md": 0.77, "runbooks/latency.md": 0.31, "docs/caching.md": 0.16 },
};

const SUGGESTIONS = ["reduce build memory", "make responses faster", "handle 429 throttle"];

function cosine(query: string, chunk: Chunk): number {
  const words = query.toLowerCase().split(/\W+/).filter((w) => w.length > 2);
  if (!words.length) return 0;
  let dot = 0;
  let cn = 0;
  words.forEach((w) => {
    dot += chunk.terms[w] ?? 0;
  });
  Object.values(chunk.terms).forEach((v) => {
    cn += v * v;
  });
  return dot / (Math.sqrt(words.length) * Math.sqrt(cn || 1) || 1);
}

export default function VectorSearch({
  theme = "dark",
  accent = { h: 254, s: 0.59, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [query, setQuery] = useState("reduce build memory");
  const [topK, setTopK] = useState(3);
  const [minScore, setMinScore] = useState(0.1);

  const terms = query.toLowerCase().split(/\W+/).filter((w) => w.length > 2);
  const ranked = useMemo(() => {
    const preset = PRESET_SCORES[query.trim().toLowerCase()];
    return CHUNKS.map((chunk) => ({
      chunk,
      score: preset ? preset[chunk.path] ?? cosine(query, chunk) * 0.2 : cosine(query, chunk),
    }))
      .filter((row) => row.score >= minScore - 0.001)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }, [query, topK, minScore]);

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
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
            <circle cx="11" cy="11" r="6" />
            <path d="m20 20-3-3" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Semantic search</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted }}>{CHUNKS.length} CHUNKS</span>
        </div>

        <label style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 6, border: `1px solid ${t.line}`, background: t.sunken, borderRadius: 8, padding: "7px 8px" }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
            <circle cx="11" cy="11" r="6" />
            <path d="m20 20-3-3" />
          </svg>
          <input value={query} onChange={(e) => setQuery(e.target.value)} style={{ flex: 1, border: 0, outline: "none", background: "transparent", color: t.ink, font: "inherit", fontSize: 12, minWidth: 0 }} />
          {query && (
            <button type="button" aria-label="Clear" onClick={() => setQuery("")} style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", fontSize: 12 }}>
              ×
            </button>
          )}
        </label>
        <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
          {SUGGESTIONS.map((s) => {
            const on = query === s;
            return (
              <button key={s} type="button" onClick={() => setQuery(s)} style={{ border: `1px solid ${on ? t.accent : t.line}`, background: on ? t.accent : "transparent", color: on ? "#141414" : t.ink2, borderRadius: 8, padding: "4px 8px", font: "inherit", fontSize: 11, cursor: "pointer" }}>
                {s}
              </button>
            );
          })}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
          <Slider t={t} label="TOP K" value={topK} min={1} max={6} step={1} display={String(topK)} onChange={setTopK} />
          <Slider t={t} label="MIN SCORE" value={minScore} min={0} max={0.8} step={0.05} display={minScore.toFixed(2)} onChange={setMinScore} />
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontSize: 12 }}>
          <span>{ranked.length} matches</span>
          <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>cosine · {terms.length} query terms</span>
        </div>
        <div style={{ marginTop: 6, display: "flex", flexDirection: "column", gap: 10 }}>
          {ranked.map((row, i) => (
            <div key={row.chunk.path}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontFamily: MONO, fontSize: 10.5, color: t.ink2, flex: 1 }}>{row.chunk.path}</span>
                <span style={{ width: 72, height: 4, borderRadius: 2, background: t.raised }}>
                  <span style={{ display: "block", width: `${Math.max(6, row.score * 100)}%`, height: "100%", borderRadius: 2, background: t.accent, opacity: i === 0 ? 1 : 0.45, boxShadow: i === 0 ? t.accentGlow : "none" }} />
                </span>
                <span style={{ fontFamily: MONO, fontSize: 11, width: 32, textAlign: "right" }}>{row.score.toFixed(2)}</span>
              </div>
              <p style={{ margin: "4px 0 0", fontSize: 12, lineHeight: 1.4, color: t.ink }}>
                {highlight(row.chunk.text, terms, t.accent)}
              </p>
            </div>
          ))}
          {ranked.length === 0 && <div style={{ fontSize: 12, color: t.muted }}>No chunks above {minScore.toFixed(2)}.</div>}
        </div>
      </div>
    </div>
  );
}

function highlight(text: string, terms: string[], color: string) {
  if (!terms.length) return text;
  const re = new RegExp(`(${terms.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "ig");
  const bits = text.split(re);
  return bits.map((bit, i) =>
    terms.some((w) => w.toLowerCase() === bit.toLowerCase()) ? (
      <span key={i} style={{ color, fontWeight: 600 }}>{bit}</span>
    ) : (
      <span key={i}>{bit}</span>
    ),
  );
}

function Slider({
  t,
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  t: ReturnType<typeof kit>;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (n: number) => void;
}) {
  const pct = ((value - min) / (max - min || 1)) * 100;
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted }}>
        <span>{label}</span>
        <span style={{ color: t.ink, letterSpacing: 0 }}>{display}</span>
      </div>
      <div style={{ position: "relative", height: 22, marginTop: 4 }}>
        <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 9, height: 8, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 5px)` }} />
        <div style={{ position: "absolute", left: 0, top: 10, height: 5, width: `${pct}%`, borderRadius: 3, background: t.accent, boxShadow: t.accentGlow }} />
        <div style={{ position: "absolute", top: 4, left: `calc(${pct}% - 7px)`, width: 14, height: 14, borderRadius: 99, background: "#f5f5f4", border: `2px solid ${t.accent}`, pointerEvents: "none" }} />
        <input type="range" min={min} max={max} step={step} value={value} aria-label={label} onChange={(e) => onChange(Number(e.target.value))} style={{ position: "absolute", inset: 0, width: "100%", margin: 0, opacity: 0, cursor: "pointer" }} />
      </div>
    </div>
  );
}
