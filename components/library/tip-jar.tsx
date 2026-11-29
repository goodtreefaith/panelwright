"use client";

// Tip Jar — single file, no dependencies besides React 18+.
// Copy this file into your app as components/tip-jar.tsx and render <TipJar />.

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

const AMOUNTS: { value: number; label: string; icon: string }[] = [
  { value: 3, label: "A coffee", icon: "M5 9h11v5a5 5 0 01-5 5h-1a5 5 0 01-5-5V9zM16 10h1.5a2.5 2.5 0 010 5H16M8 3v3M11 3v3M14 3v3" },
  { value: 5, label: "A treat", icon: "M12 3a9 9 0 109 9 3 3 0 01-3-3 3 3 0 01-3-3 3 3 0 01-3-3zM8.5 11v.01M12 15v.01M15.5 13v.01M9 16v.01" },
  { value: 10, label: "A lunch", icon: "M3 11l9-6 9 6M4 11h16v2H4zM5 13l1 6h12l1-6" },
];

export default function TipJar({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [amount, setAmount] = useState(5);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const [total, setTotal] = useState(284);

  const send = () => {
    setSent(true);
    setTotal((n) => n + amount);
  };

  return (
    <div
      style={{
        width: 320,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 36, height: 36, borderRadius: 999, background: "hsl(36 80% 52%)", color: "#fff", display: "grid", placeItems: "center", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
          MJ
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600 }}>Support Mina Jo</div>
          <div style={{ fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
            ${total} from 61 supporters this month
          </div>
        </div>
      </div>

      {sent ? (
        <div style={{ textAlign: "center", padding: "22px 0 6px" }}>
          <svg width="30" height="30" viewBox="0 0 24 24" fill={t.accent} aria-hidden="true" style={{ display: "block", margin: "0 auto", animation: "tjpop .4s cubic-bezier(.2,1.4,.4,1)" }}>
            <path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" />
          </svg>
          <div style={{ fontSize: 14, fontWeight: 600, marginTop: 8 }}>Thanks for the ${amount}!</div>
          <div style={{ fontSize: 11, color: t.muted, marginTop: 3 }}>Mina will see your note right away.</div>
          <button
            onClick={() => {
              setSent(false);
              setNote("");
            }}
            style={{ marginTop: 14, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, borderRadius: 6, padding: "4px 10px", fontSize: 11, fontFamily: "inherit", cursor: "pointer" }}
          >
            Send another tip
          </button>
        </div>
      ) : (
        <>
          <div role="radiogroup" aria-label="Tip amount" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 7, marginTop: 14 }}>
            {AMOUNTS.map((a) => {
              const on = a.value === amount;
              return (
                <button
                  key={a.value}
                  role="radio"
                  aria-checked={on}
                  aria-label={`Tip $${a.value}`}
                  onClick={() => setAmount(a.value)}
                  style={{
                    padding: "10px 0 9px",
                    borderRadius: 10,
                    border: `1px solid ${on ? t.ink : t.line}`,
                    background: on ? t.ink : "transparent",
                    color: on ? t.bg : t.ink,
                    cursor: "pointer",
                    fontFamily: "inherit",
                    transition: "all .14s ease",
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: "block", margin: "0 auto" }}>
                    <path d={a.icon} />
                  </svg>
                  <div style={{ fontSize: 15, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums", marginTop: 3 }}>${a.value}</div>
                  <div style={{ fontSize: 9, marginTop: 1, opacity: 0.7 }}>{a.label}</div>
                </button>
              );
            })}
          </div>

          <input
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, 80))}
            aria-label="Optional note"
            placeholder="Add a note (optional)"
            style={{ width: "100%", boxSizing: "border-box", height: 32, marginTop: 10, padding: "0 10px", borderRadius: 8, border: `1px solid ${t.line}`, background: t.panel, color: t.ink, fontSize: 11.5, fontFamily: "inherit", outline: "none" }}
          />

          <button
            onClick={send}
            aria-label={`Send $${amount} tip`}
            style={{ marginTop: 10, width: "100%", height: 34, border: 0, borderRadius: 8, background: t.accent, color: t.bg, fontSize: 12, fontWeight: 600, fontFamily: "inherit", cursor: "pointer" }}
          >
            Send ${amount} tip
          </button>
          <div style={{ marginTop: 8, textAlign: "center", fontSize: 10.5, color: t.muted }}>
            100% goes to Mina. The $0.30 card fee is extra.
          </div>
        </>
      )}

      <style>{`@keyframes tjpop{from{transform:scale(.3);opacity:0}to{transform:scale(1);opacity:1}}`}</style>
    </div>
  );
}
