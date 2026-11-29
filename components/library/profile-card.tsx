"use client";

// Profile Card — single file, no dependencies besides React 18+.
// Copy this file into your app as components/profile-card.tsx and render <ProfileCard />.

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

export default function ProfileCard({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [following, setFollowing] = useState(false);
  const [followers, setFollowers] = useState(2140);

  const toggle = () => {
    setFollowing((f) => !f);
    setFollowers((n) => (following ? n - 1 : n + 1));
  };

  return (
    <div
      style={{
        width: 300,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        overflow: "hidden",
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          height: 62,
          background: `linear-gradient(115deg, ${t.accent}, hsl(268 60% 62%), hsl(190 60% 55%))`,
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,.28) 1px, transparent 0)",
            backgroundSize: "11px 11px",
            opacity: 0.5,
          }}
        />
      </div>

      <div style={{ padding: "0 15px 15px", marginTop: -22 }}>
        <div
          style={{
            width: 46,
            height: 46,
            borderRadius: 999,
            background: "hsl(226 50% 52%)",
            color: "#fff",
            display: "grid",
            placeItems: "center",
            fontSize: 15,
            fontWeight: 700,
            border: `3px solid ${t.bg}`,
            boxShadow: `0 0 0 1px ${t.line}`,
          }}
        >
          MR
        </div>

        <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginTop: 7 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em" }}>Mara Reyes</div>
            <div style={{ fontSize: 9.5, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>@marareyes</div>
          </div>
          <span
            style={{
              marginLeft: "auto",
              fontSize: 8.5,
              fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: t.accent,
              border: `1px solid ${t.accent}44`,
              background: `${t.accent}10`,
              borderRadius: 4,
              padding: "2px 5px",
              whiteSpace: "nowrap",
            }}
          >
            admin
          </span>
        </div>

        <div style={{ fontSize: 10.5, color: t.ink2, marginTop: 7, lineHeight: 1.5 }}>
          Design systems lead. Building calm interfaces for loud problems.
        </div>

        <div style={{ display: "flex", gap: 14, marginTop: 11 }}>
          {[
            ["Posts", "184"],
            ["Followers", followers.toLocaleString()],
            ["Following", "98"],
          ].map(([label, value]) => (
            <div key={label}>
              <div style={{ fontSize: 12.5, fontWeight: 600, fontVariantNumeric: "tabular-nums", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
                {value}
              </div>
              <div style={{ fontSize: 8.5, color: t.muted, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                {label}
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={toggle}
          style={{
            marginTop: 13,
            width: "100%",
            height: 32,
            borderRadius: 8,
            border: `1px solid ${following ? t.line : t.ink}`,
            background: following ? "transparent" : t.ink,
            color: following ? t.ink2 : t.bg,
            fontSize: 11.5,
            fontWeight: 550,
            font: "inherit",
            cursor: "pointer",
            transition: "all 0.16s ease",
          }}
        >
          {following ? "Following ✓" : "Follow"}
        </button>
      </div>
    </div>
  );
}
