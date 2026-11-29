"use client";

// Friend Requests — single file, no dependencies besides React 18+.
// Copy this file into your app as components/friend-requests.tsx and render <FriendRequests />.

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

type Req = { id: number; name: string; handle: string; mutual: number; hue: number };

const INITIAL: Req[] = [
  { id: 1, name: "Leah Fernandez", handle: "@leahf", mutual: 12, hue: 226 },
  { id: 2, name: "Diego Santos", handle: "@dsantos", mutual: 4, hue: 152 },
  { id: 3, name: "Amara Bello", handle: "@amara", mutual: 27, hue: 38 },
];

const initials = (n: string) =>
  n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

export default function FriendRequests({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [reqs, setReqs] = useState(INITIAL);
  const [resolved, setResolved] = useState<Record<number, "accepted" | "declined">>({});

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Friend requests</div>
        <span
          style={{
            fontSize: 9,
            fontFamily: "ui-monospace, monospace",
            background: t.accent,
            color: "#fff",
            borderRadius: 999,
            padding: "1px 6px",
          }}
        >
          {reqs.length}
        </span>
        <span style={{ marginLeft: "auto", fontSize: 9.5, color: t.muted, fontFamily: "ui-monospace, monospace" }}>
          pending
        </span>
      </div>

      <div style={{ marginTop: 11, display: "grid", gap: 7 }}>
        {reqs.length === 0 && (
          <div style={{ padding: "24px 0", textAlign: "center", fontSize: 11, color: t.muted }}>
            You&apos;re all caught up.
            <button
              onClick={() => {
                setReqs(INITIAL);
                setResolved({});
              }}
              style={{
                display: "block",
                margin: "8px auto 0",
                border: `1px solid ${t.line}`,
                background: "transparent",
                color: t.ink2,
                borderRadius: 5,
                padding: "2px 8px",
                fontSize: 9.5,
                fontFamily: "ui-monospace, monospace",
                cursor: "pointer",
              }}
            >
              reset
            </button>
          </div>
        )}

        {reqs.map((r) => {
          const state = resolved[r.id];
          return (
            <div
              key={r.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                padding: "8px 9px",
                border: `1px solid ${t.line}`,
                borderRadius: 9,
                background: state ? t.panel : t.bg,
                opacity: state === "declined" ? 0.55 : 1,
                transition: "opacity 0.2s ease, background 0.2s ease",
              }}
            >
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 999,
                  background: `hsl(${r.hue} 50% 50%)`,
                  color: "#fff",
                  display: "grid",
                  placeItems: "center",
                  fontSize: 10,
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {initials(r.name)}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 11.5, color: t.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {r.name}
                </div>
                <div style={{ fontSize: 9.5, color: t.muted, fontFamily: "ui-monospace, monospace" }}>
                  {r.handle} · {r.mutual} mutual
                </div>
              </div>

              {state ? (
                <span
                  style={{
                    fontSize: 9.5,
                    fontFamily: "ui-monospace, monospace",
                    color: state === "accepted" ? t.ok : t.muted,
                    border: `1px solid ${state === "accepted" ? `${t.ok}55` : t.line}`,
                    borderRadius: 4,
                    padding: "2px 6px",
                  }}
                >
                  {state === "accepted" ? "✓ accepted" : "declined"}
                </span>
              ) : (
                <div style={{ display: "flex", gap: 4 }}>
                  <button
                    onClick={() => setResolved((p) => ({ ...p, [r.id]: "accepted" }))}
                    style={{
                      border: 0,
                      background: t.ink,
                      color: t.bg,
                      borderRadius: 5,
                      padding: "4px 8px",
                      fontSize: 9.5,
                      fontWeight: 550,
                      font: "inherit",
                      cursor: "pointer",
                    }}
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => setResolved((p) => ({ ...p, [r.id]: "declined" }))}
                    style={{
                      border: `1px solid ${t.line}`,
                      background: "transparent",
                      color: t.muted,
                      borderRadius: 5,
                      padding: "4px 7px",
                      fontSize: 9.5,
                      font: "inherit",
                      cursor: "pointer",
                    }}
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
