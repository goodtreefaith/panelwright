"use client";

// Notification Feed — single file, no dependencies besides React 18+.
// Copy this file into your app as components/notification-feed.tsx and render <NotificationFeed />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Filter = "all" | "mentions" | "unread";
type Note = {
  id: string;
  section: "Today" | "Earlier";
  initials: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
  mention: boolean;
  system?: boolean;
};

const SEED: Note[] = [
  { id: "ao", section: "Today", initials: "AO", title: "Amara Okafor", body: "mentioned you in Q1 roadmap", time: "2m", unread: true, mention: true },
  { id: "lm", section: "Today", initials: "LM", title: "Leo Martins", body: "approved your pull request #482", time: "18m", unread: true, mention: false },
  { id: "sl", section: "Today", initials: "SL", title: "Sofia Lind", body: "commented on Onboarding v2", time: "1h", unread: true, mention: false },
  { id: "bill", section: "Today", initials: "B", title: "Billing", body: "paid the invoice for November", time: "4h", unread: false, mention: false, system: true },
  { id: "kw", section: "Earlier", initials: "KW", title: "Kenji Watanabe", body: "asked you to review Pricing experiment", time: "Yesterday", unread: false, mention: true },
  { id: "nf", section: "Earlier", initials: "NF", title: "Noah Fischer", body: "invited you to #design-crit", time: "Mon", unread: false, mention: false },
];

export default function NotificationFeed({
  theme = "dark",
  accent = { h: 224, s: 0.66, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [items, setItems] = useState<Note[]>(SEED);
  const [filter, setFilter] = useState<Filter>("all");
  const unread = items.filter((n) => n.unread).length;
  const mentions = items.filter((n) => n.mention).length;
  const shown = items.filter((n) => (filter === "unread" ? n.unread : filter === "mentions" ? n.mention : true));
  const wash = `hsl(${accent.h} ${accent.s * 100}% ${t.dark ? 66 : 46}% / 0.08)`;
  const tint = `hsl(${accent.h} ${accent.s * 100}% ${t.dark ? 66 : 46}% / 0.12)`;

  const filters: { id: Filter; label: string; n: number }[] = [
    { id: "all", label: "All", n: items.length },
    { id: "mentions", label: "Mentions", n: mentions },
    { id: "unread", label: "Unread", n: unread },
  ];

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
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(120% 80% at 50% -20%, ${wash}, transparent 60%)` }} />
      )}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Notifications</span>
          <button
            type="button"
            onClick={() => setItems((xs) => xs.map((x) => ({ ...x, unread: false })))}
            style={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              gap: 5,
              border: `1px solid ${t.line}`,
              background: t.dark ? "rgba(255,255,255,0.04)" : t.sunken,
              color: t.ink2,
              borderRadius: 8,
              padding: "4px 8px",
              font: "inherit",
              fontSize: 10.5,
              cursor: "pointer",
            }}
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M7 12.5 10.5 16 18 8" />
              <path d="M3 12.5 6.5 16" />
            </svg>
            Mark all read
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 14 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{unread}</span>
          <span style={{ fontSize: 12, color: t.ink2 }}>unread</span>
        </div>

        <div style={{ display: "flex", gap: 2, marginTop: 12, padding: 2, borderRadius: 8, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}`, width: "fit-content" }}>
          {filters.map((f) => {
            const on = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter(f.id)}
                style={{
                  border: 0,
                  borderRadius: 6,
                  padding: "4px 8px",
                  font: "inherit",
                  fontSize: 10.5,
                  cursor: "pointer",
                  background: on ? t.raised : "transparent",
                  color: on ? t.ink : t.muted,
                  boxShadow: on ? `0 1px 0 ${t.lineStrong}` : "none",
                  display: "flex",
                  gap: 5,
                  alignItems: "center",
                }}
              >
                {f.label}
                <span style={{ fontFamily: MONO, fontSize: 9.5, color: on ? t.ink2 : t.muted }}>{f.n}</span>
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
          {shown.length === 0 && (
            <div style={{ padding: "22px 0", textAlign: "center", fontSize: 12, color: t.muted }}>You&apos;re caught up.</div>
          )}
          {(["Today", "Earlier"] as const).map((section) => {
            const rows = shown.filter((n) => n.section === section);
            if (rows.length === 0) return null;
            return (
              <div key={section}>
                <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted, textTransform: "uppercase", margin: "2px 2px 6px" }}>{section}</div>
                <div style={{ display: "grid", gap: 4 }}>
                  {rows.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => setItems((xs) => xs.map((x) => (x.id === n.id ? { ...x, unread: false } : x)))}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        width: "100%",
                        textAlign: "left",
                        border: `1px solid ${n.unread ? "transparent" : "transparent"}`,
                        borderRadius: 12,
                        padding: "8px 10px",
                        background: n.unread ? tint : t.dark ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.03)",
                        color: t.ink,
                        font: "inherit",
                        cursor: "pointer",
                      }}
                    >
                      <span style={{ position: "relative", flex: "none" }}>
                        <span
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: n.system ? 8 : 99,
                            display: "grid",
                            placeItems: "center",
                            background: t.accentSoft,
                            color: t.accent,
                            fontSize: 9,
                            fontWeight: 700,
                            letterSpacing: "0.02em",
                          }}
                        >
                          {n.initials}
                        </span>
                        {n.mention && (
                          <span
                            style={{
                              position: "absolute",
                              right: -3,
                              bottom: -3,
                              width: 13,
                              height: 13,
                              borderRadius: 99,
                              background: t.accent,
                              color: t.dark ? "#141414" : "#ffffff",
                              fontSize: 8,
                              fontWeight: 800,
                              display: "grid",
                              placeItems: "center",
                              border: `1.5px solid ${t.bg}`,
                            }}
                          >
                            @
                          </span>
                        )}
                      </span>
                      <span style={{ flex: 1, minWidth: 0, fontSize: 11.5, lineHeight: 1.35 }}>
                        <b style={{ fontWeight: 640 }}>{n.title}</b> {n.body}
                      </span>
                      <span style={{ flex: "none", fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{n.time}</span>
                      {n.unread && (
                        <span style={{ flex: "none", width: 6, height: 6, borderRadius: 99, background: t.accent, boxShadow: `0 0 8px ${t.accent}` }} />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
