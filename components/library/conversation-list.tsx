"use client";

// Conversation List — single file, no dependencies besides React 18+.
// Copy this file into your app as components/conversation-list.tsx and render <ConversationList />.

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
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

type Chat = { id: number; name: string; hue: number; last: string; time: string; unread: number; online: boolean; group?: boolean };

const INITIAL: Chat[] = [
  { id: 1, name: "Mara Reyes", hue: 226, last: "Uploading the final assets now 🎨", time: "9:42", unread: 3, online: true },
  { id: 2, name: "Launch Crew", hue: 14, last: "Ken: staging is green, ship it?", time: "9:15", unread: 12, online: false, group: true },
  { id: 3, name: "Ada Lim", hue: 38, last: "Thanks! I’ll send the invoice Monday.", time: "Yesterday", unread: 0, online: false },
];

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

export default function ConversationList({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [chats, setChats] = useState<Chat[]>(INITIAL);
  const [open, setOpen] = useState<number | null>(null);
  const total = chats.reduce((s, c) => s + c.unread, 0);

  const read = (id: number) => {
    setOpen(id);
    setChats((p) => p.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
  };

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: "14px 10px 10px",
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 6px 8px" }}>
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Messages</div>
        {total > 0 && (
          <span style={{ fontSize: 10, fontFamily: MONO, fontVariantNumeric: "tabular-nums", background: t.accent, color: t.bg, borderRadius: 5, padding: "0 6px", lineHeight: "16px" }}>{total}</span>
        )}
        <button
          onClick={() => setChats(INITIAL)}
          aria-label="Reset unread counts"
          style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, fontSize: 11, fontFamily: SANS, cursor: "pointer", minHeight: 24, minWidth: 24 }}
        >
          Mark all unread
        </button>
      </div>

      {chats.map((c) => (
        <button
          key={c.id}
          onClick={() => read(c.id)}
          aria-label={`Open chat with ${c.name}`}
          style={{
            all: "unset",
            boxSizing: "border-box",
            width: "100%",
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "9px 6px",
            borderRadius: 10,
            cursor: "pointer",
            background: open === c.id ? t.panel : "transparent",
            transition: "background 0.15s",
            minHeight: 24,
            minWidth: 24,
          }}
        >
          <span style={{ position: "relative", flexShrink: 0 }}>
            <span style={{ display: "grid", placeItems: "center", width: 38, height: 38, borderRadius: c.group ? 12 : 999, background: `hsl(${c.hue} 52% 52%)`, color: "#fff", fontSize: 12, fontWeight: 700 }}>
              {initials(c.name)}
            </span>
            {c.online && <span style={{ position: "absolute", right: -1, bottom: -1, width: 10, height: 10, borderRadius: 999, background: t.ok, border: `2px solid ${t.bg}` }} />}
          </span>
          <span style={{ minWidth: 0, flex: 1 }}>
            <span style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
              <span style={{ fontSize: 12, fontWeight: c.unread ? 650 : 560, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</span>
              <span style={{ marginLeft: "auto", fontSize: 9.5, fontFamily: MONO, color: c.unread ? t.accent : t.muted, flexShrink: 0, fontVariantNumeric: "tabular-nums" }}>{c.time}</span>
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
              <span style={{ fontSize: 11, color: c.unread ? t.ink2 : t.muted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1, minWidth: 0 }}>{c.last}</span>
              {c.unread > 0 && (
                <span style={{ minWidth: 18, height: 18, borderRadius: 5, background: t.accent, color: t.bg, fontSize: 10, fontWeight: 700, fontFamily: MONO, fontVariantNumeric: "tabular-nums", display: "grid", placeItems: "center", padding: "0 5px", boxSizing: "border-box" }}>
                  {c.unread}
                </span>
              )}
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
