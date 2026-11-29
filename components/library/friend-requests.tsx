"use client";

// Friend Requests — single file, no dependencies besides React 18+.
// Copy this file into your app as components/friend-requests.tsx and render <FriendRequests />.

import { useState, type ReactNode } from "react";

type Accent = { h: number; s: number; v: number };

function kit(theme: "light" | "dark", a: Accent) {
  const A = (l: number, s = a.s * 100) => `hsl(${a.h} ${s}% ${l}%)`;
  const dark = theme === "dark";
  return {
    dark,
    A,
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
type T = ReturnType<typeof kit>;

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

function Card({ t, children }: { t: T; children: ReactNode }) {
  return (
    <div
      style={{
        width: 352,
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
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% -20%, ${t.A(66)}14, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}
      <div style={{ position: "relative" }}>{children}</div>
    </div>
  );
}

function Head({ t, title, icon }: { t: T; title: string; icon: ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {icon}
      </svg>
      <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>{title}</span>
    </div>
  );
}

function Av({ t, ini, hue, size = 34 }: { t: T; ini: string; hue: number; size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: `hsl(${hue} ${t.dark ? 58 : 52}% ${t.dark ? 64 : 52}%)`,
        color: t.dark ? "#0a0a0a" : "#fff",
        display: "grid",
        placeItems: "center",
        fontSize: size * 0.34,
        fontWeight: 650,
        flexShrink: 0,
      }}
    >
      {ini}
    </div>
  );
}

type Person = { id: number; name: string; mutual: number; off: number };

const REQUESTS: Person[] = [
  { id: 1, name: "Aria Lopez", mutual: 12, off: 0 },
  { id: 2, name: "Jonah Kim", mutual: 4, off: 8 },
  { id: 3, name: "Zara Patel", mutual: 21, off: 16 },
];
const SUGGESTED: Person[] = [
  { id: 11, name: "Tomas Reyes", mutual: 9, off: 22 },
  { id: 12, name: "Priya Nair", mutual: 6, off: 12 },
  { id: 13, name: "Kenji Mori", mutual: 15, off: 4 },
];

const ini = (n: string) =>
  n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

export default function FriendRequests({
  theme = "dark",
  accent = { h: 343, s: 0.73, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [tab, setTab] = useState<"requests" | "suggested">("requests");
  const [state, setState] = useState<Record<number, "accepted" | "declined" | "sent">>({});

  const list = (tab === "requests" ? REQUESTS : SUGGESTED).filter((p) => state[p.id] !== "declined");
  const waiting = REQUESTS.filter((p) => !state[p.id]).length;

  const mark = (id: number, v: "accepted" | "declined" | "sent") =>
    setState((s) => ({ ...s, [id]: v }));

  return (
    <Card t={t}>
      <Head
        t={t}
        title="Friends"
        icon={
          <>
            <circle cx="9" cy="8" r="3.5" />
            <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
            <path d="M18 8v6M15 11h6" />
          </>
        }
      />

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 14 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
          {waiting}
        </span>
        <span style={{ fontSize: 11, color: t.ink2 }}>requests waiting</span>
      </div>

      <div
        style={{
          display: "flex",
          gap: 1,
          padding: 2,
          borderRadius: 7,
          marginTop: 12,
          background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
          border: `1px solid ${t.line}`,
        }}
      >
        {(["requests", "suggested"] as const).map((k) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            aria-pressed={tab === k}
            style={{
              flex: 1,
              border: 0,
              borderRadius: 5,
              padding: "5px 8px",
              font: "inherit",
              fontSize: 9.5,
              cursor: "pointer",
              display: "inline-flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 6,
              background: tab === k ? t.raised : "transparent",
              color: tab === k ? t.ink : t.muted,
              boxShadow: tab === k ? `0 1px 0 ${t.lineStrong}` : "none",
            }}
          >
            {k === "requests" ? "Requests" : "Suggested"}
            {k === "requests" && waiting > 0 && (
              <span
                style={{
                  background: t.accent,
                  color: t.dark ? "#0a0a0a" : "#fff",
                  borderRadius: 4,
                  padding: "0 4px",
                  fontSize: 8.5,
                  fontWeight: 700,
                  fontFamily: MONO,
                }}
              >
                {waiting}
              </span>
            )}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 6 }}>
        {list.length === 0 && (
          <div style={{ padding: "26px 0", textAlign: "center", fontSize: 11, color: t.muted }}>
            You are all caught up.
          </div>
        )}
        {list.map((p, i) => {
          const s = state[p.id];
          return (
            <div
              key={p.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "9px 0",
                borderTop: i === 0 ? "none" : `1px solid ${t.line}`,
              }}
            >
              <Av t={t} ini={ini(p.name)} hue={accent.h + p.off} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11.5, fontWeight: 600 }}>{p.name}</div>
                <div style={{ fontSize: 9.5, color: t.muted, marginTop: 1 }}>{p.mutual} mutual friends</div>
              </div>
              {s === "accepted" || s === "sent" ? (
                <span style={{ fontSize: 9.5, fontFamily: MONO, color: s === "accepted" ? t.ok : t.muted, display: "inline-flex", alignItems: "center", gap: 4 }}>
                  {s === "accepted" && (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M5 12l5 5 9-10" />
                    </svg>
                  )}
                  {s === "accepted" ? "Friends" : "Sent"}
                </span>
              ) : (
                <>
                  {tab === "requests" && (
                    <button
                      onClick={() => mark(p.id, "declined")}
                      aria-label={`Decline ${p.name}`}
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 7,
                        border: `1px solid ${t.line}`,
                        background: t.raised,
                        color: t.ink2,
                        cursor: "pointer",
                        display: "grid",
                        placeItems: "center",
                        padding: 0,
                      }}
                    >
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
                        <path d="M6 6l12 12M18 6L6 18" />
                      </svg>
                    </button>
                  )}
                  <button
                    onClick={() => mark(p.id, tab === "requests" ? "accepted" : "sent")}
                    style={{
                      border: 0,
                      borderRadius: 8,
                      padding: "6px 12px",
                      font: "inherit",
                      fontSize: 10.5,
                      fontWeight: 600,
                      cursor: "pointer",
                      background: t.accent,
                      color: t.dark ? "#0a0a0a" : "#fff",
                      boxShadow: t.accentGlow,
                    }}
                  >
                    {tab === "requests" ? "Accept" : "Add"}
                  </button>
                </>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
