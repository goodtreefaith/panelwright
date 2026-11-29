"use client";

// Notification Feed — single file, no dependencies besides React 18+.
// Copy this file into your app as components/notification-feed.tsx and render <NotificationFeed />.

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

type Item = { id: number; group: "Today" | "Yesterday"; who: string; hue: number; text: string; target: string; time: string; unread: boolean };

const INITIAL: Item[] = [
  { id: 1, group: "Today", who: "Mara Reyes", hue: 226, text: "mentioned you in", target: "Brand refresh", time: "9:42", unread: true },
  { id: 2, group: "Today", who: "Ken Okafor", hue: 152, text: "approved", target: "Pricing page v3", time: "8:15", unread: true },
  { id: 3, group: "Today", who: "Ada Lim", hue: 38, text: "assigned you", target: "Invoice export bug", time: "7:30", unread: false },
  { id: 4, group: "Yesterday", who: "Tomás Cruz", hue: 352, text: "commented on", target: "Q4 roadmap", time: "16:05", unread: false },
  { id: 5, group: "Yesterday", who: "Priya Nair", hue: 268, text: "shared", target: "Onboarding survey", time: "11:20", unread: false },
];

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

export default function NotificationFeed({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [items, setItems] = useState<Item[]>(INITIAL);
  const unread = items.filter((i) => i.unread).length;
  const groups: Item["group"][] = ["Today", "Yesterday"];

  const toggle = (id: number) => setItems((p) => p.map((i) => (i.id === id ? { ...i, unread: false } : i)));
  const markAll = () => setItems((p) => p.map((i) => ({ ...i, unread: false })));

  return (
    <div
      style={{
        width: 348,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Notifications</div>
        {unread > 0 && (
          <span
            style={{
              fontSize: 10,
              fontFamily: MONO,
              fontVariantNumeric: "tabular-nums",
              background: t.accent,
              color: "#fff",
              borderRadius: 999,
              padding: "0 6px",
              lineHeight: "16px",
            }}
          >
            {unread}
          </span>
        )}
        <button
          onClick={markAll}
          aria-label="Mark all as read"
          style={{ marginLeft: "auto", border: 0, background: "transparent", color: unread ? t.accent : t.muted, fontSize: 10.5, fontFamily: MONO, cursor: "pointer" }}
        >
          mark all read
        </button>
      </div>

      {groups.map((g) => {
        const list = items.filter((i) => i.group === g);
        if (!list.length) return null;
        return (
          <div key={g} style={{ marginTop: 13 }}>
            <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted, marginBottom: 4 }}>{g}</div>
            {list.map((i) => (
              <button
                key={i.id}
                onClick={() => toggle(i.id)}
                aria-label={`${i.who} ${i.text} ${i.target}`}
                style={{
                  all: "unset",
                  boxSizing: "border-box",
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 9,
                  padding: "7px 6px",
                  margin: "0 -6px",
                  borderRadius: 8,
                  cursor: "pointer",
                  background: i.unread ? `${t.accent}0d` : "transparent",
                  transition: "background 0.2s",
                }}
              >
                <span style={{ width: 6, height: 6, borderRadius: 999, background: i.unread ? t.accent : "transparent", flexShrink: 0 }} />
                <span
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 999,
                    background: `hsl(${i.hue} 52% 52%)`,
                    color: "#fff",
                    display: "grid",
                    placeItems: "center",
                    fontSize: 9.5,
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {initials(i.who)}
                </span>
                <span style={{ minWidth: 0, flex: 1, fontSize: 11.5, color: t.ink2, lineHeight: 1.4 }}>
                  <b style={{ color: t.ink, fontWeight: 590 }}>{i.who.split(" ")[0]}</b> {i.text} <span style={{ color: t.ink, fontWeight: i.unread ? 570 : 400 }}>{i.target}</span>
                </span>
                <span style={{ fontSize: 9.5, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{i.time}</span>
              </button>
            ))}
          </div>
        );
      })}

      {unread === 0 && (
        <div style={{ marginTop: 12, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontSize: 10.5, color: t.muted, textAlign: "center" }}>
          You’re all caught up
        </div>
      )}
    </div>
  );
}
