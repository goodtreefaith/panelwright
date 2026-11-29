"use client";

// Reaction Bar — single file, no dependencies besides React 18+.
// Copy this file into your app as components/reaction-bar.tsx and render <ReactionBar />.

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

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Kind = "spark" | "heart" | "rocket" | "eyes" | "fire" | "clap";

const BASE: { id: Kind; n: number; shown: boolean }[] = [
  { id: "spark", n: 14, shown: true },
  { id: "heart", n: 9, shown: true },
  { id: "rocket", n: 4, shown: true },
  { id: "eyes", n: 0, shown: true },
  { id: "fire", n: 0, shown: false },
  { id: "clap", n: 0, shown: false },
];

const NAMES = ["Leo", "Maya", "Noor", "Sam", "Ivy", "Hana", "Ava"];

export default function ReactionBar({
  theme = "dark",
  accent = { h: 343, s: 0.72, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [rows, setRows] = useState(BASE);
  const [mine, setMine] = useState<Kind | null>(null);
  const [more, setMore] = useState(false);
  const [who, setWho] = useState(false);

  const total = rows.reduce((s, r) => s + r.n, 0);
  const visible = rows.filter((r) => r.shown || r.n > 0);

  const toggle = (id: Kind) => {
    setRows((list) =>
      list.map((r) => {
        if (r.id === id) return { ...r, n: r.n + (mine === id ? -1 : 1), shown: true };
        if (r.id === mine) return { ...r, n: Math.max(0, r.n - 1) };
        return r;
      }),
    );
    setMine((cur) => (cur === id ? null : id));
    setMore(false);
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

      <div style={{ position: "relative", display: "flex", gap: 10 }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: t.accent,
            color: t.dark ? "#0a0a0a" : "#fff",
            display: "grid",
            placeItems: "center",
            fontSize: 12,
            fontWeight: 750,
            flexShrink: 0,
            boxShadow: t.accentGlow,
          }}
        >
          NH
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 650 }}>Noor Haddad</div>
          <div style={{ fontSize: 10.5, color: t.muted, marginTop: 1 }}>#launch · 12m</div>
        </div>
      </div>

      <p style={{ position: "relative", margin: "12px 0 0", fontSize: 13, lineHeight: 1.45 }}>
        v2.8 is live. Huge thanks to everyone who stayed late for the podium redesign.
      </p>

      <div style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: 6, marginTop: 14 }}>
        {visible.map((r) => {
          const on = mine === r.id;
          return (
            <button
              key={r.id}
              onClick={() => toggle(r.id)}
              aria-pressed={on}
              aria-label={r.id}
              style={{
                border: `1px solid ${on ? t.accent : t.line}`,
                background: on ? t.accentSoft : t.raised,
                color: t.ink,
                borderRadius: 8,
                padding: "4px 8px",
                font: "inherit",
                fontSize: 11,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                boxShadow: on ? t.accentGlow : "none",
                fontFamily: MONO,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              <Glyph kind={r.id} color={r.id === "heart" ? t.bad : t.accent} />
              {r.n > 0 && r.n}
            </button>
          );
        })}
        <div style={{ position: "relative" }}>
          <button
            onClick={() => setMore((v) => !v)}
            aria-label="More reactions"
            aria-expanded={more}
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              border: `1px solid ${t.line}`,
              background: t.raised,
              color: t.ink2,
              cursor: "pointer",
              display: "grid",
              placeItems: "center",
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
          {more && (
            <div
              style={{
                position: "absolute",
                top: 34,
                left: 0,
                zIndex: 2,
                display: "flex",
                gap: 4,
                padding: 4,
                borderRadius: 8,
                background: t.raised,
                border: `1px solid ${t.lineStrong}`,
              }}
            >
              {(["fire", "clap"] as const).map((id) => (
                <button
                  key={id}
                  onClick={() => toggle(id)}
                  aria-label={id}
                  style={{ width: 28, height: 28, border: 0, borderRadius: 6, background: "transparent", cursor: "pointer", display: "grid", placeItems: "center" }}
                >
                  <Glyph kind={id} color={t.accent} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 14, paddingTop: 10, borderTop: `1px solid ${t.line}`, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontFamily: MONO, fontSize: 22, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{total}</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>reactions</span>
        <button
          onClick={() => setWho((v) => !v)}
          style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, font: "inherit", fontSize: 11, cursor: "pointer", padding: 0 }}
        >
          Leo, Maya and {Math.max(0, total - 2)} others
        </button>
      </div>
      {who && (
        <div style={{ position: "relative", marginTop: 8, display: "flex", flexWrap: "wrap", gap: 6 }}>
          {NAMES.slice(0, Math.min(NAMES.length, total)).map((name) => (
            <span key={name} style={{ fontSize: 10.5, color: t.ink2, background: t.raised, border: `1px solid ${t.line}`, borderRadius: 6, padding: "3px 7px" }}>
              {name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function Glyph({ kind, color }: { kind: Kind; color: string }) {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {kind === "spark" && (
        <>
          <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />
        </>
      )}
      {kind === "heart" && <path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" fill={color} stroke="none" />}
      {kind === "rocket" && (
        <>
          <path d="M14 4c3 1 5 5 5 8-3 0-6-1-8-3" />
          <path d="M9 10 4 14l2 1 1 2 4-5" />
          <path d="M14 14c-2 2-3 5-3 8 3 0 7-2 8-5" />
        </>
      )}
      {kind === "eyes" && (
        <>
          <path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z" />
          <circle cx="12" cy="12" r="2.2" fill={color} />
        </>
      )}
      {kind === "fire" && <path d="M12 3s4 4 4 8a4 4 0 0 1-8 0c0-2 2-3 2-5 2 1 2 3 2 3s2-2 0-6z" />}
      {kind === "clap" && (
        <>
          <path d="M8 13V7M12 13V5M16 13V8" />
          <path d="M7 13c0 5 2 7 5 7s5-2 5-7" />
        </>
      )}
    </svg>
  );
}
