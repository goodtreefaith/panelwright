"use client";

// Chat Preview — single file, no dependencies besides React 18+.
// Copy this file into your app as components/chat-preview.tsx and render <ChatPreview />.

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

type Msg = { id: string; from: "them" | "me"; text: string; heart?: boolean };

const SEED: Msg[] = [
  { id: "m1", from: "them", text: "Morning! Coffee later?" },
  { id: "m2", from: "me", text: "Always" },
  { id: "m3", from: "them", text: "Did you see the new leaderboard?" },
  { id: "m4", from: "me", text: "Yes! The podium glow is so good" },
  { id: "m5", from: "them", text: "Want to review the rest at 3?", heart: true },
];

const QUICK = ["On my way!", "Looks great", "Can we push to 4?"];

function Checks({ color }: { color: string }) {
  return (
    <svg width="14" height="10" viewBox="0 0 16 10" fill="none" aria-hidden style={{ flex: "0 0 auto" }}>
      <path d="M1 5.2 3.4 7.6 8 2.4" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 5.6 8.2 7.8 14 1.8" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ChatPreview({
  theme = "dark",
  accent = { h: 221, s: 0.69, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [msgs, setMsgs] = useState<Msg[]>(SEED);
  const [hearts, setHearts] = useState<Record<string, boolean>>({ m5: true });
  const [draft, setDraft] = useState("");
  const [used, setUsed] = useState<Record<string, boolean>>({});

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMsgs((list) => [...list, { id: `n${list.length}`, from: "me", text: trimmed }]);
    setDraft("");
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
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ position: "relative", width: 32, height: 32 }}>
          <span style={{ width: 32, height: 32, borderRadius: "50%", background: t.accent, color: onAccent, display: "grid", placeItems: "center", fontSize: 11, fontWeight: 750 }}>MC</span>
          <span style={{ position: "absolute", right: 0, bottom: 0, width: 9, height: 9, borderRadius: "50%", background: t.ok, border: `2px solid ${t.bg}` }} />
        </span>
        <div>
          <div style={{ fontSize: 13, fontWeight: 640, letterSpacing: "-0.02em" }}>Maya Chen</div>
          <div style={{ fontSize: 10, color: t.ok, marginTop: 1 }}>Active now</div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 14 }}>
        {msgs.map((m) => {
          const mine = m.from === "me";
          return (
            <div key={m.id} style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start" }}>
              <div style={{ position: "relative", maxWidth: "78%" }}>
                <div
                  style={{
                    padding: "8px 10px",
                    borderRadius: 12,
                    borderBottomRightRadius: mine ? 4 : 12,
                    borderBottomLeftRadius: mine ? 12 : 4,
                    background: mine ? t.accent : t.raised,
                    color: mine ? onAccent : t.ink,
                    fontSize: 12,
                    lineHeight: 1.4,
                    border: mine ? "none" : `1px solid ${t.line}`,
                    display: "flex",
                    alignItems: "flex-end",
                    gap: 6,
                  }}
                >
                  <span>{m.text}</span>
                  {mine && <Checks color={t.dark ? "rgba(10,10,10,0.55)" : "rgba(255,255,255,0.8)"} />}
                </div>
                {(m.heart || hearts[m.id]) && (
                  <button
                    type="button"
                    aria-label="Toggle heart"
                    onClick={() => setHearts((h) => ({ ...h, [m.id]: !h[m.id] }))}
                    style={{
                      position: "absolute",
                      right: -4,
                      bottom: -8,
                      width: 18,
                      height: 18,
                      borderRadius: "50%",
                      border: `2px solid ${t.bg}`,
                      background: t.accent,
                      color: onAccent,
                      display: "grid",
                      placeItems: "center",
                      padding: 0,
                      cursor: "pointer",
                    }}
                  >
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 19s-6-3.6-6-8a3.4 3.4 0 0 1 6-2 3.4 3.4 0 0 1 6 2c0 4.4-6 8-6 8Z" /></svg>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 6, marginTop: 14, flexWrap: "wrap" }}>
        {QUICK.map((q) => (
          <button
            key={q}
            type="button"
            disabled={!!used[q]}
            onClick={() => {
              setUsed((u) => ({ ...u, [q]: true }));
              send(q);
            }}
            style={{
              height: 26,
              padding: "0 10px",
              borderRadius: 8,
              border: `1px solid ${t.line}`,
              background: t.raised,
              color: used[q] ? t.muted : t.ink,
              font: "inherit",
              fontSize: 11,
              cursor: used[q] ? "default" : "pointer",
            }}
          >
            {q}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
        style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Message..."
          aria-label="Message"
          style={{
            flex: 1,
            height: 34,
            borderRadius: 999,
            border: `1px solid ${t.line}`,
            background: t.sunken,
            color: t.ink,
            font: "inherit",
            fontSize: 12,
            padding: "0 12px",
            outline: "none",
          }}
        />
        <button
          type="submit"
          aria-label="Send"
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            border: 0,
            background: "transparent",
            color: t.accent,
            cursor: "pointer",
            display: "grid",
            placeItems: "center",
            padding: 0,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m5 12 14-7-4 16-3.2-6.2L5 12Z" />
          </svg>
        </button>
      </form>
    </div>
  );
}
