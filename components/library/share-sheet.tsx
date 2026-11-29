"use client";

// Share Sheet — single file, no dependencies besides React 18+.
// Copy this file into your app as components/share-sheet.tsx and render <ShareSheet />.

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

const PEOPLE = [
  { ini: "MC", name: "Maya" },
  { ini: "LP", name: "Leo" },
  { ini: "NH", name: "Noor" },
  { ini: "SR", name: "Sam" },
  { ini: "IO", name: "Ivy" },
  { ini: "HS", name: "Hana" },
];

const ACCESS = ["Anyone with the link", "Team only", "Only people you pick"] as const;

export default function ShareSheet({
  theme = "dark",
  accent = { h: 221, s: 0.68, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const on = t.dark ? "#0a0a0a" : "#fff";
  const [picked, setPicked] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [access, setAccess] = useState<(typeof ACCESS)[number]>("Anyone with the link");
  const [menu, setMenu] = useState(false);
  const [sent, setSent] = useState(false);

  const toggle = (name: string) => {
    setSent(false);
    setPicked((cur) => (cur.includes(name) ? cur.filter((n) => n !== name) : [...cur, name]));
  };

  const send = () => {
    if (picked.length === 0) return;
    setSent(true);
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

      <div style={{ position: "relative", width: 36, height: 4, borderRadius: 2, background: t.lineStrong, margin: "0 auto 12px" }} />

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="6" cy="12" r="2" />
          <circle cx="16" cy="7" r="2" />
          <circle cx="16" cy="17" r="2" />
          <path d="m8 11 6-3M8 13l6 3" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Share widget</span>
      </div>

      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 16 }}>
        {PEOPLE.map((p, i) => {
          const onP = picked.includes(p.name);
          return (
            <button
              key={p.ini}
              onClick={() => toggle(p.name)}
              aria-pressed={onP}
              style={{ border: 0, background: "transparent", color: t.ink, font: "inherit", cursor: "pointer", padding: 0, width: 46 }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  margin: "0 auto",
                  borderRadius: "50%",
                  background: shade(accent, 68 - i * 5),
                  color: on,
                  display: "grid",
                  placeItems: "center",
                  fontSize: 11,
                  fontWeight: 750,
                  boxShadow: onP ? `0 0 0 2px ${t.bg}, 0 0 0 3.5px ${t.accent}` : "none",
                }}
              >
                {p.ini}
              </div>
              <div style={{ marginTop: 5, fontSize: 10, color: onP ? t.ink : t.ink2 }}>{p.name}</div>
            </button>
          );
        })}
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 16,
          display: "flex",
          alignItems: "center",
          gap: 8,
          borderRadius: 12,
          border: `1px solid ${t.line}`,
          background: t.sunken,
          padding: "7px 7px 7px 10px",
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <path d="M10 13a5 5 0 0 0 7 .5l2-2a5 5 0 0 0-7-7l-1 1" />
          <path d="M14 11a5 5 0 0 0-7-.5l-2 2a5 5 0 0 0 7 7l1-1" />
        </svg>
        <span style={{ flex: 1, fontFamily: MONO, fontSize: 11.5 }}>oversight.app/w/leaderb...</span>
        <button
          onClick={() => setCopied(true)}
          style={{
            border: 0,
            borderRadius: 8,
            background: t.raised,
            color: t.ink,
            font: "inherit",
            fontSize: 11,
            fontWeight: 650,
            padding: "6px 8px",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            borderStyle: "solid",
            borderWidth: 1,
            borderColor: t.line,
          }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <rect x="9" y="9" width="11" height="11" rx="2" />
            <path d="M5 15V5h10" />
          </svg>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 11.5, color: t.muted }}>Who can open</span>
        <div style={{ marginLeft: "auto", position: "relative" }}>
          <button
            onClick={() => setMenu((v) => !v)}
            aria-expanded={menu}
            style={{
              border: 0,
              background: "transparent",
              color: t.ink,
              font: "inherit",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            {access}
            <svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke={t.muted} strokeWidth="1.4" aria-hidden>
              <path d="M2 3.5 5 6.5 8 3.5" />
            </svg>
          </button>
          {menu && (
            <div style={{ position: "absolute", right: 0, top: 26, zIndex: 2, minWidth: 170, background: t.raised, border: `1px solid ${t.lineStrong}`, borderRadius: 8, padding: 4 }}>
              {ACCESS.map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    setAccess(item);
                    setMenu(false);
                  }}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    border: 0,
                    borderRadius: 5,
                    background: item === access ? t.accentSoft : "transparent",
                    color: item === access ? t.accent : t.ink,
                    font: "inherit",
                    fontSize: 11.5,
                    padding: "6px 8px",
                    cursor: "pointer",
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <button
        onClick={send}
        disabled={picked.length === 0}
        style={{
          position: "relative",
          marginTop: 14,
          width: "100%",
          borderRadius: 8,
          border: `1px solid ${t.line}`,
          background: picked.length ? t.accent : t.raised,
          color: picked.length ? on : t.ink2,
          font: "inherit",
          fontSize: 12.5,
          fontWeight: 600,
          padding: "10px 12px",
          cursor: picked.length ? "pointer" : "default",
          display: "inline-flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 6,
          boxShadow: picked.length ? t.accentGlow : "none",
        }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M3 11.5 21 3l-7 18-2.5-7.2L3 11.5z" />
        </svg>
        {sent ? `Sent to ${picked.length}` : picked.length ? `Send to ${picked.join(", ")}` : "Pick people to send to"}
      </button>
    </div>
  );
}
