"use client";

// Notification Stack — single file, no dependencies besides React 18+.
// Copy this file into your app as components/notification-stack.tsx and render <NotificationStack />.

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

type Toast = { id: number; kind: "ok" | "warn" | "info"; title: string; body: string };

const INITIAL: Toast[] = [
  { id: 3, kind: "info", title: "New teammate joined", body: "Mara accepted your invite to Design." },
  { id: 2, kind: "warn", title: "Card expiring soon", body: "Your Visa ending 4242 expires this month." },
  { id: 1, kind: "ok", title: "Deploy succeeded", body: "acme-web · 42s · production" },
];

const KIND = (t: (typeof THEME)["light"]) => ({
  ok: { c: t.ok, icon: "✓" },
  warn: { c: t.warn, icon: "!" },
  info: { c: t.accent, icon: "i" },
});

export default function NotificationStack({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const kinds = KIND(t);
  const [items, setItems] = useState<Toast[]>(INITIAL);
  const [nextId, setNextId] = useState(4);
  const [dismissed, setDismissed] = useState(false);

  const push = () => {
    const kindsArr: Toast["kind"][] = ["ok", "info", "warn"];
    const k = kindsArr[nextId % 3];
    setItems((p) => [
      {
        id: nextId,
        kind: k,
        title: k === "ok" ? "Payment received" : k === "info" ? "New comment" : "Rate limit near",
        body:
          k === "ok"
            ? "$240.00 from Acme Co. just landed."
            : k === "info"
              ? "Faith replied on “Q4 pricing plan”."
              : "You've used 92% of this month's API quota.",
      },
      ...p,
    ]);
    setNextId((n) => n + 1);
  };

  if (dismissed) {
    return (
      <div
        style={{
          width: 340,
          background: t.bg,
          border: `1px solid ${t.line}`,
          borderRadius: 14,
          padding: 26,
          textAlign: "center",
          fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
          boxSizing: "border-box",
        }}
      >
        <div style={{ fontSize: 12, color: t.muted }}>All caught up</div>
        <button
          onClick={() => {
            setItems(INITIAL);
            setDismissed(false);
          }}
          style={{
            marginTop: 10,
            border: `1px solid ${t.line}`,
            background: "transparent",
            color: t.ink2,
            borderRadius: 7,
            padding: "5px 12px",
            fontSize: 11,
            fontFamily: "ui-monospace, monospace",
            cursor: "pointer",
          }}
        >
          replay
        </button>
      </div>
    );
  }

  return (
    <div style={{ width: 340, fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif', boxSizing: "border-box" }}>
      <div style={{ position: "relative", height: 178, marginTop: 6 }}>
        {items.slice(0, 3).map((item, i) => {
          const k = kinds[item.kind];
          return (
            <div
              key={item.id}
              style={{
                position: "absolute",
                left: i * 7,
                right: i * 7,
                bottom: i * -9,
                zIndex: 10 - i,
                background: t.bg,
                border: `1px solid ${t.line}`,
                borderRadius: 11,
                padding: "11px 12px",
                boxShadow: i === 0 ? "0 10px 28px -14px rgba(0,0,0,.35)" : "none",
                display: "flex",
                gap: 9,
                transform: `scale(${1 - i * 0.035})`,
                transformOrigin: "bottom center",
                opacity: 1 - i * 0.24,
                transition: "all 0.22s ease",
              }}
            >
              <span
                style={{
                  width: 19,
                  height: 19,
                  borderRadius: 999,
                  background: `${k.c}1f`,
                  color: k.c,
                  display: "grid",
                  placeItems: "center",
                  fontSize: 11,
                  fontWeight: 700,
                  flexShrink: 0,
                  marginTop: 1,
                }}
              >
                {k.icon}
              </span>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 11.5, fontWeight: 580, color: t.ink }}>{item.title}</div>
                <div style={{ fontSize: 10.5, color: t.muted, marginTop: 1 }}>{item.body}</div>
              </div>
              <button
                onClick={() => {
                  const rest = items.filter((x) => x.id !== item.id);
                  setItems(rest);
                  if (rest.length === 0) setDismissed(true);
                }}
                aria-label="Dismiss"
                style={{
                  border: 0,
                  background: "transparent",
                  color: t.muted,
                  cursor: "pointer",
                  fontSize: 13,
                  lineHeight: 1,
                  padding: 2,
                  alignSelf: "flex-start",
                }}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "center", marginTop: 6 }}>
        <span style={{ fontSize: 9.5, color: t.muted, fontFamily: "ui-monospace, monospace" }}>
          {items.length} active
        </span>
        <button
          onClick={push}
          style={{
            marginLeft: "auto",
            border: `1px solid ${t.line}`,
            background: t.bg,
            color: t.ink2,
            borderRadius: 6,
            padding: "3px 9px",
            fontSize: 9.5,
            fontFamily: "ui-monospace, monospace",
            cursor: "pointer",
          }}
        >
          + push toast
        </button>
      </div>
    </div>
  );
}
