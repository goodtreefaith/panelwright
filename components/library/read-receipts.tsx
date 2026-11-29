"use client";

// Read Receipts — single file, no dependencies besides React 18+.
// Copy this file into your app as components/read-receipts.tsx and render <ReadReceipts />.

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

const CREW = [
  { ini: "AS", name: "Ava Santos" },
  { ini: "BD", name: "Ben Diaz" },
  { ini: "CP", name: "Cleo Park" },
  { ini: "DR", name: "Drew Rossi" },
];

type Msg = { id: number; ini: string; name: string; text: string; mine?: boolean; seen: string[] };

const START: Msg[] = [
  { id: 1, ini: "AS", name: "Ava", text: "Morning! Standup moved to 10:30", seen: ["Y"] },
  { id: 2, ini: "Y", name: "You", text: "Got it. I'll bring the new mocks", mine: true, seen: ["AS", "CP", "BD"] },
  { id: 3, ini: "CP", name: "Cleo", text: "Yes! Been waiting on these", seen: ["AS", "Y"] },
];

export default function ReadReceipts({
  theme = "dark",
  accent = { h: 194, s: 0.78, v: 0.95 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const inkOn = "#f4fbff";
  const bubble = shade(accent, t.dark ? 48 : 42);
  const [msgs, setMsgs] = useState<Msg[]>(START);
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState(false);
  const [rec, setRec] = useState(false);

  const lastMine = [...msgs].reverse().find((m) => m.mine);
  const seenN = lastMine ? lastMine.seen.length : 0;

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setMsgs((rows) => [...rows, { id: Date.now(), ini: "Y", name: "You", text, mine: true, seen: [] }]);
    setDraft("");
    setOpen(false);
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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 90% at 50% 120%, ${t.accent}18, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2.2" aria-hidden>
              <path d="M5 9h6M5 15h10" strokeLinecap="round" />
            </svg>
            <span style={{ fontSize: 13, fontWeight: 650 }}>launch-crew</span>
          </div>
          <div style={{ fontSize: 10.5, color: t.muted, marginTop: 2 }}>5 members</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex" }}>
          {CREW.map((p, i) => (
            <div
              key={p.ini}
              title={p.name}
              style={{
                width: 22,
                height: 22,
                borderRadius: "50%",
                marginLeft: i === 0 ? 0 : -7,
                background: shade(accent, 62 - i * 6),
                color: t.dark ? "#062028" : "#fff",
                display: "grid",
                placeItems: "center",
                fontSize: 7.5,
                fontWeight: 750,
                boxShadow: `0 0 0 2px ${t.bg}`,
              }}
            >
              {p.ini}
            </div>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 14, display: "flex", flexDirection: "column", gap: 12 }}>
        {msgs.map((m) => (
          <div key={m.id} style={{ display: "flex", flexDirection: m.mine ? "row-reverse" : "row", gap: 8, alignItems: "flex-end" }}>
            {!m.mine && (
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: "50%",
                  background: shade(accent, 60),
                  color: t.dark ? "#062028" : "#fff",
                  display: "grid",
                  placeItems: "center",
                  fontSize: 8,
                  fontWeight: 750,
                  flexShrink: 0,
                }}
              >
                {m.ini}
              </div>
            )}
            <div style={{ maxWidth: "78%", display: "flex", flexDirection: "column", alignItems: m.mine ? "flex-end" : "flex-start" }}>
              {!m.mine && <div style={{ fontSize: 10, color: t.muted, marginBottom: 3 }}>{m.name}</div>}
              <div
                style={{
                  background: m.mine ? bubble : t.raised,
                  color: m.mine ? inkOn : t.ink,
                  borderRadius: 12,
                  padding: "8px 10px",
                  fontSize: 12.5,
                  lineHeight: 1.35,
                  boxShadow: m.mine ? t.accentGlow : "none",
                  border: m.mine ? "0" : `1px solid ${t.line}`,
                }}
              >
                {m.text}
              </div>
              <div style={{ display: "flex", gap: 2, marginTop: 4 }}>
                {m.seen.slice(0, 3).map((ini) => (
                  <span
                    key={ini}
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: "50%",
                      background: ini === "Y" ? t.accent : shade(accent, 58),
                      color: t.dark ? "#062028" : "#fff",
                      fontSize: 5,
                      fontWeight: 800,
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    {ini === "Y" ? "Y" : ini[0]}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        style={{
          position: "relative",
          marginTop: 12,
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 8,
          borderRadius: 10,
          border: `1px solid ${t.line}`,
          background: t.dark ? "rgba(255,255,255,0.03)" : t.sunken,
          color: t.ink2,
          font: "inherit",
          fontSize: 11.5,
          padding: "8px 10px",
          cursor: "pointer",
          textAlign: "left",
        }}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2.4" strokeLinecap="round" aria-hidden>
          <path d="M5 12.5 10 17l9-10" />
        </svg>
        Seen by {seenN} of 4
        <span style={{ marginLeft: "auto", color: rec ? t.accent : t.muted, display: "inline-flex" }} onClick={(e) => { e.stopPropagation(); setRec((v) => !v); }} role="presentation">
          <svg width="16" height="12" viewBox="0 0 16 12" fill={rec ? t.accent : t.muted} aria-hidden>
            <rect x="1" y="4" width="2" height="4" rx="0.5" />
            <rect x="5" y="2" width="2" height="8" rx="0.5" />
            <rect x="9" y="3" width="2" height="6" rx="0.5" />
            <rect x="13" y="1" width="2" height="10" rx="0.5" />
          </svg>
        </span>
      </button>
      {rec && <div style={{ position: "relative", marginTop: 6, fontSize: 10.5, color: t.accent }}>Recording a voice reply</div>}
      {open && (
        <div style={{ position: "relative", marginTop: 6, display: "flex", flexDirection: "column", gap: 4 }}>
          {CREW.map((p) => {
            const saw = lastMine?.seen.includes(p.ini);
            return (
              <div key={p.ini} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11.5 }}>
                <span style={{ width: 18, height: 18, borderRadius: "50%", background: shade(accent, 58), color: t.dark ? "#062028" : "#fff", display: "grid", placeItems: "center", fontSize: 7, fontWeight: 750 }}>{p.ini}</span>
                <span style={{ flex: 1 }}>{p.name}</span>
                <span style={{ color: saw ? t.ok : t.muted, fontSize: 10 }}>{saw ? "Seen" : "Not yet"}</span>
              </div>
            );
          })}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        style={{ position: "relative", marginTop: 10, display: "flex", gap: 8 }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Message #launch-crew"
          aria-label="Message"
          style={{
            flex: 1,
            borderRadius: 12,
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
          type="submit"
          aria-label="Send"
          disabled={!draft.trim()}
          style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            border: 0,
            background: draft.trim() ? t.accent : t.raised,
            color: draft.trim() ? (t.dark ? "#062028" : "#fff") : t.muted,
            cursor: draft.trim() ? "pointer" : "default",
            display: "grid",
            placeItems: "center",
            boxShadow: draft.trim() ? t.accentGlow : "none",
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M3 11.5 21 3l-7.2 18-2.4-7.2L3 11.5z" />
          </svg>
        </button>
      </form>
    </div>
  );
}
