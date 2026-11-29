"use client";

// Friend Requests — single file, no dependencies besides React 18+.
// Copy this file into your app as components/friend-requests.tsx and render <FriendRequests />.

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
            fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
            background: t.accent,
            color: t.bg,
            borderRadius: 5,
            padding: "1px 6px",
          }}
        >
          {reqs.length}
        </span>
        <span style={{ marginLeft: "auto", fontSize: 11, color: t.muted }}>
          Pending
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
                padding: "3px 9px",
                fontSize: 11,
                fontFamily: "inherit",
                cursor: "pointer",
              }}
            >
              Show requests again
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
                <div style={{ fontSize: 9.5, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
                  {r.handle}, {r.mutual} mutual
                </div>
              </div>

              {state ? (
                <span
                  style={{
                    fontSize: 9.5,
                    fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
                    color: state === "accepted" ? t.ok : t.muted,
                    border: `1px solid ${state === "accepted" ? `${t.ok}55` : t.line}`,
                    borderRadius: 4,
                    padding: "2px 6px",
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  {state === "accepted" && (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  )}
                  {state === "accepted" ? "accepted" : "declined"}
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
                      padding: "4px 9px",
                      fontSize: 10.5,
                      fontWeight: 550,
                      fontFamily: "inherit",
                      cursor: "pointer",
                    }}
                  >
                    Accept
                  </button>
                  <button
                    aria-label={`Decline ${r.name}`}
                    onClick={() => setResolved((p) => ({ ...p, [r.id]: "declined" }))}
                    style={{
                      border: `1px solid ${t.line}`,
                      background: "transparent",
                      color: t.muted,
                      borderRadius: 5,
                      padding: "4px 7px",
                      fontSize: 9.5,
                      fontFamily: "inherit",
                      cursor: "pointer",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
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
