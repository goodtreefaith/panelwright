"use client";

// PIN Lock — single file, no dependencies besides React 18+.
// Copy this file into your app as components/pin-lock.tsx and render <PinLock />.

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
const PIN = "2580";
const MAX_ATTEMPTS = 3;
const KEYS: string[] = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];

export default function PinLock({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [entry, setEntry] = useState("");
  const [fails, setFails] = useState(1);
  const [state, setState] = useState<"idle" | "wrong" | "ok" | "locked">("idle");

  const press = (k: string) => {
    if (state === "ok" || state === "locked") return;
    if (k === "del") {
      setEntry((e) => e.slice(0, -1));
      setState("idle");
      return;
    }
    if (!k || entry.length >= 4) return;
    const next = entry + k;
    setEntry(next);
    setState("idle");
    if (next.length === 4) {
      setTimeout(() => {
        if (next === PIN) {
          setState("ok");
        } else {
          const f = fails + 1;
          setFails(f);
          setState(f >= MAX_ATTEMPTS ? "locked" : "wrong");
          setEntry("");
        }
      }, 180);
    }
  };

  const reset = () => {
    setEntry("");
    setFails(0);
    setState("idle");
  };

  const dotColor = state === "ok" ? t.ok : state === "wrong" || state === "locked" ? t.bad : t.ink;

  return (
    <div
      style={{
        width: 300,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em", marginTop: 4 }}>
        {state === "ok" ? "Unlocked" : state === "locked" ? "Too many attempts" : "Enter your PIN"}
      </div>
      <div style={{ fontSize: 10.5, color: state === "wrong" || state === "locked" ? t.bad : t.muted, marginTop: 3, height: 14 }}>
        {state === "wrong" ? "Incorrect PIN. Try again." : state === "locked" ? "Locked for 30 seconds" : state === "ok" ? "Welcome back, Mara" : "Hint: demo PIN is 2580"}
      </div>

      <div
        key={`${state}-${fails}`}
        style={{ display: "flex", justifyContent: "center", gap: 14, margin: "14px 0 6px", animation: state === "wrong" ? "plshake 0.35s" : "none" }}
      >
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            style={{
              width: 12,
              height: 12,
              borderRadius: 999,
              border: `1.5px solid ${i < entry.length || state === "ok" ? dotColor : t.line}`,
              background: i < entry.length || state === "ok" ? dotColor : "transparent",
              transition: "all 0.12s",
            }}
          />
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "center", gap: 5, alignItems: "center", marginBottom: 12 }}>
        {Array.from({ length: MAX_ATTEMPTS }).map((_, i) => (
          <span key={i} style={{ width: 14, height: 3, borderRadius: 999, background: i < fails ? t.bad : t.line }} />
        ))}
        <span style={{ fontSize: 9.5, fontFamily: MONO, color: t.muted, marginLeft: 4, fontVariantNumeric: "tabular-nums" }}>
          {Math.max(0, MAX_ATTEMPTS - fails)} left
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, padding: "0 14px" }}>
        {KEYS.map((k, idx) =>
          k === "" ? (
            <span key={idx} />
          ) : (
            <button
              key={idx}
              onClick={() => press(k)}
              aria-label={k === "del" ? "Delete digit" : `Digit ${k}`}
              style={{
                height: 42,
                borderRadius: 11,
                border: `1px solid ${t.line}`,
                background: t.panel,
                color: t.ink,
                fontSize: k === "del" ? 14 : 17,
                fontWeight: 500,
                fontFamily: MONO,
                cursor: "pointer",
                transition: "transform 0.08s",
              }}
            >
              {k === "del" ? (
                <svg width="20" height="16" viewBox="0 0 20 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: "block", margin: "0 auto" }}>
                  <path d="M7 2.5 H17 A1.5 1.5 0 0 1 18.5 4 V12 A1.5 1.5 0 0 1 17 13.5 H7 L1.5 8 Z M10 5.5 L14 10.5 M14 5.5 L10 10.5" />
                </svg>
              ) : (
                k
              )}
            </button>
          ),
        )}
      </div>

      {(state === "ok" || state === "locked") && (
        <button onClick={reset} aria-label="Reset demo" style={{ marginTop: 12, border: 0, background: "transparent", color: t.accent, fontSize: 10.5, fontFamily: MONO, cursor: "pointer" }}>
          reset demo
        </button>
      )}
      <style>{`@keyframes plshake{0%,100%{transform:translateX(0)}20%{transform:translateX(-7px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(3px)}}`}</style>
    </div>
  );
}
