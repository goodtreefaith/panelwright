"use client";

// Conversation List — single file, no dependencies besides React 18+.
// Copy this file into your app as components/conversation-list.tsx and render <ConversationList />.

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

type Chat = { id: number; name: string; hue: number; last: string; time: string; unread: number; online: boolean; group?: boolean };

const INITIAL: Chat[] = [
  { id: 1, name: "Mara Reyes", hue: 226, last: "Uploading the final assets now", time: "9:42", unread: 3, online: true },
  { id: 2, name: "Launch Crew", hue: 14, last: "Ken: staging is green, ship it?", time: "9:15", unread: 12, online: false, group: true },
  { id: 3, name: "Ada Lim", hue: 38, last: "Thanks! I’ll send the invoice Monday.", time: "Yesterday", unread: 0, online: false },
];

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

export default function ConversationList({
  theme = "dark",
  accent = { h: 189, s: 0.79, v: 0.92 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const on = t.dark ? "#042028" : "#fff";
  const [chats, setChats] = useState<Chat[]>(INITIAL);
  const [open, setOpen] = useState<number | null>(null);
  const total = chats.reduce((s, c) => s + c.unread, 0);

  const read = (id: number) => {
    setOpen(id);
    setChats((rows) => rows.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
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
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, padding: "0 2px 4px" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <path d="M5 6h14v10H8l-3 3V6z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Messages</span>
        {total > 0 && (
          <span style={{ fontFamily: MONO, fontSize: 10, fontWeight: 700, background: t.accent, color: on, borderRadius: 5, padding: "1px 6px", fontVariantNumeric: "tabular-nums" }}>
            {total}
          </span>
        )}
        <button
          onClick={() => {
            setChats(INITIAL);
            setOpen(null);
          }}
          aria-label="Reset unread counts"
          style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, font: "inherit", fontSize: 11, cursor: "pointer" }}
        >
          Mark all unread
        </button>
      </div>

      {chats.map((c) => {
        const active = open === c.id;
        return (
          <button
            key={c.id}
            onClick={() => read(c.id)}
            aria-label={`Open chat with ${c.name}`}
            style={{
              position: "relative",
              width: "100%",
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "9px 8px",
              marginTop: 4,
              borderRadius: 10,
              border: `1px solid ${active ? t.line : "transparent"}`,
              background: active ? t.raised : "transparent",
              color: t.ink,
              font: "inherit",
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <span style={{ position: "relative", flexShrink: 0 }}>
              <span
                style={{
                  display: "grid",
                  placeItems: "center",
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: `hsl(${c.hue} 52% ${t.dark ? 58 : 46}%)`,
                  color: t.dark ? "#101418" : "#fff",
                  fontSize: 11,
                  fontWeight: 750,
                }}
              >
                {initials(c.name)}
              </span>
              {c.online && (
                <span style={{ position: "absolute", right: -1, bottom: -1, width: 9, height: 9, borderRadius: "50%", background: t.ok, boxShadow: `0 0 0 2px ${active ? t.raised : t.bg}` }} />
              )}
              {c.group && (
                <span style={{ position: "absolute", left: -2, top: -2, width: 8, height: 8, borderRadius: "50%", background: t.accent, boxShadow: `0 0 0 2px ${active ? t.raised : t.bg}` }} />
              )}
            </span>
            <span style={{ minWidth: 0, flex: 1 }}>
              <span style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                <span style={{ fontSize: 12.5, fontWeight: c.unread ? 680 : 560, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</span>
                <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9.5, color: c.unread ? t.accent : t.muted, flexShrink: 0 }}>{c.time}</span>
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
                <span style={{ fontSize: 11.5, color: c.unread ? t.ink2 : t.muted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1, minWidth: 0 }}>{c.last}</span>
                {c.unread > 0 && (
                  <span
                    style={{
                      minWidth: 18,
                      height: 18,
                      borderRadius: 5,
                      background: t.accent,
                      color: on,
                      fontSize: 10,
                      fontWeight: 750,
                      fontFamily: MONO,
                      fontVariantNumeric: "tabular-nums",
                      display: "grid",
                      placeItems: "center",
                      padding: "0 5px",
                      boxSizing: "border-box",
                      boxShadow: t.accentGlow,
                    }}
                  >
                    {c.unread}
                  </span>
                )}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
