"use client";

// Comment Thread — single file, no dependencies besides React 18+.
// Copy this file into your app as components/comment-thread.tsx and render <CommentThread />.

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
const MONO = "ui-monospace, monospace";

type Comment = { id: number; who: string; hue: number; time: string; text: string; likes: number; liked: boolean; replies?: Comment[] };

const INITIAL: Comment[] = [
  {
    id: 1, who: "Ken Okafor", hue: 152, time: "1h", likes: 5, liked: false,
    text: "The new pricing table reads so much clearer. Can we A/B the annual toggle default?",
    replies: [
      { id: 2, who: "Mara Reyes", hue: 226, time: "48m", likes: 2, liked: true, text: "Yes — I’ll set up the experiment tomorrow. 50/50 split." },
      { id: 3, who: "Ada Lim", hue: 38, time: "22m", likes: 0, liked: false, text: "Tracking the event as pricing_toggle_default so we can segment later." },
    ],
  },
  { id: 4, who: "Priya Nair", hue: 268, time: "35m", likes: 1, liked: false, text: "Copy on the Enterprise card could be shorter. Happy to draft a few options." },
];

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

export default function CommentThread({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [comments, setComments] = useState<Comment[]>(INITIAL);
  const [draft, setDraft] = useState("");
  const [nextId, setNextId] = useState(10);

  const like = (id: number) => {
    const upd = (c: Comment): Comment => ({
      ...c,
      likes: c.id === id ? c.likes + (c.liked ? -1 : 1) : c.likes,
      liked: c.id === id ? !c.liked : c.liked,
      replies: c.replies?.map(upd),
    });
    setComments((p) => p.map(upd));
  };

  const post = () => {
    const text = draft.trim();
    if (!text) return;
    setComments((p) => [...p, { id: nextId, who: "You", hue: 190, time: "now", likes: 0, liked: false, text }]);
    setNextId((n) => n + 1);
    setDraft("");
  };

  const row = (c: Comment, nested: boolean) => (
    <div key={c.id} style={{ display: "flex", gap: 9, marginTop: nested ? 10 : 14 }}>
      <span style={{ width: nested ? 22 : 28, height: nested ? 22 : 28, borderRadius: 999, background: `hsl(${c.hue} 52% 52%)`, color: "#fff", display: "grid", placeItems: "center", fontSize: nested ? 8 : 10, fontWeight: 700, flexShrink: 0 }}>
        {initials(c.who)}
      </span>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ fontSize: 11.5, fontWeight: 600 }}>
          {c.who} <span style={{ fontWeight: 400, color: t.muted, fontSize: 10, fontFamily: MONO }}>· {c.time}</span>
        </div>
        <div style={{ fontSize: 11.5, color: t.ink2, marginTop: 2, lineHeight: 1.5 }}>{c.text}</div>
        <div style={{ display: "flex", gap: 12, marginTop: 4 }}>
          <button
            onClick={() => like(c.id)}
            aria-label={`Like comment by ${c.who}`}
            aria-pressed={c.liked}
            style={{ border: 0, background: "transparent", padding: 0, cursor: "pointer", fontSize: 10.5, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: c.liked ? t.bad : t.muted }}
          >
            {c.liked ? "♥" : "♡"} {c.likes}
          </button>
          <button aria-label={`Reply to ${c.who}`} style={{ border: 0, background: "transparent", padding: 0, cursor: "pointer", fontSize: 10.5, fontFamily: MONO, color: t.muted }}>
            reply
          </button>
        </div>
        {c.replies && (
          <div style={{ borderLeft: `2px solid ${t.line}`, paddingLeft: 10, marginTop: 4 }}>{c.replies.map((r) => row(r, true))}</div>
        )}
      </div>
    </div>
  );

  const total = comments.reduce((s, c) => s + 1 + (c.replies?.length ?? 0), 0);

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
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Comments</div>
        <span style={{ marginLeft: 7, fontSize: 11, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{total}</span>
      </div>

      {comments.map((c) => row(c, false))}

      <div style={{ display: "flex", gap: 8, marginTop: 16, paddingTop: 13, borderTop: `1px solid ${t.line}`, alignItems: "center" }}>
        <span style={{ width: 26, height: 26, borderRadius: 999, background: "hsl(190 52% 48%)", color: "#fff", display: "grid", placeItems: "center", fontSize: 9, fontWeight: 700, flexShrink: 0 }}>YO</span>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && post()}
          aria-label="Write a comment"
          placeholder="Add a comment…"
          style={{ flex: 1, minWidth: 0, height: 30, borderRadius: 8, border: `1px solid ${t.line}`, background: t.panel, color: t.ink, padding: "0 10px", fontSize: 11.5, fontFamily: "inherit", outline: "none" }}
        />
        <button
          onClick={post}
          disabled={!draft.trim()}
          aria-label="Post comment"
          style={{ height: 30, padding: "0 11px", borderRadius: 8, border: 0, background: t.ink, color: t.bg, fontSize: 11, fontWeight: 550, fontFamily: "inherit", cursor: draft.trim() ? "pointer" : "not-allowed", opacity: draft.trim() ? 1 : 0.4 }}
        >
          Post
        </button>
      </div>
    </div>
  );
}
