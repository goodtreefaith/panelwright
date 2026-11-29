"use client";

// Post Composer — single file, no dependencies besides React 18+.
// Copy this file into your app as components/post-composer.tsx and render <PostComposer />.

import { useState, type CSSProperties } from "react";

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

const TAGS = ["#buildinpublic", "#designsystems", "#launchday", "#react"];
const AUDIENCES = ["Everyone", "Team", "Followers"] as const;
const MAX = 280;

type Audience = (typeof AUDIENCES)[number];
type Post = { id: number; body: string; ago: string; likes: number; liked: boolean };

function Rich({ text, accent }: { text: string; accent: string }) {
  const parts = text.split(/(#[a-z0-9]+)/i);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("#") ? (
          <span key={i} style={{ color: accent }}>{p}</span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

export default function PostComposer({
  theme = "dark",
  accent = { h: 221, s: 0.69, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [text, setText] = useState("");
  const [audience, setAudience] = useState<Audience>("Everyone");
  const [menu, setMenu] = useState(false);
  const [image, setImage] = useState(false);
  const [poll, setPoll] = useState(false);
  const [when, setWhen] = useState(false);
  const [sticker, setSticker] = useState(false);
  const [posts, setPosts] = useState<Post[]>([
    { id: 1, body: "Shipped the new dashboard widgets today #launchday", ago: "2h", likes: 24, liked: false },
  ]);

  const over = text.length > MAX;
  const ready = text.trim().length > 0 && !over;
  const ring = Math.min(1, text.length / MAX);
  const c = 2 * Math.PI * 7;

  const publish = () => {
    if (!ready) return;
    const bits = [text.trim()];
    if (poll) bits.push("Poll attached");
    if (when) bits.push("Scheduled tomorrow 9:00");
    setPosts((rows) => [{ id: Date.now(), body: bits.join(" · "), ago: "now", likes: 0, liked: false }, ...rows]);
    setText("");
    setImage(false);
    setPoll(false);
    setWhen(false);
    setSticker(false);
  };

  const toolBtn = (on: boolean): CSSProperties => ({
    border: 0,
    background: on ? t.accentSoft : "transparent",
    color: on ? t.accent : t.muted,
    font: "inherit",
    fontSize: 10.5,
    borderRadius: 6,
    padding: "4px 6px",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
  });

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
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>New post</span>
        <div style={{ marginLeft: "auto", position: "relative" }}>
          <button
            onClick={() => setMenu((v) => !v)}
            aria-expanded={menu}
            style={{
              border: `1px solid ${t.line}`,
              background: t.raised,
              color: t.ink,
              font: "inherit",
              fontSize: 10.5,
              borderRadius: 8,
              padding: "4px 8px",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
              <circle cx="12" cy="12" r="8" />
              <path d="M3 12h18M12 4c2.4 2.6 2.4 13.4 0 16M12 4c-2.4 2.6-2.4 13.4 0 16" />
            </svg>
            {audience}
            <svg width="8" height="8" viewBox="0 0 10 10" fill={t.muted} aria-hidden>
              <path d="M2 3.5 5 7l3-3.5" />
            </svg>
          </button>
          {menu && (
            <div
              style={{
                position: "absolute",
                top: 30,
                right: 0,
                zIndex: 2,
                minWidth: 120,
                background: t.raised,
                border: `1px solid ${t.lineStrong}`,
                borderRadius: 8,
                padding: 4,
                boxShadow: "0 12px 28px -16px rgba(0,0,0,0.8)",
              }}
            >
              {AUDIENCES.map((a) => (
                <button
                  key={a}
                  onClick={() => {
                    setAudience(a);
                    setMenu(false);
                  }}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    border: 0,
                    borderRadius: 5,
                    background: a === audience ? t.accentSoft : "transparent",
                    color: a === audience ? t.accent : t.ink,
                    font: "inherit",
                    fontSize: 11,
                    padding: "6px 8px",
                    cursor: "pointer",
                  }}
                >
                  {a}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 12,
          borderRadius: 12,
          border: `1px solid ${t.line}`,
          background: t.dark ? "rgba(255,255,255,0.025)" : t.sunken,
          padding: 10,
        }}
      >
        <div style={{ display: "flex", gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: t.accent,
              color: t.dark ? "#0a0a0a" : "#fff",
              display: "grid",
              placeItems: "center",
              fontSize: 12,
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            Y
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What are you working on?"
            rows={2}
            aria-label="Post text"
            style={{
              flex: 1,
              resize: "none",
              border: 0,
              outline: "none",
              background: "transparent",
              color: t.ink,
              font: "inherit",
              fontSize: 13,
              lineHeight: 1.45,
              padding: "6px 0 0",
            }}
          />
        </div>

        {(image || poll || when || sticker) && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
            {image && <Chip t={t} label="dashboard.png" onClear={() => setImage(false)} />}
            {poll && <Chip t={t} label="Poll · 2 options" onClear={() => setPoll(false)} />}
            {when && <Chip t={t} label="Tomorrow · 9:00" onClear={() => setWhen(false)} />}
            {sticker && <Chip t={t} label="Sticker" onClear={() => setSticker(false)} />}
          </div>
        )}

        <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
          {TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setText((v) => (v.includes(tag) ? v : `${v}${v && !v.endsWith(" ") ? " " : ""}${tag} `))}
              style={{
                border: 0,
                background: "transparent",
                color: t.muted,
                font: "inherit",
                fontSize: 10,
                cursor: "pointer",
                padding: 0,
              }}
            >
              {tag}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 2, marginTop: 8, paddingTop: 8, borderTop: `1px solid ${t.line}` }}>
          <button type="button" onClick={() => setImage((v) => !v)} aria-pressed={image} style={toolBtn(image)}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <rect x="4" y="5" width="16" height="14" rx="2" />
              <circle cx="9" cy="10" r="1.4" />
              <path d="m4 16 5-4 4 3 3-2 4 3" />
            </svg>
            Image
          </button>
          <button type="button" onClick={() => setPoll((v) => !v)} aria-pressed={poll} style={toolBtn(poll)}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M5 19V10M10 19V5M15 19v-6M20 19H3" />
            </svg>
            Poll
          </button>
          <button type="button" onClick={() => setSticker((v) => !v)} aria-pressed={sticker} aria-label="Add sticker" style={toolBtn(sticker)}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <circle cx="12" cy="12" r="8" />
              <path d="M8.5 10h.01M15.5 10h.01M8.5 14.5c1.2 1.4 5.8 1.4 7 0" strokeLinecap="round" />
            </svg>
          </button>
          <button type="button" onClick={() => setWhen((v) => !v)} aria-pressed={when} aria-label="Schedule" style={toolBtn(when)}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <circle cx="12" cy="12" r="8" />
              <path d="M12 8v4l2.5 2" strokeLinecap="round" />
            </svg>
          </button>
          <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 6 }}>
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
              <circle cx="9" cy="9" r="7" fill="none" stroke={t.lineStrong} strokeWidth="1.6" />
              <circle
                cx="9"
                cy="9"
                r="7"
                fill="none"
                stroke={over ? t.bad : t.accent}
                strokeWidth="1.6"
                strokeDasharray={`${c * ring} ${c}`}
                strokeLinecap="round"
                transform="rotate(-90 9 9)"
              />
            </svg>
            <button
              type="button"
              onClick={publish}
              disabled={!ready}
              style={{
                border: `1px solid ${ready ? t.accent : t.line}`,
                borderRadius: 8,
                background: ready ? t.accent : "transparent",
                color: ready ? (t.dark ? "#0a0a0a" : "#fff") : t.muted,
                font: "inherit",
                fontSize: 11.5,
                fontWeight: 650,
                padding: "5px 12px",
                cursor: ready ? "pointer" : "default",
                boxShadow: ready ? t.accentGlow : "none",
              }}
            >
              Post
            </button>
          </span>
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 8 }}>
        {posts.map((p) => (
          <div key={p.id} style={{ padding: "10px 4px 2px", borderTop: `1px solid ${t.line}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  background: t.accent,
                  color: t.dark ? "#0a0a0a" : "#fff",
                  display: "grid",
                  placeItems: "center",
                  fontSize: 9,
                  fontWeight: 700,
                }}
              >
                Y
              </div>
              <span style={{ fontSize: 12, fontWeight: 650 }}>You</span>
              <span style={{ fontSize: 10.5, color: t.muted }}>· {p.ago}</span>
            </div>
            <div style={{ marginTop: 6, fontSize: 12.5, lineHeight: 1.45, color: t.ink }}>
              <Rich text={p.body} accent={t.accent} />
            </div>
            <button
              onClick={() =>
                setPosts((rows) =>
                  rows.map((row) =>
                    row.id === p.id
                      ? { ...row, liked: !row.liked, likes: row.likes + (row.liked ? -1 : 1) }
                      : row,
                  ),
                )
              }
              aria-pressed={p.liked}
              style={{
                marginTop: 8,
                border: 0,
                background: "transparent",
                color: p.liked ? t.bad : t.muted,
                font: "inherit",
                fontSize: 11,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: 0,
                fontFamily: MONO,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill={p.liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" />
              </svg>
              {p.likes}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Chip({
  t,
  label,
  onClear,
}: {
  t: ReturnType<typeof kit>;
  label: string;
  onClear: () => void;
}) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        borderRadius: 6,
        background: t.accentSoft,
        color: t.accent,
        fontSize: 10,
        padding: "3px 6px 3px 8px",
      }}
    >
      {label}
      <button
        type="button"
        onClick={onClear}
        aria-label={`Remove ${label}`}
        style={{ border: 0, background: "transparent", color: "inherit", cursor: "pointer", padding: 0, display: "grid" }}
      >
        <svg width="8" height="8" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M2 2l6 6M8 2 2 8" />
        </svg>
      </button>
    </span>
  );
}
