"use client";

// Mentions Inbox — single file, no dependencies besides React 18+.
// Copy this file into your app as components/mentions-inbox.tsx and render <MentionsInbox />.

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

type Mention = { id: number; who: string; hue: number; source: string; where: string; before: string; after: string; time: string; read: boolean };

const INITIAL: Mention[] = [
  { id: 1, who: "Mara Reyes", hue: 226, source: "Brand refresh", where: "Comment", before: "Can you double-check the hero copy,", after: "? Legal needs it by Friday.", time: "4m", read: false },
  { id: 2, who: "Ken Okafor", hue: 152, source: "PR #482", where: "Review", before: "Nice catch on the rounding bug", after: " — approving once CI is green.", time: "1h", read: false },
  { id: 3, who: "Ada Lim", hue: 38, source: "#growth", where: "Slack", before: "Looping in", after: " for the pricing experiment results.", time: "Yesterday", read: true },
];

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

export default function MentionsInbox({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [items, setItems] = useState<Mention[]>(INITIAL);
  const [tab, setTab] = useState<"all" | "unread">("all");
  const unread = items.filter((i) => !i.read).length;
  const shown = items.filter((i) => tab === "all" || !i.read);

  const markRead = (id: number) => setItems((p) => p.map((i) => (i.id === id ? { ...i, read: true } : i)));

  return (
    <div
      style={{
        width: 352,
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
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Mentions</div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 3 }}>
          {(["all", "unread"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              aria-label={`Show ${k} mentions`}
              style={{ border: `1px solid ${tab === k ? t.ink : t.line}`, background: tab === k ? t.ink : "transparent", color: tab === k ? t.bg : t.muted, borderRadius: 5, padding: "2px 8px", fontSize: 10.5, fontFamily: "inherit", cursor: "pointer", fontVariantNumeric: "tabular-nums" }}
            >
              {k === "unread" ? `Unread ${unread}` : "All"}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 10, display: "grid", gap: 6 }}>
        {shown.map((m) => (
          <button
            key={m.id}
            onClick={() => markRead(m.id)}
            aria-label={`Mention from ${m.who} in ${m.source}`}
            style={{
              all: "unset",
              boxSizing: "border-box",
              cursor: "pointer",
              display: "flex",
              gap: 10,
              padding: "9px 10px",
              borderRadius: 10,
              border: `1px solid ${m.read ? t.line : `${t.accent}44`}`,
              background: m.read ? "transparent" : `${t.accent}0a`,
              transition: "all 0.15s",
            }}
          >
            <span style={{ width: 26, height: 26, borderRadius: 999, background: `hsl(${m.hue} 52% 52%)`, color: "#fff", display: "grid", placeItems: "center", fontSize: 9.5, fontWeight: 700, flexShrink: 0 }}>{initials(m.who)}</span>
            <span style={{ minWidth: 0, flex: 1 }}>
              <span style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                <span style={{ fontSize: 11.5, fontWeight: m.read ? 560 : 650 }}>{m.who}</span>
                <span style={{ fontSize: 10, color: t.muted }}>in {m.source}</span>
                <span style={{ marginLeft: "auto", fontSize: 9.5, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{m.time}</span>
              </span>
              <span style={{ display: "block", fontSize: 11, color: t.ink2, marginTop: 3, lineHeight: 1.45 }}>
                {m.before}{" "}
                <span style={{ color: t.accent, background: `${t.accent}16`, borderRadius: 4, padding: "0 4px", fontWeight: 600 }}>@jordan</span>
                {m.after}
              </span>
              <span style={{ display: "block", marginTop: 5, fontSize: 9, fontFamily: MONO, letterSpacing: "0.1em", textTransform: "uppercase", color: t.muted }}>{m.where}</span>
            </span>
            {!m.read && <span style={{ width: 7, height: 7, borderRadius: 999, background: t.accent, marginTop: 5, flexShrink: 0 }} />}
          </button>
        ))}
        {shown.length === 0 && <div style={{ padding: "18px 0", textAlign: "center", fontSize: 11.5, color: t.muted }}>You have read every mention.</div>}
      </div>
    </div>
  );
}
