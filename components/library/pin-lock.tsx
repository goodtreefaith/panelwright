"use client";

// Pin Lock — single file, no dependencies besides React 18+.
// Copy this file into your app as components/pin-lock.tsx and render <PinLock />.

import { useState, type KeyboardEvent } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const CODE = "1234";
const KEYS: { d: string; sub: string }[] = [
  { d: "1", sub: "" },
  { d: "2", sub: "ABC" },
  { d: "3", sub: "DEF" },
  { d: "4", sub: "GHI" },
  { d: "5", sub: "JKL" },
  { d: "6", sub: "MNO" },
  { d: "7", sub: "PQRS" },
  { d: "8", sub: "TUV" },
  { d: "9", sub: "WXYZ" },
];

export default function PinLock({
  theme = "dark",
  accent = { h: 223, s: 0.66, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [pin, setPin] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "ok">("idle");

  const unlock = () => setStatus("ok");
  const lock = () => {
    setPin("");
    setStatus("idle");
  };
  const push = (d: string) => {
    if (status === "ok") return;
    const next = (pin + d).slice(0, 4);
    setPin(next);
    if (next.length === 4) {
      if (next === CODE) setStatus("ok");
      else {
        setStatus("error");
        window.setTimeout(() => {
          setPin("");
          setStatus("idle");
        }, 420);
      }
    } else setStatus("idle");
  };
  const back = () => {
    if (status === "ok") return;
    setPin((p) => p.slice(0, -1));
    setStatus("idle");
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key >= "0" && e.key <= "9") {
      e.preventDefault();
      push(e.key);
    } else if (e.key === "Backspace") {
      e.preventDefault();
      back();
    } else if (e.key === "Enter" && status === "ok") lock();
  };

  const keyStyle = {
    width: "100%",
    aspectRatio: "1",
    borderRadius: "50%",
    border: `1px solid ${t.line}`,
    background: t.raised,
    color: t.ink,
    fontFamily: SANS,
    cursor: "pointer",
    display: "grid",
    placeItems: "center",
    padding: 0,
  } as const;

  return (
    <div
      onKeyDown={onKey}
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        position: "relative",
        overflow: "hidden",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
      }}
    >
      <style>{`@keyframes pin-shake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-7px)} 40%{transform:translateX(7px)} 60%{transform:translateX(-4px)} 80%{transform:translateX(4px)} }`}</style>
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 8 }}>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
            background: t.accentSoft,
            boxShadow: status === "ok" ? t.accentGlow : "none",
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            {status === "ok" ? (
              <>
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 7.5-2" />
              </>
            ) : (
              <>
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </>
            )}
          </svg>
        </div>
        <div style={{ marginTop: 12, fontSize: 15, fontWeight: 640, letterSpacing: "-0.02em" }}>
          {status === "ok" ? "Unlocked" : "Enter passcode"}
        </div>
        <div style={{ marginTop: 4, fontSize: 11, color: t.muted }}>
          {status === "ok" ? "Welcome back" : "Demo code: 1234"}
        </div>

        <div
          style={{
            display: "flex",
            gap: 12,
            marginTop: 16,
            animation: status === "error" ? "pin-shake .42s ease" : "none",
          }}
        >
          {[0, 1, 2, 3].map((i) => {
            const filled = i < pin.length || status === "ok";
            const color = status === "error" ? t.bad : status === "ok" ? t.accent : t.ink;
            return (
              <span
                key={i}
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: filled ? color : "transparent",
                  boxShadow: filled ? "none" : `inset 0 0 0 1.5px ${t.lineStrong}`,
                }}
              />
            );
          })}
        </div>

        {status === "ok" ? (
          <button
            type="button"
            aria-label="Lock again"
            onClick={lock}
            style={{
              marginTop: 28,
              marginBottom: 12,
              border: 0,
              borderRadius: 10,
              padding: "10px 22px",
              background: t.accent,
              color: "#141414",
              font: "inherit",
              fontSize: 13,
              fontWeight: 650,
              cursor: "pointer",
              boxShadow: t.accentGlow,
            }}
          >
            Lock
          </button>
        ) : (
          <div style={{ width: "100%", maxWidth: 292, marginTop: 18, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
            {KEYS.map((k) => (
              <button key={k.d} type="button" aria-label={k.sub ? `${k.d} ${k.sub}` : k.d} onClick={() => push(k.d)} style={keyStyle}>
                <span style={{ display: "grid", justifyItems: "center", marginTop: k.sub ? 2 : 0 }}>
                  <span style={{ fontSize: 24, fontWeight: 500, letterSpacing: "-0.03em", lineHeight: 1 }}>{k.d}</span>
                  <span style={{ height: 12, marginTop: 2, fontSize: 8, letterSpacing: "0.14em", color: t.muted }}>{k.sub}</span>
                </span>
              </button>
            ))}
            <button type="button" aria-label="Unlock with Face ID" onClick={unlock} style={{ ...keyStyle, background: "transparent", border: 0 }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                <path d="M8 3.5H5.5A2 2 0 0 0 3.5 5.5V8" />
                <path d="M16 3.5h2.5a2 2 0 0 1 2 2V8" />
                <path d="M8 20.5H5.5a2 2 0 0 1-2-2V16" />
                <path d="M16 20.5h2.5a2 2 0 0 0 2-2V16" />
                <path d="M9 10.2h.01M15 10.2h.01" strokeWidth="2.4" />
                <path d="M9.2 14.6c.8 1 1.8 1.5 2.8 1.5s2-.5 2.8-1.5" />
              </svg>
            </button>
            <button type="button" aria-label="0" onClick={() => push("0")} style={keyStyle}>
              <span style={{ fontSize: 24, fontWeight: 500, letterSpacing: "-0.03em" }}>0</span>
            </button>
            {pin.length > 0 ? (
              <button type="button" aria-label="Delete" onClick={back} style={{ ...keyStyle, background: "transparent", border: 0 }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={t.ink2} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M8 6h12a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H8l-5-6 5-6Z" />
                  <path d="m11 10 5 5M16 10l-5 5" />
                </svg>
              </button>
            ) : (
              <span />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
