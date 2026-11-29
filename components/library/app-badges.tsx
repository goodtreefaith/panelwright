"use client";

// App Badges — single file, no dependencies besides React 18+.
// Copy this file into your app as components/app-badges.tsx and render <AppBadges />.

import { useState, type ReactNode } from "react";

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

type Counts = { mail: number; chat: number; calendar: number; deploys: number };
const SEED: Counts = { mail: 12, chat: 3, calendar: 0, deploys: 97 };

function Ico({ c, size = 16, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

function Switch({ on, label, color, off }: { on: boolean; label: string; color: string; off: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      style={{
        width: 38,
        height: 22,
        borderRadius: 99,
        border: 0,
        padding: 2,
        cursor: "pointer",
        background: on ? "#f5f5f4" : off,
        boxShadow: on ? "none" : `inset 0 0 0 1px ${color}`,
        display: "flex",
        justifyContent: on ? "flex-end" : "flex-start",
      }}
    >
      <span style={{ width: 18, height: 18, borderRadius: 99, background: on ? "#141414" : "#f5f5f4", boxShadow: "0 1px 2px rgba(0,0,0,0.35)" }} />
    </button>
  );
}

export default function AppBadges({
  theme = "dark",
  accent = { h: 17, s: 0.84, v: 0.97 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [counts, setCounts] = useState<Counts>(SEED);
  const [dots, setDots] = useState(false);
  const [dnd, setDnd] = useState(false);
  const total = counts.mail + counts.chat + counts.calendar + counts.deploys;
  const wash = `hsl(${accent.h} ${accent.s * 100}% 55% / 0.22)`;

  const apps: { id: keyof Counts; label: string; icon: ReactNode }[] = [
    { id: "mail", label: "Mail", icon: <path d="M4 6h16v12H4zM4 7l8 6 8-6" /> },
    { id: "chat", label: "Chat", icon: <path d="M6 17.5 4 20v-4.2A7 7 0 1 1 7.2 18" /> },
    { id: "calendar", label: "Calendar", icon: <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></> },
    { id: "deploys", label: "Deploys", icon: <><path d="M5 15c-1.3 1-2 4-2 4s3-.4 4.2-1.6" /><path d="M9 15 6.8 12.5 10 6.8C12 4 16.5 3 20 3c0 3.6-.7 8-3.4 10L11 16.2z" /></> },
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
          ? "inset 0 1px 0 rgba(255,255,255,0.05), 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "inset 0 1px 0 rgba(255,255,255,0.9), 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(90% 42% at 50% 115%, ${wash}, transparent 70%)` }} />}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Ico c={t.accent} size={15}>
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </Ico>
          <span style={{ fontSize: 13, fontWeight: 650 }}>Notifications</span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 16 }}>
          <span style={{ fontSize: 40, fontWeight: 640, letterSpacing: "-0.04em", lineHeight: 1, fontVariantNumeric: "tabular-nums", color: dnd ? t.muted : t.ink }}>{total}</span>
          <span style={{ fontSize: 14, color: t.ink2 }}>{dnd ? "paused" : "unread"}</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginTop: 16 }}>
          {apps.map((app) => {
            const n = counts[app.id];
            const show = n > 0 && !dnd;
            return (
              <div key={app.id} style={{ textAlign: "center" }}>
                <div style={{ position: "relative", height: 52, borderRadius: 14, background: t.raised, border: `1px solid ${t.line}`, display: "grid", placeItems: "center" }}>
                  <Ico c={t.ink2} size={18}>{app.icon}</Ico>
                  {show && !dots && (
                    <span style={{ position: "absolute", top: -6, right: -4, minWidth: 16, height: 16, padding: "0 4px", borderRadius: 99, background: t.accent, color: "#fff", fontSize: 9, fontWeight: 700, display: "grid", placeItems: "center", boxShadow: t.accentGlow, fontVariantNumeric: "tabular-nums" }}>
                      {n}
                    </span>
                  )}
                  {show && dots && (
                    <span style={{ position: "absolute", top: 6, right: 6, width: 7, height: 7, borderRadius: 99, background: t.accent, boxShadow: t.accentGlow }} />
                  )}
                </div>
                <div style={{ marginTop: 6, fontSize: 11, color: t.ink2 }}>{app.label}</div>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
          {[
            { label: "Dot-only badges", on: dots, toggle: () => setDots((v) => !v) },
            { label: "Do not disturb", on: dnd, toggle: () => setDnd((v) => !v) },
          ].map((row) => (
            <div key={row.label} style={{ display: "flex", alignItems: "center", padding: "10px 12px", borderRadius: 12, background: t.raised, border: `1px solid ${t.line}` }}>
              <span style={{ fontSize: 13 }}>{row.label}</span>
              <span style={{ marginLeft: "auto" }} onClick={row.toggle}>
                <Switch on={row.on} label={row.label} color={t.lineStrong} off={t.sunken} />
              </span>
            </div>
          ))}
        </div>

        <button
          onClick={() => setCounts({ mail: 0, chat: 0, calendar: 0, deploys: 0 })}
          disabled={total === 0}
          style={{
            marginTop: 14,
            width: "100%",
            border: 0,
            background: "transparent",
            color: total === 0 ? t.muted : t.accent,
            font: "inherit",
            fontSize: 12.5,
            fontWeight: 650,
            cursor: total === 0 ? "default" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
          }}
        >
          <Ico c="currentColor" size={13}><path d="M20 6 9 17l-5-5" /></Ico>
          {total === 0 ? "All caught up" : "Mark all as read"}
        </button>
        {total === 0 && (
          <button
            onClick={() => setCounts(SEED)}
            style={{ display: "block", margin: "4px auto 0", border: 0, background: "transparent", color: t.muted, font: "inherit", fontFamily: MONO, fontSize: 10, cursor: "pointer" }}
          >
            Restore sample
          </button>
        )}
      </div>
    </div>
  );
}
