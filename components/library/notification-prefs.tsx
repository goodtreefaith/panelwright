"use client";

// Notification Prefs — single file, no dependencies besides React 18+.
// Copy this file into your app as components/notification-prefs.tsx and render <NotificationPrefs />.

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

type Channel = "email" | "push" | "inapp";
type Prefs = Record<string, Record<Channel, boolean>>;

const CHANNELS: { id: Channel; label: string }[] = [
  { id: "email", label: "Email" },
  { id: "push", label: "Push" },
  { id: "inapp", label: "In-app" },
];

const TYPES: { id: string; title: string; hint: string }[] = [
  { id: "mentions", title: "Mentions & replies", hint: "When someone @-tags you" },
  { id: "assign", title: "Task assignments", hint: "New or reassigned work" },
  { id: "digest", title: "Weekly digest", hint: "Monday summary of activity" },
];

const INITIAL: Prefs = {
  mentions: { email: true, push: true, inapp: true },
  assign: { email: false, push: true, inapp: true },
  digest: { email: true, push: false, inapp: false },
};

export default function NotificationPrefs({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [prefs, setPrefs] = useState<Prefs>(INITIAL);

  const flip = (type: string, ch: Channel) =>
    setPrefs((p) => ({ ...p, [type]: { ...p[type], [ch]: !p[type][ch] } }));

  const setColumn = (ch: Channel, on: boolean) =>
    setPrefs((p) => {
      const next: Prefs = {};
      for (const k of Object.keys(p)) next[k] = { ...p[k], [ch]: on };
      return next;
    });

  const colOn = (ch: Channel) => TYPES.every((ty) => prefs[ty.id][ch]);
  const enabled = TYPES.reduce((n, ty) => n + CHANNELS.filter((c) => prefs[ty.id][c.id]).length, 0);

  return (
    <div
      style={{
        width: 360,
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
        <div style={{ fontSize: 12.5, fontWeight: 600 }}>Notifications</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{enabled}/9 on</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr repeat(3, 52px)", alignItems: "center", marginTop: 12, paddingBottom: 7, borderBottom: `1px solid ${t.line}` }}>
        <span />
        {CHANNELS.map((c) => (
          <button
            key={c.id}
            aria-label={`${colOn(c.id) ? "Disable" : "Enable"} all ${c.label} notifications`}
            onClick={() => setColumn(c.id, !colOn(c.id))}
            style={{ border: 0, background: "transparent", cursor: "pointer", padding: 0, fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: colOn(c.id) ? t.ink : t.muted }}
          >
            {c.label}
          </button>
        ))}
      </div>

      {TYPES.map((ty, i) => (
        <div
          key={ty.id}
          style={{
            display: "grid",
            gridTemplateColumns: "1fr repeat(3, 52px)",
            alignItems: "center",
            padding: "10px 0",
            borderTop: i ? `1px solid ${t.line}` : 0,
          }}
        >
          <div style={{ minWidth: 0, paddingRight: 8 }}>
            <div style={{ fontSize: 11.5, fontWeight: 550 }}>{ty.title}</div>
            <div style={{ fontSize: 10, color: t.muted, marginTop: 1 }}>{ty.hint}</div>
          </div>
          {CHANNELS.map((c) => {
            const on = prefs[ty.id][c.id];
            return (
              <div key={c.id} style={{ display: "flex", justifyContent: "center" }}>
                <button
                  role="switch"
                  aria-checked={on}
                  aria-label={`${ty.title} via ${c.label}`}
                  onClick={() => flip(ty.id, c.id)}
                  style={{
                    width: 30,
                    height: 18,
                    borderRadius: 999,
                    border: 0,
                    padding: 0,
                    position: "relative",
                    cursor: "pointer",
                    background: on ? t.ink : t.line,
                    transition: "background .16s ease",
                  }}
                >
                  <span
                    style={{
                      position: "absolute",
                      top: 2,
                      left: on ? 14 : 2,
                      width: 14,
                      height: 14,
                      borderRadius: 999,
                      background: on ? t.bg : t.muted,
                      transition: "left .16s ease, background .16s ease",
                    }}
                  />
                </button>
              </div>
            );
          })}
        </div>
      ))}

      <div style={{ marginTop: 6, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontSize: 10, color: t.muted, lineHeight: 1.5 }}>
        Quiet hours 10 PM – 7 AM apply to push only.
      </div>
    </div>
  );
}
