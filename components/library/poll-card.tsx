"use client";

// Poll Card — single file, no dependencies besides React 18+.
// Copy this file into your app as components/poll-card.tsx and render <PollCard />.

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

type Opt = { id: string; label: string; votes: number };

const SEED: Opt[] = [
  { id: "kanban", label: "Kanban board", votes: 168 },
  { id: "cursors", label: "Live cursors", votes: 112 },
  { id: "tokens", label: "Token usage meter", votes: 96 },
  { id: "changelog", label: "Changelog feed", votes: 54 },
];

export default function PollCard({
  theme = "dark",
  accent = { h: 256, s: 0.53, v: 0.89 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [opts, setOpts] = useState<Opt[]>(SEED);
  const [choice, setChoice] = useState<string | null>(null);
  const [reveal, setReveal] = useState(false);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");

  const total = opts.reduce((s, o) => s + o.votes, 0);
  const max = Math.max(...opts.map((o) => o.votes)) || 1;
  const show = reveal || choice !== null;

  const vote = (id: string) => {
    setReveal(true);
    if (choice === id) return;
    setOpts((rows) =>
      rows.map((o) => {
        if (o.id === id) return { ...o, votes: o.votes + 1 };
        if (o.id === choice) return { ...o, votes: Math.max(0, o.votes - 1) };
        return o;
      }),
    );
    setChoice(id);
  };

  const add = () => {
    const label = draft.trim();
    if (!label) return;
    setOpts((rows) => [...rows, { id: `x${rows.length}`, label, votes: 0 }]);
    setDraft("");
    setAdding(false);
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
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 19V10M10 19V5M16 19v-7M22 19H2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Poll</span>
        <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 5, color: t.muted, fontSize: 10 }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <circle cx="12" cy="12" r="8" />
            <path d="M12 8v4l2.5 2" />
          </svg>
          Closes in 2d 4h
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 14, fontSize: 14.5, fontWeight: 620, letterSpacing: "-0.02em" }}>
        Which widget should we build next?
      </div>

      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
        {opts.map((o) => {
          const mine = choice === o.id;
          const lead = show && o.votes === max && o.votes > 0;
          const pct = Math.round((o.votes / (total || 1)) * 100);
          return (
            <button
              key={o.id}
              onClick={() => vote(o.id)}
              aria-pressed={mine}
              style={{
                position: "relative",
                overflow: "hidden",
                textAlign: "left",
                borderRadius: 10,
                border: `1px solid ${mine || lead ? t.accent : t.line}`,
                background: t.dark ? "rgba(255,255,255,0.03)" : t.sunken,
                color: t.ink,
                font: "inherit",
                cursor: "pointer",
                padding: "9px 12px",
                boxShadow: lead ? t.accentGlow : "none",
              }}
            >
              {show && (
                <span
                  aria-hidden
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: `${pct}%`,
                    background: t.accent,
                    opacity: lead ? 0.28 : 0.12,
                  }}
                />
              )}
              <span style={{ position: "relative", display: "flex", alignItems: "center", gap: 10 }}>
                <span
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: "50%",
                    boxSizing: "border-box",
                    border: `1.5px solid ${mine ? t.accent : t.muted}`,
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  {mine && <span style={{ width: 7, height: 7, borderRadius: "50%", background: t.accent }} />}
                </span>
                <span style={{ flex: 1, fontSize: 12.5 }}>{o.label}</span>
                {show && (
                  <span style={{ fontFamily: MONO, fontSize: 11, fontVariantNumeric: "tabular-nums", color: lead ? t.accent : t.ink2 }}>
                    {pct}%
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {adding ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
          style={{ position: "relative", display: "flex", gap: 6, marginTop: 10 }}
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Option name"
            aria-label="New option"
            autoFocus
            style={{
              flex: 1,
              borderRadius: 8,
              border: `1px solid ${t.line}`,
              background: t.sunken,
              color: t.ink,
              font: "inherit",
              fontSize: 12,
              padding: "7px 10px",
              outline: "none",
            }}
          />
          <button
            type="submit"
            style={{
              border: 0,
              borderRadius: 8,
              background: t.accent,
              color: t.dark ? "#0a0a0a" : "#fff",
              font: "inherit",
              fontSize: 11,
              fontWeight: 650,
              padding: "0 10px",
              cursor: "pointer",
            }}
          >
            Add
          </button>
        </form>
      ) : (
        <button
          onClick={() => setAdding(true)}
          style={{
            position: "relative",
            marginTop: 10,
            border: 0,
            background: "transparent",
            color: t.muted,
            font: "inherit",
            fontSize: 12,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: 0,
          }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add an option
        </button>
      )}

      <div
        style={{
          position: "relative",
          marginTop: 14,
          paddingTop: 12,
          borderTop: `1px solid ${t.line}`,
          display: "flex",
          alignItems: "baseline",
          gap: 8,
        }}
      >
        <span style={{ fontFamily: MONO, fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {total}
        </span>
        <span style={{ fontSize: 12, color: t.ink2 }}>votes</span>
        {!show && (
          <button
            onClick={() => setReveal(true)}
            style={{
              marginLeft: "auto",
              border: 0,
              background: "transparent",
              color: t.muted,
              font: "inherit",
              fontSize: 11,
              cursor: "pointer",
              padding: 0,
            }}
          >
            Vote to see results
          </button>
        )}
        {show && choice && (
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.accent }}>
            Your vote is in
          </span>
        )}
      </div>
    </div>
  );
}
