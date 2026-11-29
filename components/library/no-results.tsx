"use client";

// No Results — single file, no dependencies besides React 18+.
// Copy this file into your app as components/no-results.tsx and render <NoResults />.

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

const Ico = ({ d, s = 12, w = 2 }: { d: string; s?: number; w?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0, display: "block" }}>
    <path d={d} />
  </svg>
);
const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const XMARK = "M6 6l12 12M18 6L6 18";

const SUGGESTIONS: string[] = ["invoice template", "billing settings", "payment methods", "tax forms", "receipts"];

export default function NoResults({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [query, setQuery] = useState("invoce tempalte");
  const [found, setFound] = useState<string | null>(null);

  const clear = () => {
    setQuery("");
    setFound(null);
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
      <div style={{ display: "flex", alignItems: "center", gap: 8, height: 34, padding: "0 10px", border: `1px solid ${t.line}`, background: t.panel, borderRadius: 9 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.muted} strokeWidth="2.2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          value={query}
          aria-label="Search"
          placeholder="Search help articles"
          onChange={(e) => {
            setQuery(e.target.value);
            setFound(null);
          }}
          style={{ flex: 1, minWidth: 0, border: 0, outline: "none", background: "transparent", color: t.ink, fontSize: 11.5, fontFamily: "inherit" }}
        />
        {query && (
          <button aria-label="Clear search" onClick={clear} style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 0, display: "grid", placeItems: "center" }}>
            <Ico d={XMARK} s={13} />
          </button>
        )}
      </div>

      <div style={{ textAlign: "center", padding: "22px 6px 6px" }}>
        {found ? (
          <>
            <div style={{ width: 38, height: 38, margin: "0 auto", borderRadius: 11, background: `${t.ok}1c`, color: t.ok, display: "grid", placeItems: "center" }}><Ico d={CHECK} s={18} /></div>
            <div style={{ fontSize: 14, fontWeight: 600, marginTop: 11 }}>3 results for “{found}”</div>
            <div style={{ fontSize: 11, color: t.muted, marginTop: 4 }}>Here you&apos;d render the results list.</div>
            <button onClick={clear} style={{ marginTop: 12, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, borderRadius: 6, padding: "3px 9px", fontSize: 10, fontFamily: MONO, cursor: "pointer" }}>
              reset
            </button>
          </>
        ) : (
          <>
            <div style={{ width: 38, height: 38, margin: "0 auto", borderRadius: 11, background: t.panel, border: `1px solid ${t.line}`, color: t.muted, display: "grid", placeItems: "center" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5M8.5 8.5l5 5m0-5l-5 5" />
              </svg>
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em", marginTop: 11, wordBreak: "break-word" }}>
              {query ? <>No results for “{query}”</> : "Start typing to search"}
            </div>
            <div style={{ fontSize: 11, color: t.muted, marginTop: 4, lineHeight: 1.5 }}>
              Check the spelling or try a broader term.
            </div>

            <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted, marginTop: 16 }}>
              Try instead
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center", marginTop: 8 }}>
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  aria-label={`Search for ${s}`}
                  onClick={() => {
                    setQuery(s);
                    setFound(s);
                  }}
                  style={{ border: `1px solid ${t.line}`, background: t.panel, color: t.ink2, borderRadius: 6, padding: "4px 10px", fontSize: 10.5, fontFamily: "inherit", cursor: "pointer" }}
                >
                  {s}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
