"use client";

// Feed Post — single file, no dependencies besides React 18+.
// Copy this file into your app as components/feed-post.tsx and render <FeedPost />.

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

const SLIDES = [
  "M0 118 L48 78 L96 124 L150 64 L206 120 L258 82 L320 112 L320 200 L0 200 Z",
  "M0 130 L70 90 L120 140 L190 70 L250 128 L320 96 L320 200 L0 200 Z",
  "M0 100 L40 140 L110 72 L170 130 L230 60 L290 120 L320 90 L320 200 L0 200 Z",
];

const CAPTION = "Three hours, one ridge, zero regrets. Chasing light across the valley before the clouds dropped.";

export default function FeedPost({
  theme = "dark",
  accent = { h: 341, s: 0.72, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [slide, setSlide] = useState(0);
  const [following, setFollowing] = useState(false);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [more, setMore] = useState(false);
  const [all, setAll] = useState(false);
  const [draft, setDraft] = useState("");
  const [comments, setComments] = useState<string[]>([]);
  const likes = 1248 + (liked ? 1 : 0);
  const commentCount = 2 + comments.length;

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
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "2px 4px 8px" }}>
        <span style={{ width: 32, height: 32, borderRadius: "50%", background: t.accent, color: onAccent, display: "grid", placeItems: "center", fontSize: 11, fontWeight: 750 }}>EO</span>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12.5, fontWeight: 650 }}>
            ell.outdoors
            <svg width="12" height="12" viewBox="0 0 24 24" aria-label="Verified">
              <path d="M12 2l2.2 1.8 2.8-.2.8 2.7 2.4 1.5-1 2.7 1 2.7-2.4 1.5-.8 2.7-2.8-.2L12 22l-2.2-1.8-2.8.2-.8-2.7L3.8 16l1-2.7-1-2.7 2.4-1.5.8-2.7 2.8.2z" fill={t.accent} />
              <path d="m8.2 12 2.4 2.4 5-5" fill="none" stroke={onAccent} strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ fontSize: 10, color: t.muted, display: "flex", alignItems: "center", gap: 3 }}>
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" /></svg>
            Dolomites, Italy
          </div>
        </div>
        <button
          type="button"
          onClick={() => setFollowing((v) => !v)}
          aria-pressed={following}
          style={{
            marginLeft: "auto",
            height: 28,
            padding: "0 12px",
            borderRadius: 999,
            border: following ? `1px solid ${t.lineStrong}` : 0,
            background: following ? t.raised : t.accent,
            color: following ? t.ink : onAccent,
            font: "inherit",
            fontSize: 11.5,
            fontWeight: 680,
            cursor: "pointer",
          }}
        >
          {following ? "Following" : "Follow"}
        </button>
      </div>

      <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", height: 210 }}>
        <svg viewBox="0 0 320 200" width="100%" height="210" preserveAspectRatio="none" role="img" aria-label={`Photo ${slide + 1} of 3`}>
          <defs>
            <linearGradient id="fp-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={A(74)} />
              <stop offset="48%" stopColor={A(60)} />
              <stop offset="100%" stopColor={A(46)} />
            </linearGradient>
          </defs>
          <rect width="320" height="200" fill="url(#fp-sky)" />
          <circle cx="160" cy="70" r="46" fill={A(80, 70, 0.55)} />
          <polygon points={SLIDES[slide]} fill={A(30)} />
          <polygon points="0 156 80 124 150 168 230 118 320 150 320 200 0 200" fill={A(22)} opacity="0.95" />
        </svg>
        <button type="button" aria-label="Previous" onClick={() => setSlide((s) => (s + 2) % 3)} style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "30%", border: 0, background: "transparent", cursor: "pointer" }} />
        <button type="button" aria-label="Next" onClick={() => setSlide((s) => (s + 1) % 3)} style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: "30%", border: 0, background: "transparent", cursor: "pointer" }} />
        <span style={{ position: "absolute", top: 8, right: 8, height: 18, padding: "0 6px", borderRadius: 999, background: "rgba(0,0,0,0.45)", color: "#fff", fontFamily: MONO, fontSize: 9.5 }}>{slide + 1}/3</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 4px 0" }}>
        <button type="button" aria-pressed={liked} aria-label="Like" onClick={() => setLiked((v) => !v)} style={{ border: 0, background: "transparent", color: liked ? t.bad : t.ink, cursor: "pointer", padding: 0 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M12 19s-6-3.6-6-8a3.4 3.4 0 0 1 6-2 3.4 3.4 0 0 1 6 2c0 4.4-6 8-6 8Z" /></svg>
        </button>
        <button type="button" aria-label="Comment" onClick={() => setAll(true)} style={{ border: 0, background: "transparent", color: t.ink, cursor: "pointer", padding: 0 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M6 17 4 20V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H8Z" /></svg>
        </button>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={t.ink} strokeWidth="1.8" aria-hidden><path d="m5 12 14-7-4 16-3.2-6.2L5 12Z" /></svg>
        <div style={{ marginLeft: 8, display: "flex", alignItems: "center", gap: 4 }}>
          {[0, 1, 2].map((i) => (
            <button key={i} type="button" aria-label={`Slide ${i + 1}`} onClick={() => setSlide(i)} style={{ width: i === slide ? 12 : 5, height: 5, borderRadius: 99, border: 0, padding: 0, cursor: "pointer", background: i === slide ? t.accent : t.lineStrong }} />
          ))}
        </div>
        <button type="button" aria-pressed={saved} aria-label="Save" onClick={() => setSaved((v) => !v)} style={{ marginLeft: "auto", border: 0, background: "transparent", color: saved ? t.accent : t.ink, cursor: "pointer", padding: 0 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M7 4h10a1 1 0 0 1 1 1v15l-6-3-6 3V5a1 1 0 0 1 1-1Z" /></svg>
        </button>
      </div>

      <div style={{ padding: "6px 4px 0", fontSize: 12.5, fontWeight: 680, fontVariantNumeric: "tabular-nums" }}>{likes.toLocaleString()} <span style={{ fontWeight: 500, color: t.ink2 }}>likes</span></div>
      <p style={{ margin: "4px 4px 0", fontSize: 12, lineHeight: 1.45, color: t.ink2 }}>
        <b style={{ color: t.ink, fontWeight: 680 }}>ell.outdoors</b>{" "}
        {more ? CAPTION : "Three hours, one ridge, zero regrets. Chasing light across the v... "}
        {!more && (
          <button type="button" onClick={() => setMore(true)} style={{ border: 0, background: "transparent", color: t.muted, font: "inherit", fontSize: 12, cursor: "pointer", padding: 0 }}>more</button>
        )}
      </p>
      <div style={{ padding: "4px 4px 0", fontSize: 12, color: t.ink2 }}>
        <b style={{ color: t.ink }}>tobi</b> Which trail is this?
      </div>
      {all && (
        <div style={{ padding: "2px 4px 0", fontSize: 12, color: t.ink2 }}>
          <b style={{ color: t.ink }}>maya</b> The third ridge. Go before 7.
          {comments.map((c, i) => (
            <div key={i}><b style={{ color: t.ink }}>you</b> {c}</div>
          ))}
        </div>
      )}
      {!all && (
        <button type="button" onClick={() => setAll(true)} style={{ border: 0, background: "transparent", color: t.muted, font: "inherit", fontSize: 11.5, cursor: "pointer", padding: "4px 4px 0" }}>
          View all {commentCount} comments
        </button>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const text = draft.trim();
          if (!text) return;
          setComments((list) => [...list, text]);
          setDraft("");
          setAll(true);
        }}
        style={{ display: "flex", alignItems: "center", gap: 8, margin: "8px 2px 0", padding: "0 10px", height: 32, borderRadius: 10, border: `1px solid ${t.line}`, background: t.sunken }}
      >
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add a comment..." aria-label="Add a comment" style={{ flex: 1, border: 0, background: "transparent", color: t.ink, font: "inherit", fontSize: 12, outline: "none" }} />
        <button type="submit" style={{ border: 0, background: "transparent", color: draft.trim() ? t.accent : t.muted, font: "inherit", fontSize: 12, fontWeight: 680, cursor: "pointer" }}>Post</button>
      </form>
      <div style={{ textAlign: "center", marginTop: 8, fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>2 HOURS AGO</div>
    </div>
  );
}
