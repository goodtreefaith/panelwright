"use client";

// Rate Limit — single file, no dependencies besides React 18+.
// Copy this file into your app as components/rate-limit.tsx and render <RateLimit />.

import { useEffect, useRef, useState } from "react";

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

const CAP = 20;
const SEED: ("ok" | "drop")[] = Array.from({ length: 30 }, (_, i) => (i === 12 || i === 19 ? "drop" : "ok"));

export default function RateLimit({
  theme = "dark",
  accent = { h: 41, s: 0.82, v: 0.91 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [tokens, setTokens] = useState(CAP);
  const [log, setLog] = useState<("ok" | "drop")[]>(SEED);
  const [busy, setBusy] = useState(false);
  const bag = useRef(CAP);

  useEffect(() => {
    const id = window.setInterval(() => {
      const next = Math.min(CAP, bag.current + 2);
      bag.current = next;
      setTokens(next);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const accepted = log.filter((x) => x === "ok").length;
  const dropped = log.length - accepted;

  function hit(n: number) {
    const have = bag.current;
    const take = Math.min(have, n);
    const miss = n - take;
    bag.current = have - take;
    setTokens(have - take);
    const next: ("ok" | "drop")[] = [
      ...Array.from({ length: take }, () => "ok" as const),
      ...Array.from({ length: miss }, () => "drop" as const),
    ];
    if (next.length) setLog((prev) => [...prev, ...next].slice(-30));
  }

  function load() {
    if (busy) return;
    setBusy(true);
    let left = 24;
    const id = window.setInterval(() => {
      hit(1);
      left -= 1;
      if (left <= 0) {
        window.clearInterval(id);
        setBusy(false);
      }
    }, 70);
  }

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
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
            <path d="M7 16a4 4 0 0 1 .2-8 5 5 0 0 1 9.6-1.5A3.5 3.5 0 0 1 18 16H7z" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>/v1/chat</span>
          <span style={{ marginLeft: "auto", borderRadius: 8, background: tokens > 0 ? t.accent : t.bad, color: tokens > 0 ? "#141414" : "#fff", fontFamily: MONO, fontSize: 10, fontWeight: 650, padding: "3px 8px" }}>
            {tokens > 0 ? "200 Accepting" : "429 Throttled"}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 14 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{tokens}</span>
          <span style={{ fontSize: 12, color: t.ink2 }}>of {CAP} tokens left</span>
        </div>
        <div style={{ marginTop: 2, fontSize: 11, color: t.muted }}>{tokens === CAP ? "Full" : "Refilling"} · refills 2/s</div>

        <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 36, marginTop: 14 }}>
          {Array.from({ length: CAP }, (_, i) => {
            const on = i < tokens;
            return <div key={i} style={{ flex: 1, height: on ? 28 : 8, borderRadius: 2, background: on ? t.accent : t.raised, boxShadow: on && i === tokens - 1 ? t.accentGlow : "none", opacity: on ? 1 : 0.7 }} />;
          })}
        </div>

        <div style={{ marginTop: 14, fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>LAST 30 REQUESTS</div>
        <div style={{ display: "flex", gap: 2, marginTop: 6 }}>
          {log.map((kind, i) => (
            <div key={i} style={{ flex: 1, height: 10, borderRadius: 2, background: kind === "ok" ? t.accent : t.bad, opacity: kind === "ok" ? 0.45 + (i / (log.length || 1)) * 0.55 : 1 }} />
          ))}
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 8, fontSize: 10.5, color: t.ink2 }}>
          <span><i style={{ display: "inline-block", width: 7, height: 7, borderRadius: 2, background: t.accent, marginRight: 4 }} />{accepted} accepted</span>
          <span><i style={{ display: "inline-block", width: 7, height: 7, borderRadius: 2, background: t.bad, marginRight: 4 }} />{dropped} throttled</span>
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
          <Ghost t={t} onClick={() => hit(1)}>Request</Ghost>
          <Ghost t={t} onClick={() => hit(10)}>Burst 10</Ghost>
          <button type="button" onClick={load} style={{ flex: 1, border: 0, borderRadius: 8, background: t.accent, color: "#141414", font: "inherit", fontSize: 12, fontWeight: 650, padding: "7px 8px", cursor: "pointer", boxShadow: t.accentGlow }}>
            {busy ? "Loading…" : "▶ Load"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Ghost({ t, onClick, children }: { t: ReturnType<typeof kit>; onClick: () => void; children: string }) {
  return (
    <button type="button" onClick={onClick} style={{ flex: 1, border: `1px solid ${t.line}`, background: t.sunken, color: t.ink, borderRadius: 8, font: "inherit", fontSize: 12, padding: "7px 8px", cursor: "pointer" }}>
      {children}
    </button>
  );
}
