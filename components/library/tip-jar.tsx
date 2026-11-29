"use client";

// Tip Jar — single file, no dependencies besides React 18+.
// Copy this file into your app as components/tip-jar.tsx and render <TipJar />.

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

const AMOUNTS: { value: number; label: string; emoji: string }[] = [
  { value: 3, label: "A coffee", emoji: "☕" },
  { value: 5, label: "A treat", emoji: "🍪" },
  { value: 10, label: "A lunch", emoji: "🥪" },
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
          <div style={{ fontSize: 10, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
            ${total} from 61 supporters this month
          </div>
        </div>
      </div>

      {sent ? (
        <div style={{ textAlign: "center", padding: "22px 0 6px" }}>
          <div style={{ fontSize: 28, animation: "tjpop .4s cubic-bezier(.2,1.4,.4,1)" }}>💛</div>
          <div style={{ fontSize: 14, fontWeight: 600, marginTop: 8 }}>Thanks for the ${amount}!</div>
          <div style={{ fontSize: 11, color: t.muted, marginTop: 3 }}>Mina will see your note right away.</div>
          <button
            onClick={() => {
              setSent(false);
              setNote("");
            }}
            style={{ marginTop: 14, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, borderRadius: 6, padding: "3px 9px", fontSize: 10, fontFamily: MONO, cursor: "pointer" }}
          >
            tip again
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
                  <div style={{ fontSize: 16 }}>{a.emoji}</div>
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
            style={{ marginTop: 10, width: "100%", height: 34, border: 0, borderRadius: 8, background: t.accent, color: "#fff", fontSize: 12, fontWeight: 600, fontFamily: "inherit", cursor: "pointer" }}
          >
            Send ${amount} tip
          </button>
          <div style={{ marginTop: 8, textAlign: "center", fontSize: 9.5, color: t.muted, fontFamily: MONO }}>
            100% goes to Mina · $0.30 card fee not included
          </div>
        </>
      )}

      <style>{`@keyframes tjpop{from{transform:scale(.3);opacity:0}to{transform:scale(1);opacity:1}}`}</style>
    </div>
  );
}
