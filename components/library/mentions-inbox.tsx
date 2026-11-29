"use client";

// Mentions Inbox — single file, no dependencies besides React 18+.
// Copy this file into your app as components/mentions-inbox.tsx and render <MentionsInbox />.

import { useRef, useState } from "react";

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

type Kind = "mention" | "reply";
type Item = { id: string; initials: string; name: string; where: string; time: string; body: string; kind: Kind; unread: boolean; shift: number };

const SEED: Item[] = [
  { id: "maya", initials: "MC", name: "Maya Chen", where: "#design", time: "2m", body: "@you can you sanity-check the new podium spacing?", kind: "mention", unread: true, shift: 0 },
  { id: "leo", initials: "LP", name: "Leo Park", where: "Launch plan", time: "18m", body: "Agreed, let’s move the beta to Thursday.", kind: "reply", unread: true, shift: 16 },
  { id: "noor", initials: "NA", name: "Noor Ali", where: "#eng", time: "1h", body: "Shoutout to @you for the flaky test fix.", kind: "mention", unread: true, shift: 28 },
  { id: "sam", initials: "SR", name: "Sam Rivera", where: "Q3 roadmap", time: "3h", body: "Love this direction, adding two notes.", kind: "reply", unread: false, shift: 8 },
];

type Tab = "all" | Kind;

export default function MentionsInbox({
  theme = "dark",
  accent = { h: 257, s: 0.6, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [items, setItems] = useState(SEED);
  const [tab, setTab] = useState<Tab>("all");
  const [open, setOpen] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [drag, setDrag] = useState<{ id: string; x: number; start: number } | null>(null);
  const skipClick = useRef(false);

  const unread = items.filter((i) => i.unread).length;
  const mentionUnread = items.filter((i) => i.kind === "mention" && i.unread).length;
  const replyUnread = items.filter((i) => i.kind === "reply" && i.unread).length;
  const shown = items.filter((i) => tab === "all" || i.kind === tab);

  function highlight(body: string) {
    const parts = body.split(/(@you)/g);
    return parts.map((part, i) => part === "@you" ? <b key={i} style={{ color: t.accent, fontWeight: 700 }}>{part}</b> : <span key={i}>{part}</span>);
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
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(90% 40% at 50% 110%, ${A(66, accent.s * 100, 0.12)}, transparent 70%)` }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden><circle cx="12" cy="12" r="4" /><path d="M16 8v.01M8 16c-2 .8-3 2-3 3.2 0 1.4 2.4 2.8 7 2.8s7-1.4 7-2.8c0-1.2-1-2.4-3-3.2" /></svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Inbox</span>
        <button type="button" onClick={() => setItems((list) => list.map((i) => ({ ...i, unread: false })))} style={{ marginLeft: "auto", height: 24, padding: "0 8px", borderRadius: 8, border: `1px solid ${t.line}`, background: t.raised, color: t.ink2, font: "inherit", fontSize: 10.5, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4 }}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="m5 12 5 5L20 7" /></svg>
          Mark all read
        </button>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
        <span style={{ fontSize: 30, fontWeight: 620, letterSpacing: "-0.04em", lineHeight: 1 }}>{unread}</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>unread</span>
      </div>

      <div style={{ position: "relative", display: "flex", gap: 4, marginTop: 10, padding: 3, borderRadius: 10, background: t.sunken, border: `1px solid ${t.line}` }}>
        {([
          ["all", "All", unread],
          ["mention", "Mentions", mentionUnread],
          ["reply", "Replies", replyUnread],
        ] as const).map(([id, label, n]) => {
          const on = tab === id;
          return (
            <button key={id} type="button" onClick={() => setTab(id)} aria-pressed={on} style={{ flex: 1, height: 26, border: 0, borderRadius: 7, background: on ? t.raised : "transparent", color: on ? t.ink : t.muted, font: "inherit", fontSize: 11, fontWeight: on ? 650 : 500, cursor: "pointer", boxShadow: on ? `0 1px 0 ${t.lineStrong}` : "none", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
              {label}
              <span style={{ minWidth: 14, height: 14, borderRadius: 99, background: on ? t.accent : t.raised, color: on ? onAccent : t.muted, fontSize: 9, fontWeight: 750, display: "grid", placeItems: "center" }}>{n}</span>
            </button>
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 6 }}>
        {shown.map((item) => {
          const dx = drag?.id === item.id ? Math.min(0, drag.x - drag.start) : 0;
          return (
            <div key={item.id} style={{ position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 12, color: t.bad, fontSize: 11 }}>Archive</div>
              <div
                onPointerDown={(e) => setDrag({ id: item.id, x: e.clientX, start: e.clientX })}
                onPointerMove={(e) => {
                  if (drag?.id === item.id) setDrag({ id: item.id, x: e.clientX, start: drag.start });
                }}
                onPointerUp={() => {
                  if (drag && drag.id === item.id && drag.start - drag.x > 70) {
                    skipClick.current = true;
                    setItems((list) => list.filter((row) => row.id !== item.id));
                  }
                  setDrag(null);
                }}
                onClick={() => {
                  if (skipClick.current) {
                    skipClick.current = false;
                    return;
                  }
                  setOpen(open === item.id ? null : item.id);
                  setItems((list) => list.map((row) => (row.id === item.id ? { ...row, unread: false } : row)));
                }}
                style={{
                  transform: `translateX(${dx}px)`,
                  background: t.bg,
                  display: "grid",
                  gridTemplateColumns: "28px 1fr auto",
                  gap: 8,
                  padding: "9px 2px",
                  cursor: "pointer",
                  borderBottom: `1px solid ${t.line}`,
                }}
              >
                <span style={{ width: 28, height: 28, borderRadius: "50%", background: A(t.dark ? 60 : 48, Math.max(42, accent.s * 100 - item.shift * 0.4)), color: onAccent, display: "grid", placeItems: "center", fontSize: 9, fontWeight: 750 }}>{item.initials}</span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12 }}>
                    <b style={{ fontWeight: 650 }}>{item.name}</b> <span style={{ color: t.muted }}>in {item.where}</span>
                  </div>
                  <div style={{ marginTop: 2, fontSize: 11.5, color: t.ink2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {highlight(item.body)}
                  </div>
                  {open === item.id && (
                    <form
                      onClick={(e) => e.stopPropagation()}
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!draft.trim()) return;
                        setDraft("");
                        setOpen(null);
                      }}
                      style={{ display: "flex", gap: 6, marginTop: 6 }}
                    >
                      <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`Reply to ${item.name.split(" ")[0]}...`} aria-label="Reply" style={{ flex: 1, height: 26, borderRadius: 6, border: `1px solid ${t.line}`, background: t.sunken, color: t.ink, font: "inherit", fontSize: 11, padding: "0 8px", outline: "none" }} />
                      <button type="submit" style={{ border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>Send</button>
                    </form>
                  )}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>{item.time}</span>
                  {item.unread && <span style={{ width: 7, height: 7, borderRadius: "50%", background: t.accent, boxShadow: `0 0 8px ${A(62, accent.s * 100, 0.7)}` }} />}
                </div>
              </div>
            </div>
          );
        })}
        {shown.length === 0 && <div style={{ padding: "16px 0", fontSize: 12, color: t.muted }}>Inbox zero.</div>}
      </div>

      <div style={{ position: "relative", marginTop: 10, textAlign: "center", fontSize: 10.5, color: t.muted }}>Tap to reply · swipe left to archive</div>
    </div>
  );
}
