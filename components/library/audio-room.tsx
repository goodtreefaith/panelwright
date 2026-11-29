"use client";

// Audio Room — single file, no dependencies besides React 18+.
// Copy this file into your app as components/audio-room.tsx and render <AudioRoom />.

import { useEffect, useState } from "react";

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

type Speaker = { name: string; first: string; hue: number; host: boolean };

const SPEAKERS: Speaker[] = [
  { name: "Priya Raman", first: "Priya", hue: 262, host: true },
  { name: "Marcus Hale", first: "Marcus", hue: 18, host: false },
  { name: "Ines Duarte", first: "Ines", hue: 168, host: false },
];

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

export default function AudioRoom({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [muted, setMuted] = useState(true);
  const [left, setLeft] = useState(false);
  const [listeners, setListeners] = useState(248);
  const [speaking, setSpeaking] = useState(0);

  useEffect(() => {
    if (left) return;
    const id = setInterval(() => {
      setSpeaking((s) => (s + 1) % SPEAKERS.length);
      setListeners((n) => n + (n % 3 === 0 ? -1 : 2));
    }, 2200);
    return () => clearInterval(id);
  }, [left]);

  if (left) {
    return (
      <div style={{ width: 340, padding: 22, border: `1px dashed ${t.line}`, borderRadius: 14, textAlign: "center", color: t.muted, fontSize: 11.5, fontFamily: MONO, boxSizing: "border-box" }}>
        you left the room ·{" "}
        <button
          onClick={() => {
            setLeft(false);
            setMuted(true);
          }}
          style={{ border: 0, background: "transparent", color: t.accent, cursor: "pointer", font: "inherit" }}
        >
          rejoin
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 9, fontFamily: MONO, letterSpacing: "0.1em", textTransform: "uppercase", color: t.bad, border: `1px solid ${t.bad}44`, background: `${t.bad}10`, borderRadius: 4, padding: "2px 6px" }}>
          <span style={{ width: 5, height: 5, borderRadius: 999, background: t.bad, animation: "arblink 1.4s ease-in-out infinite" }} />
          live
        </span>
        <span style={{ fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>41:12</span>
        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 4, fontSize: 10.5, fontFamily: MONO, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M3 14v-2a9 9 0 0 1 18 0v2M3 14a2 2 0 0 0 2 2h1v-5H5a2 2 0 0 0-2 2zm18 0a2 2 0 0 1-2 2h-1v-5h1a2 2 0 0 1 2 2z" />
          </svg>
          {listeners.toLocaleString()}
        </span>
      </div>

      <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 10, lineHeight: 1.25 }}>
        Pricing your first SaaS: what founders get wrong
      </div>

      <div style={{ display: "flex", justifyContent: "space-around", marginTop: 18 }}>
        {SPEAKERS.map((s, i) => {
          const on = i === speaking;
          return (
            <div key={s.name} style={{ textAlign: "center", width: 80 }}>
              <div style={{ position: "relative", width: 56, height: 56, margin: "0 auto" }}>
                <span
                  style={{
                    position: "absolute",
                    inset: -4,
                    borderRadius: 999,
                    border: `2px solid ${t.ok}`,
                    opacity: on ? 1 : 0,
                    transform: on ? "scale(1)" : "scale(.92)",
                    transition: "all .25s ease",
                    animation: on ? "arpulse 1.2s ease-in-out infinite" : "none",
                  }}
                />
                <div style={{ width: 56, height: 56, borderRadius: 999, background: `hsl(${s.hue} 48% 52%)`, color: "#fff", display: "grid", placeItems: "center", fontSize: 16, fontWeight: 700 }}>
                  {initials(s.name)}
                </div>
                {s.host && (
                  <span style={{ position: "absolute", left: "50%", bottom: -6, transform: "translateX(-50%)", fontSize: 8, fontFamily: MONO, letterSpacing: "0.08em", textTransform: "uppercase", background: t.ink, color: t.bg, borderRadius: 999, padding: "1px 6px" }}>
                    host
                  </span>
                )}
              </div>
              <div style={{ fontSize: 11, fontWeight: 550, marginTop: 11 }}>{s.first}</div>
              <div style={{ fontSize: 9.5, color: on ? t.ok : t.muted, fontFamily: MONO }}>{on ? "speaking" : "listening"}</div>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 18, paddingTop: 13, borderTop: `1px solid ${t.line}` }}>
        <button
          aria-label={muted ? "Unmute microphone" : "Mute microphone"}
          aria-pressed={!muted}
          onClick={() => setMuted((m) => !m)}
          style={{
            width: 36,
            height: 34,
            borderRadius: 9,
            border: `1px solid ${muted ? t.line : `${t.ok}66`}`,
            background: muted ? t.panel : `${t.ok}14`,
            color: muted ? t.muted : t.ok,
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
            {muted && <path d="M4 4l16 16" />}
          </svg>
        </button>
        <div style={{ flex: 1, display: "flex", alignItems: "center", fontSize: 10.5, color: t.muted }}>
          {muted ? "You're muted" : "You're on mic"}
        </div>
        <button
          aria-label="Leave room quietly"
          onClick={() => setLeft(true)}
          style={{ height: 34, padding: "0 14px", borderRadius: 9, border: `1px solid ${t.bad}55`, background: `${t.bad}10`, color: t.bad, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer" }}
        >
          ✌ Leave quietly
        </button>
      </div>

      <style>{`@keyframes arpulse{0%,100%{box-shadow:0 0 0 0 ${t.ok}55}50%{box-shadow:0 0 0 6px ${t.ok}00}}@keyframes arblink{0%,100%{opacity:1}50%{opacity:.3}}`}</style>
    </div>
  );
}
