"use client";

// Undo Toast — single file, no dependencies besides React 18+.
// Copy this file into your app as components/undo-toast.tsx and render <UndoToast />.

import { useEffect, useState } from "react";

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
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Thread = { id: string; initials: string; name: string; body: string; time: string };

const SEED: Thread[] = [
  { id: "l", initials: "L", name: "Linear", body: "Weekly digest: 12 issues closed", time: "9:41" },
  { id: "p", initials: "P", name: "Priya Shah", body: "Re: pricing page copy", time: "9:12" },
  { id: "s", initials: "S", name: "Stripe", body: "Your payout is on the way", time: "8:30" },
  { id: "c", initials: "C", name: "Calendar", body: "Design sync moved to 3 PM", time: "Mon" },
];

export default function UndoToast({
  theme = "dark",
  accent = { h: 40, s: 0.81, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [threads, setThreads] = useState<Thread[]>(SEED);
  const [archived, setArchived] = useState<Thread | null>(null);
  const [left, setLeft] = useState(100);

  useEffect(() => {
    if (!archived) return;
    const id = window.setInterval(() => {
      setLeft((n) => {
        if (n <= 2) {
          setArchived(null);
          return 100;
        }
        return n - 2;
      });
    }, 80);
    return () => window.clearInterval(id);
  }, [archived]);

  const archive = (thread: Thread) => {
    setThreads((xs) => xs.filter((x) => x.id !== thread.id));
    setArchived(thread);
    setLeft(100);
  };

  const undo = () => {
    if (!archived) return;
    const back = archived;
    setArchived(null);
    setThreads((xs) => {
      const order = SEED.map((s) => s.id);
      return [...xs, back].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    });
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
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 48, pointerEvents: "none", background: `linear-gradient(180deg, transparent, hsl(${accent.h} ${accent.s * 100}% 48% / 0.12))` }} />
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 18, height: 18, borderRadius: 5, background: t.accentSoft, display: "grid", placeItems: "center" }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden><path d="M4 6h16v12H4z" /><path d="M4 10h16" /></svg>
          </span>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Inbox</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>{threads.length} THREADS</span>
        </div>

        <div style={{ display: "grid", gap: 2, marginTop: 10 }}>
          {threads.length === 0 && <div style={{ padding: "16px 0", fontSize: 12, color: t.muted }}>Inbox zero.</div>}
          {threads.map((thread) => (
            <div key={thread.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 2px" }}>
              <span style={{ width: 28, height: 28, borderRadius: 99, background: t.accentSoft, color: t.accent, display: "grid", placeItems: "center", fontSize: 11, fontWeight: 720, flex: "none" }}>{thread.initials}</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: "block", fontSize: 12.5, fontWeight: 660 }}>{thread.name}</span>
                <span style={{ display: "block", marginTop: 1, fontSize: 11, color: t.ink2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{thread.body}</span>
              </span>
              <span style={{ fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{thread.time}</span>
              <button type="button" aria-label={`Archive ${thread.name}`} onClick={() => archive(thread)} style={{ width: 26, height: 26, borderRadius: 99, border: `1px solid ${t.line}`, background: t.raised, color: t.ink2, cursor: "pointer", display: "grid", placeItems: "center", padding: 0 }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M4 7h16v11H4z" /><path d="M8 7V5h8v2M10 12h4" /></svg>
              </button>
            </div>
          ))}
        </div>

        {archived && (
          <div style={{ marginTop: 8, position: "relative", overflow: "hidden", borderRadius: 12, background: t.raised, color: t.ink, border: `1px solid ${t.line}`, padding: "10px 10px 12px", display: "flex", alignItems: "center", gap: 8 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden><path d="M4 7h16v11H4z" /><path d="M8 7V5h8v2" /></svg>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: "block", fontSize: 12, fontWeight: 650 }}>Archived {archived.name}</span>
              <span style={{ display: "block", fontSize: 10.5, color: t.muted }}>Moved out of the inbox</span>
            </span>
            <button type="button" onClick={undo} style={{ border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 12, fontWeight: 720, cursor: "pointer" }}>Undo</button>
            <span aria-hidden style={{ position: "absolute", left: 0, bottom: 0, height: 2, width: `${left}%`, background: t.accent }} />
          </div>
        )}
      </div>
    </div>
  );
}
