"use client";

// Live Q&A — single file, no dependencies besides React 18+.
// Copy this file into your app as components/live-qa.tsx and render <LiveQa />.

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

type Q = { id: string; votes: number; text: string; author: string; initial: string; live?: boolean; answered?: boolean; mine?: boolean };

const SEED: Q[] = [
  { id: "q1", votes: 37, text: "How do you decide what goes on the roadmap?", author: "Kofi", initial: "K", live: true },
  { id: "q2", votes: 42, text: "Will there be an offline mode for the mobile app?", author: "Ana", initial: "A" },
  { id: "q3", votes: 28, text: "Any plans for a public API for dashboards?", author: "Lin", initial: "L" },
  { id: "q4", votes: 11, text: "Is dark mode coming to the embed widgets?", author: "Ola", initial: "O" },
  { id: "q5", votes: 19, text: "Can we export charts as SVG?", author: "Mina", initial: "M", answered: true },
];

export default function LiveQa({
  theme = "dark",
  accent = { h: 191, s: 0.76, v: 0.91 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [items, setItems] = useState<Q[]>(SEED);
  const [voted, setVoted] = useState<Record<string, boolean>>({});
  const [tab, setTab] = useState<"open" | "answered">("open");
  const [draft, setDraft] = useState("");

  const open = items.filter((q) => !q.answered);
  const answered = items.filter((q) => q.answered);
  const votes = items.reduce((sum, q) => sum + q.votes, 0);
  const shown = (tab === "open" ? open : answered).slice().sort((a, b) => {
    if (a.live && !b.live) return -1;
    if (!a.live && b.live) return 1;
    return b.votes - a.votes;
  });

  function toggle(id: string) {
    setVoted((m) => {
      const next = !m[id];
      setItems((list) => list.map((q) => (q.id === id ? { ...q, votes: q.votes + (next ? 1 : -1) } : q)));
      return { ...m, [id]: next };
    });
  }

  function ask() {
    const text = draft.trim();
    if (!text) return;
    setItems((list) => [{ id: `n${list.length}`, votes: 1, text, author: "You", initial: "Y", mine: true }, ...list]);
    setVoted((m) => ({ ...m, [`n${items.length}`]: true }));
    setDraft("");
    setTab("open");
  }

  function mark() {
    const current = open.find((q) => q.live) ?? open[0];
    if (!current) return;
    setItems((list) => list.map((q) => (q.id === current.id ? { ...q, answered: true, live: false } : q)));
    setTab("answered");
  }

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
      <style>{`@keyframes lqa-live{0%,100%{opacity:1}50%{opacity:.35}}`}</style>
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(100% 40% at 50% 100%, ${A(66, accent.s * 100, 0.1)}, transparent 70%)` }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden><path d="M6 17 4 20V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H8Z" /></svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Ask the founders</span>
        <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 5, height: 20, padding: "0 8px", borderRadius: 999, background: t.accentSoft, color: t.accent, fontSize: 10, fontWeight: 680 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: t.accent, animation: "lqa-live 1.6s ease infinite" }} />
          Live
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
        <span style={{ fontSize: 30, fontWeight: 620, letterSpacing: "-0.04em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{votes}</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>votes · {open.length} open</span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask();
        }}
        style={{ position: "relative", display: "flex", gap: 6, marginTop: 10 }}
      >
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask a question..." aria-label="Ask a question" style={{ flex: 1, height: 32, borderRadius: 8, border: `1px solid ${t.line}`, background: t.sunken, color: t.ink, font: "inherit", fontSize: 12, padding: "0 10px", outline: "none" }} />
        <button type="submit" style={{ height: 32, padding: "0 10px", borderRadius: 8, border: `1px solid ${t.line}`, background: t.raised, color: draft.trim() ? t.accent : t.muted, font: "inherit", fontSize: 12, fontWeight: 650, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4 }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="m5 12 14-7-4 16-3.2-6.2L5 12Z" /></svg>
          Ask
        </button>
      </form>

      <div style={{ position: "relative", display: "flex", gap: 12, marginTop: 12, fontSize: 11.5 }}>
        <button type="button" onClick={() => setTab("open")} style={{ border: 0, background: "transparent", padding: "0 0 6px", cursor: "pointer", font: "inherit", fontSize: 11.5, color: tab === "open" ? t.ink : t.muted, borderBottom: tab === "open" ? `2px solid ${t.accent}` : "2px solid transparent", fontWeight: tab === "open" ? 650 : 500 }}>Open · {open.length}</button>
        <button type="button" onClick={() => setTab("answered")} style={{ border: 0, background: "transparent", padding: "0 0 6px", cursor: "pointer", font: "inherit", fontSize: 11.5, color: tab === "answered" ? t.ink : t.muted, borderBottom: tab === "answered" ? `2px solid ${t.accent}` : "2px solid transparent", fontWeight: tab === "answered" ? 650 : 500 }}>Answered · {answered.length}</button>
      </div>

      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
        {shown.map((q) => {
          const hot = !!q.live && tab === "open";
          return (
            <div key={q.id} style={{ display: "grid", gridTemplateColumns: "42px 1fr", gap: 8, padding: 8, borderRadius: 12, border: `1px solid ${hot ? t.accent : t.line}`, background: t.sunken, boxShadow: hot ? `0 0 14px ${A(62, accent.s * 100, 0.18)}` : "none" }}>
              <button type="button" onClick={() => toggle(q.id)} aria-pressed={!!voted[q.id]} disabled={!!q.answered} style={{ height: 42, borderRadius: 8, border: `1px solid ${voted[q.id] ? t.accent : t.line}`, background: voted[q.id] ? t.accentSoft : "transparent", color: voted[q.id] ? t.accent : t.ink2, font: "inherit", cursor: q.answered ? "default" : "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 0 }}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden><path d="m6 14 6-6 6 6" /></svg>
                <span style={{ fontSize: 12, fontWeight: 720, fontVariantNumeric: "tabular-nums" }}>{q.votes}</span>
              </button>
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 620, lineHeight: 1.35 }}>{q.text}</div>
                <div style={{ marginTop: 4, display: "flex", alignItems: "center", gap: 5, fontSize: 10.5, color: t.muted }}>
                  <span style={{ width: 14, height: 14, borderRadius: "50%", background: t.accent, color: onAccent, display: "grid", placeItems: "center", fontSize: 7.5, fontWeight: 750 }}>{q.initial}</span>
                  {q.author}
                  {hot && <span style={{ color: t.accent, fontWeight: 650 }}>· answering now</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <button type="button" onClick={mark} disabled={!open.length} style={{ position: "relative", marginTop: 10, width: "100%", height: 32, borderRadius: 8, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, font: "inherit", fontSize: 12, cursor: open.length ? "pointer" : "default", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="m5 12 5 5L20 7" /></svg>
        Mark current as answered
      </button>
    </div>
  );
}
