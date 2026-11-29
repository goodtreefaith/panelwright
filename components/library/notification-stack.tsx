"use client";

// Notification Stack — single file, no dependencies besides React 18+.
// Copy this file into your app as components/notification-stack.tsx and render <NotificationStack />.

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

type Toast = { id: number; kind: "ok" | "warn" | "info"; title: string; body: string };

const INITIAL: Toast[] = [
  { id: 3, kind: "info", title: "New teammate joined", body: "Mara accepted your invite to Design." },
  { id: 2, kind: "warn", title: "Card expiring soon", body: "Your Visa ending 4242 expires this month." },
  { id: 1, kind: "ok", title: "Deploy succeeded", body: "acme-web · 42s · production" },
];

const KIND = (t: (typeof THEME)["light"]) => ({
  ok: { c: t.ok, icon: "M6 12.5l4 4L18 8.5" },
  warn: { c: t.warn, icon: "M12 6.5v7M12 17.5h.01" },
  info: { c: t.accent, icon: "M12 11v6.5M12 6.5h.01" },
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
              ? "Dana replied on “Q4 pricing plan”."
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
            fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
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
      <div style={{ position: "relative", height: 96 }}>
        {items.slice(0, 3).map((item, i) => {
          const k = kinds[item.kind];
          return (
            <div
              key={item.id}
              style={{
                position: "absolute",
                left: i * 7,
                right: i * 7,
                bottom: (2 - i) * 9,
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
                  flexShrink: 0,
                  marginTop: 1,
                }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={k.icon} />
                </svg>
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
                  padding: 2,
                  alignSelf: "flex-start",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "center", marginTop: 6 }}>
        <span style={{ fontSize: 9.5, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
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
            fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
            cursor: "pointer",
          }}
        >
          + push toast
        </button>
      </div>
    </div>
  );
}
