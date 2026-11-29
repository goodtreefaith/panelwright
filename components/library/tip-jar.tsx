"use client";

// Tip Jar — single file, no dependencies besides React 18+.
// Copy this file into your app as components/tip-jar.tsx and render <TipJar />.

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

const PRICE = 3;
const GOAL = 500;
const COUNTS = [1, 3, 5, 10];

type Tip = { ini: string; name: string; count: number; amount: number; note?: string };

const START: Tip[] = [
  { ini: "OB", name: "Ola", count: 5, amount: 15, note: "Your tutorials saved my thesis" },
  { ini: "TM", name: "Tess", count: 1, amount: 3 },
  { ini: "RM", name: "Raj", count: 3, amount: 9, note: "More livestreams please" },
];

export default function TipJar({
  theme = "dark",
  accent = { h: 149, s: 0.77, v: 0.85 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const on = t.dark ? "#042014" : "#fff";
  const [count, setCount] = useState(3);
  const [note, setNote] = useState("");
  const [raised, setRaised] = useState(342);
  const [supporters, setSupporters] = useState(44);
  const [tips, setTips] = useState<Tip[]>(START);
  const [thanks, setThanks] = useState(false);

  const pct = Math.min(100, Math.round((raised / GOAL) * 100));
  const cost = count * PRICE;

  const support = () => {
    setRaised((n) => n + cost);
    setSupporters((n) => n + 1);
    setTips((rows) => [{ ini: "Y", name: "You", count, amount: cost, note: note.trim() || undefined }, ...rows]);
    setNote("");
    setThanks(true);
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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(80% 40% at 20% 20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <path d="M8 3h8v4a4 4 0 0 1-8 0V3z" />
          <path d="M8 5H6a3 3 0 0 0 0 6h12a3 3 0 0 0 0-6h-2" />
          <path d="M7 11c.4 5 2 8 5 8s4.6-3 5-8" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Support Juniper&apos;s studio</span>
      </div>

      <div style={{ position: "relative", display: "flex", gap: 12, marginTop: 12, alignItems: "center" }}>
        <div style={{ width: 54, height: 68, position: "relative", flexShrink: 0 }}>
          <div style={{ position: "absolute", left: 14, top: 0, width: 26, height: 7, borderRadius: 2, background: t.lineStrong }} />
          <div style={{ position: "absolute", left: 8, top: 8, right: 8, bottom: 0, borderRadius: "6px 6px 12px 12px", border: `1.5px solid ${t.lineStrong}`, overflow: "hidden", background: t.sunken }}>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${pct}%`, background: t.accent }}>
              <span style={{ position: "absolute", left: 6, top: 6, width: 4, height: 4, borderRadius: "50%", background: "rgba(255,255,255,0.45)" }} />
              <span style={{ position: "absolute", right: 7, top: 14, width: 3, height: 3, borderRadius: "50%", background: "rgba(255,255,255,0.35)" }} />
              <span style={{ position: "absolute", left: 10, bottom: 8, width: 5, height: 5, borderRadius: "50%", background: "rgba(255,255,255,0.28)" }} />
            </div>
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
            <span style={{ fontFamily: MONO, fontSize: 30, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>${raised}</span>
            <span style={{ fontSize: 13, color: t.ink2 }}>of ${GOAL}</span>
          </div>
          <div style={{ position: "relative", height: 6, marginTop: 8, borderRadius: 3, background: t.raised }}>
            <div style={{ width: `${pct}%`, height: "100%", borderRadius: 3, background: t.accent, boxShadow: t.accentGlow }} />
            <div style={{ position: "absolute", left: `${pct}%`, right: 0, top: 0, bottom: 0, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 4px)`, opacity: 0.8 }} />
          </div>
          <div style={{ marginTop: 6, fontSize: 11, color: t.muted }}>{pct}% of the monthly goal · {supporters} supporters</div>
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 6, marginTop: 14 }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="1.8" aria-hidden>
          <path d="M6 9h12v8a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V9z" />
          <path d="M8 9V7a4 4 0 0 1 8 0v2" />
        </svg>
        <span style={{ color: t.muted, fontSize: 12 }}>×</span>
        {COUNTS.map((n) => {
          const onN = count === n;
          return (
            <button
              key={n}
              onClick={() => {
                setCount(n);
                setThanks(false);
              }}
              aria-pressed={onN}
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                border: `1px solid ${onN ? t.accent : t.line}`,
                background: onN ? t.accent : "transparent",
                color: onN ? on : t.ink2,
                font: "inherit",
                fontFamily: MONO,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: onN ? t.accentGlow : "none",
              }}
            >
              {n}
            </button>
          );
        })}
      </div>

      <input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Say something nice (optional)"
        aria-label="Note"
        style={{
          position: "relative",
          marginTop: 12,
          width: "100%",
          boxSizing: "border-box",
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
        onClick={support}
        style={{
          position: "relative",
          marginTop: 10,
          width: "100%",
          border: 0,
          borderRadius: 8,
          background: t.accent,
          color: on,
          font: "inherit",
          fontSize: 13.5,
          fontWeight: 700,
          padding: "11px 12px",
          cursor: "pointer",
          boxShadow: t.accentGlow,
          display: "inline-flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 6,
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={on} strokeWidth="2" aria-hidden>
          <circle cx="8" cy="9" r="2.4" />
          <circle cx="16" cy="9" r="2.4" />
          <path d="M4 18c.5-2.6 2-4 4-4s3.5 1.4 4 4M12 18c.5-2.6 2-4 4-4s3.5 1.4 4 4" />
        </svg>
        {thanks ? "Thank you" : `Support $${cost}`}
      </button>

      <div style={{ position: "relative", marginTop: 8 }}>
        {tips.map((tip, i) => (
          <div key={`${tip.ini}-${i}`} style={{ display: "flex", gap: 8, padding: "8px 0", borderTop: i === 0 ? "none" : `1px solid ${t.line}` }}>
            <span style={{ width: 28, height: 28, borderRadius: "50%", background: t.accentSoft, color: t.accent, display: "grid", placeItems: "center", fontSize: 9, fontWeight: 750, flexShrink: 0 }}>{tip.ini}</span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: "block", fontSize: 12.5 }}>
                <b style={{ fontWeight: 700 }}>{tip.name}</b>{" "}
                <span style={{ color: t.ink2 }}>bought {tip.count} {tip.count === 1 ? "coffee" : "coffees"}</span>
              </span>
              {tip.note && <span style={{ display: "block", marginTop: 2, fontSize: 11.5, color: t.muted }}>&ldquo;{tip.note}&rdquo;</span>}
            </span>
            <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>${tip.amount}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
