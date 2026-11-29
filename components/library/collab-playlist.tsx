"use client";

// Collab Playlist — single file, no dependencies besides React 18+.
// Copy this file into your app as components/collab-playlist.tsx and render <CollabPlaylist />.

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

type Track = { title: string; artist: string; len: string; by: string; hue: number };

const TRACKS: Track[] = [
  { title: "Midnight City", artist: "M83", len: "4:03", by: "Lena", hue: 200 },
  { title: "Dreams", artist: "Fleetwood Mac", len: "4:17", by: "Omar", hue: 28 },
  { title: "Get Lucky", artist: "Daft Punk", len: "6:09", by: "Jo", hue: 168 },
  { title: "Electric Feel", artist: "MGMT", len: "3:49", by: "Lena", hue: 200 },
  { title: "Redbone", artist: "Childish Gambino", len: "5:27", by: "Omar", hue: 28 },
];

export default function CollabPlaylist({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [now, setNow] = useState(2);
  const [playing, setPlaying] = useState(true);

  const pick = (i: number) => {
    if (i === now) setPlaying((p) => !p);
    else {
      setNow(i);
      setPlaying(true);
    }
  };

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
      <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
        <div style={{ width: 44, height: 44, borderRadius: 10, background: `${t.accent}16`, border: `1px solid ${t.accent}33`, display: "grid", placeItems: "center", color: t.accent, flexShrink: 0, boxSizing: "border-box" }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Roadtrip Friday</div>
          <div style={{ fontSize: 11, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{TRACKS.length} tracks, 24 min, 3 collaborators</div>
        </div>
      </div>

      <div style={{ marginTop: 12, display: "grid", gap: 2 }}>
        {TRACKS.map((tr, i) => {
          const on = i === now;
          return (
            <button
              key={tr.title}
              aria-label={`${on && playing ? "Pause" : "Play"} ${tr.title}`}
              onClick={() => pick(i)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                width: "100%",
                textAlign: "left",
                padding: "7px 8px",
                borderRadius: 8,
                border: `1px solid ${on ? `${t.accent}44` : "transparent"}`,
                background: on ? `${t.accent}10` : "transparent",
                cursor: "pointer",
                fontFamily: "inherit",
                color: t.ink,
              }}
            >
              <span style={{ width: 16, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 1.5, height: 12, flexShrink: 0 }}>
                {on ? (
                  [0, 1, 2].map((b) => (
                    <span key={b} style={{ width: 2.5, background: t.accent, borderRadius: 1, height: "100%", transformOrigin: "bottom", animation: playing ? `cpbar .9s ease-in-out ${b * 0.15}s infinite` : "none", transform: playing ? undefined : "scaleY(.35)" }} />
                  ))
                ) : (
                  <span style={{ fontSize: 10, fontFamily: MONO, color: t.muted, alignSelf: "center" }}>{i + 1}</span>
                )}
              </span>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 11.5, fontWeight: on ? 600 : 500, color: on ? t.accent : t.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tr.title}</div>
                <div style={{ fontSize: 10, color: t.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tr.artist}</div>
              </div>
              <span
                title={`Added by ${tr.by}`}
                style={{ width: 20, height: 20, borderRadius: 999, background: `hsl(${tr.hue} 48% 52%)`, color: "#fff", display: "grid", placeItems: "center", fontSize: 8.5, fontWeight: 700, flexShrink: 0 }}
              >
                {tr.by[0]}
              </span>
              <span style={{ fontSize: 10, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: t.muted, width: 28, textAlign: "right" }}>{tr.len}</span>
            </button>
          );
        })}
      </div>

      <button
        style={{ marginTop: 10, width: "100%", height: 30, borderRadius: 8, border: `1px dashed ${t.line}`, background: "transparent", color: t.muted, fontSize: 11, fontFamily: "inherit", cursor: "pointer" }}
      >
        + Add a track
      </button>

      <style>{`@keyframes cpbar{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}`}</style>
    </div>
  );
}
