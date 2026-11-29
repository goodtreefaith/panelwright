"use client";

// Swipe Deck — single file, no dependencies besides React 18+.
// Copy this file into your app as components/swipe-deck.tsx and render <SwipeDeck />.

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

type Card = { ini: string; name: string; role: string; city: string; tags: string[]; mutual: number };
type Act = "pass" | "like";

const DECK: Card[] = [
  { ini: "AR", name: "Ava Romero", role: "Product Designer", city: "Lisbon", tags: ["Figma", "Motion", "Climbing"], mutual: 12 },
  { ini: "JL", name: "Jonah Lee", role: "Brand Designer", city: "Berlin", tags: ["Type", "Poster", "Cycling"], mutual: 4 },
  { ini: "SK", name: "Sable Khan", role: "iOS Engineer", city: "Toronto", tags: ["Swift", "Motion", "Tea"], mutual: 9 },
  { ini: "PN", name: "Priya Nair", role: "Researcher", city: "London", tags: ["Interviews", "Notes", "Film"], mutual: 6 },
  { ini: "OH", name: "Omar Haddad", role: "Founding PM", city: "Dubai", tags: ["Roadmaps", "Writing", "Run"], mutual: 3 },
];

export default function SwipeDeck({
  theme = "dark",
  accent = { h: 343, s: 0.72, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [index, setIndex] = useState(0);
  const [sent, setSent] = useState(0);
  const [history, setHistory] = useState<Act[]>([]);
  const card = DECK[index];

  const act = (kind: Act) => {
    if (!card) return;
    setHistory((h) => [...h, kind]);
    if (kind === "like") setSent((n) => n + 1);
    setIndex((i) => i + 1);
  };

  const undo = () => {
    if (history.length === 0 || index === 0) return;
    const last = history[history.length - 1];
    if (last === "like") setSent((n) => Math.max(0, n - 1));
    setHistory((h) => h.slice(0, -1));
    setIndex((i) => i - 1);
  };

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(90% 40% at 50% 110%, ${t.accent}22, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <circle cx="9" cy="8" r="3" />
          <path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5S14 16 14.6 19" />
          <path d="M17 8v6M14 11h6" stroke={t.accent} strokeWidth="2" fill="none" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>People to meet</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {Math.min(index + 1, DECK.length)}/{DECK.length} · {sent} SENT
        </span>
      </div>

      {card ? (
        <div
          style={{
            position: "relative",
            marginTop: 12,
            borderRadius: 16,
            overflow: "hidden",
            minHeight: 280,
            background: `linear-gradient(180deg, ${shade(accent, 62)} 0%, ${shade(accent, 42)} 100%)`,
            boxShadow: t.accentGlow,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: 14,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 36,
              transform: "translateX(-50%)",
              width: 112,
              height: 112,
              borderRadius: "50%",
              background: `radial-gradient(circle at 40% 35%, ${shade(accent, 78)} 0%, ${shade(accent, 64)}55 72%)`,
              border: "1px solid rgba(255,255,255,0.35)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              fontSize: 32,
              fontWeight: 600,
              letterSpacing: "-0.03em",
            }}
          >
            {card.ini}
          </div>
          <div style={{ fontSize: 18, fontWeight: 680, letterSpacing: "-0.02em", color: "#fff" }}>{card.name}</div>
          <div style={{ marginTop: 2, fontSize: 12, color: "rgba(255,255,255,0.82)" }}>
            {card.role} · {card.city}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
            {card.tags.map((tag) => (
              <span key={tag} style={{ fontSize: 10.5, color: "#fff", background: "rgba(0,0,0,0.22)", borderRadius: 6, padding: "3px 7px" }}>
                {tag}
              </span>
            ))}
            <span style={{ fontSize: 10.5, color: "#fff", background: "rgba(0,0,0,0.22)", borderRadius: 6, padding: "3px 7px", display: "inline-flex", alignItems: "center", gap: 4 }}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" aria-hidden>
                <circle cx="8" cy="9" r="2.4" />
                <circle cx="16" cy="9" r="2.4" />
                <path d="M4 18c.4-2.4 2-3.6 4-3.6s3.6 1.2 4 3.6M12 18c.4-2.4 2-3.6 4-3.6s3.6 1.2 4 3.6" />
              </svg>
              {card.mutual} mutual
            </span>
          </div>
        </div>
      ) : (
        <div style={{ position: "relative", marginTop: 12, minHeight: 220, borderRadius: 16, border: `1px solid ${t.line}`, display: "grid", placeItems: "center", textAlign: "center", padding: 20 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 650 }}>You are through the deck</div>
            <div style={{ marginTop: 6, fontSize: 12, color: t.muted }}>{sent} invites sent</div>
          </div>
        </div>
      )}

      <div style={{ position: "relative", display: "flex", justifyContent: "center", alignItems: "center", gap: 14, marginTop: 14 }}>
        <button
          onClick={() => act("pass")}
          disabled={!card}
          aria-label="Pass"
          style={roundBtn(t, false)}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <button onClick={undo} disabled={history.length === 0} aria-label="Undo" style={roundBtn(t, false, history.length === 0)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M8 8H4v4" strokeLinecap="round" />
            <path d="M4 12a8 8 0 1 0 2.2-5.5" strokeLinecap="round" />
          </svg>
        </button>
        <button onClick={() => act("like")} disabled={!card} aria-label="Connect" style={roundBtn(t, true)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={t.dark ? "#2a0614" : "#fff"} strokeWidth="2" aria-hidden>
            <circle cx="10" cy="8" r="3" />
            <path d="M4.5 19c.5-3 2.4-4.6 5.5-4.6" />
            <path d="M17 10v6M14 13h6" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function roundBtn(t: ReturnType<typeof kit>, primary: boolean, off = false) {
  return {
    width: primary ? 52 : 42,
    height: primary ? 52 : 42,
    borderRadius: "50%",
    border: primary ? "0" : `1px solid ${t.line}`,
    background: primary ? t.accent : t.raised,
    color: off ? t.muted : primary ? (t.dark ? "#2a0614" : "#fff") : t.ink,
    cursor: off ? "default" : "pointer",
    display: "grid",
    placeItems: "center",
    padding: 0,
    boxShadow: primary ? t.accentGlow : "none",
    opacity: off ? 0.45 : 1,
  } as const;
}
