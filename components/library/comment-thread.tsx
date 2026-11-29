"use client";

// Comment Thread — single file, no dependencies besides React 18+.
// Copy this file into your app as components/comment-thread.tsx and render <CommentThread />.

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

type Comment = {
  id: string;
  initials: string;
  name: string;
  time: string;
  body: string;
  likes: number;
  reply?: boolean;
};

const HIDDEN: Comment[] = [
  { id: "h1", initials: "M", name: "Maya", time: "1h", body: "Light mode washes the top edge out.", likes: 2, reply: true },
  { id: "h2", initials: "L", name: "Leo", time: "48m", body: "I can soften the highlight stop.", likes: 1, reply: true },
];

const ROOT: Comment[] = [
  { id: "c1", initials: "M", name: "Maya", time: "2h", body: "The tilted podium is great. Can we try a softer glow in light mode?", likes: 8 },
  { id: "c2", initials: "S", name: "Sam", time: "20m", body: "Pushed a fix for both.", likes: 5, reply: true },
  { id: "c3", initials: "S", name: "Sam", time: "35m", body: "Should the “you” row stay pinned when you’re already in the top three?", likes: 1 },
];

export default function CommentThread({
  theme = "dark",
  accent = { h: 191, s: 0.79, v: 0.93 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [open, setOpen] = useState(false);
  const [likes, setLikes] = useState<Record<string, number>>({});
  const [on, setOn] = useState<Record<string, boolean>>({});
  const [extra, setExtra] = useState<Comment[]>([]);
  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);

  const total = ROOT.length + HIDDEN.length + extra.length;

  function toggleLike(id: string, base: number) {
    setOn((m) => {
      const next = !m[id];
      setLikes((ls) => ({ ...ls, [id]: base + (next ? 1 : 0) }));
      return { ...m, [id]: next };
    });
  }

  function post() {
    const text = draft.trim();
    if (!text) return;
    setExtra((list) => [
      ...list,
      { id: `e${list.length}`, initials: "Y", name: "You", time: "now", body: text, likes: 0, reply: replyTo !== null },
    ]);
    setDraft("");
    setReplyTo(null);
    if (replyTo) setOpen(true);
  }

  function Row({ c }: { c: Comment }) {
    const count = likes[c.id] ?? c.likes;
    return (
      <div style={{ display: "grid", gridTemplateColumns: "28px 1fr", gap: 8, padding: "8px 0" }}>
        <span style={{ width: 28, height: 28, borderRadius: "50%", background: t.accent, color: onAccent, display: "grid", placeItems: "center", fontSize: 11, fontWeight: 750 }}>{c.initials}</span>
        <div>
          <div style={{ fontSize: 12 }}>
            <b style={{ fontWeight: 650 }}>{c.name}</b>
            <span style={{ color: t.muted, fontFamily: MONO, fontSize: 10 }}> · {c.time}</span>
          </div>
          <div style={{ fontSize: 12, color: t.ink2, lineHeight: 1.45, marginTop: 2 }}>{c.body}</div>
          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <button type="button" onClick={() => toggleLike(c.id, c.likes)} aria-pressed={!!on[c.id]} style={{ border: 0, background: "transparent", color: on[c.id] ? t.accent : t.muted, font: "inherit", fontSize: 10.5, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4, padding: 0 }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill={on[c.id] ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" aria-hidden><path d="M12 19s-6-3.6-6-8a3.4 3.4 0 0 1 6-2 3.4 3.4 0 0 1 6 2c0 4.4-6 8-6 8Z" /></svg>
              {count}
            </button>
            <button type="button" onClick={() => setReplyTo(c.id)} style={{ border: 0, background: "transparent", color: replyTo === c.id ? t.accent : t.muted, font: "inherit", fontSize: 10.5, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4, padding: 0 }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M9 14 4 9l5-5" /><path d="M4 9h9a7 7 0 0 1 7 7v3" /></svg>
              Reply
            </button>
          </div>
        </div>
      </div>
    );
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
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(100% 50% at 50% 110%, ${`hsl(${accent.h} ${accent.s * 100}% 66% / 0.1)`}, transparent 70%)` }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden><path d="M6 17 4 20V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H8Z" /></svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Discussion</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>{total} COMMENTS</span>
      </div>

      <div style={{ position: "relative" }}>
        <Row c={ROOT[0]} />
        <div style={{ marginLeft: 13, paddingLeft: 14, borderLeft: `1px dashed ${t.lineStrong}` }}>
          <button type="button" onClick={() => setOpen((v) => !v)} style={{ border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 11, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 0 6px" }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" style={{ transform: open ? "rotate(180deg)" : "none" }} aria-hidden><path d="m6 9 6 6 6-6" /></svg>
            {open ? "Hide replies" : "View 2 more replies"}
          </button>
          {open && HIDDEN.map((c) => <Row key={c.id} c={c} />)}
          <Row c={ROOT[1]} />
          {extra.filter((c) => c.reply).map((c) => <Row key={c.id} c={c} />)}
        </div>
        <Row c={ROOT[2]} />
        {extra.filter((c) => !c.reply).map((c) => <Row key={c.id} c={c} />)}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          post();
        }}
        style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginTop: 6, padding: "4px 4px 4px 12px", borderRadius: 12, border: `1px solid ${t.line}`, background: t.sunken }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={replyTo ? "Write a reply..." : "Add a comment..."}
          aria-label={replyTo ? "Write a reply" : "Add a comment"}
          style={{ flex: 1, height: 32, border: 0, background: "transparent", color: t.ink, font: "inherit", fontSize: 12, outline: "none" }}
        />
        <button type="submit" style={{ border: 0, background: "transparent", color: draft.trim() ? t.accent : t.muted, font: "inherit", fontSize: 12, fontWeight: 650, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4, padding: "0 8px" }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="m5 12 14-7-4 16-3.2-6.2L5 12Z" /></svg>
          Post
        </button>
      </form>
    </div>
  );
}
