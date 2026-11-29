"use client";

// No Results — single file, no dependencies besides React 18+.
// Copy this file into your app as components/no-results.tsx and render <NoResults />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = "ui-monospace, monospace";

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
          <button aria-label="Clear search" onClick={clear} style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", fontSize: 14, lineHeight: 1, padding: 0 }}>
            ×
          </button>
        )}
      </div>

      <div style={{ textAlign: "center", padding: "22px 6px 6px" }}>
        {found ? (
          <>
            <div style={{ width: 38, height: 38, margin: "0 auto", borderRadius: 11, background: `${t.ok}1c`, color: t.ok, display: "grid", placeItems: "center", fontWeight: 700 }}>✓</div>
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
                  style={{ border: `1px solid ${t.line}`, background: t.panel, color: t.ink2, borderRadius: 999, padding: "4px 10px", fontSize: 10.5, fontFamily: "inherit", cursor: "pointer" }}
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
