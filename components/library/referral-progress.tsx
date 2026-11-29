"use client";

// Referral Progress — single file, no dependencies besides React 18+.
// Copy this file into your app as components/referral-progress.tsx and render <ReferralProgress />.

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

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const LINK = "oversight.app/r/RILEY-25";
const NODES = [
  { n: "1", sub: "1 month Pro", done: true },
  { n: "3", sub: "$25 credit", done: false },
  { n: "5", sub: "Swag pack", done: false },
  { n: "10", sub: "Lifetime Pro", done: false },
];

export default function ReferralProgress({
  theme = "dark",
  accent = { h: 148, s: 0.77, v: 0.87 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const on = t.dark ? "#062014" : "#fff";
  const [copied, setCopied] = useState(false);
  const [via, setVia] = useState<string | null>(null);
  const [notice, setNotice] = useState(true);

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 70% at 50% 120%, ${t.accent}22, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinejoin="round" aria-hidden>
          <path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8" />
          <path d="M2 7h20v5H2z" />
          <path d="M12 22V7" />
          <path d="M12 7c-2-3.5-6-3.2-6-.6S10 7 12 7zM12 7c2-3.5 6-3.2 6-.6S14 7 12 7z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Invite friends</span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
        <span style={{ fontFamily: MONO, fontSize: 32, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>2</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>joined · 1 more to $25 credit</span>
      </div>

      <div style={{ position: "relative", marginTop: 16 }}>
        <div style={{ position: "relative", height: 28 }}>
          <div style={{ position: "absolute", left: 14, right: 14, top: 13, height: 3, borderRadius: 2, background: t.raised }} />
          <div style={{ position: "absolute", left: 14, top: 13, height: 3, width: "22%", borderRadius: 2, background: t.accent, boxShadow: t.accentGlow }} />
          <div style={{ display: "flex", justifyContent: "space-between", position: "relative" }}>
            {NODES.map((node) => (
              <div key={node.n} style={{ width: 28, display: "flex", justifyContent: "center" }}>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    background: node.done ? t.accent : t.raised,
                    border: `1px solid ${node.done ? t.accent : t.line}`,
                    color: node.done ? on : t.muted,
                    display: "grid",
                    placeItems: "center",
                    boxShadow: node.done ? t.accentGlow : "none",
                  }}
                >
                  {node.done ? (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={on} strokeWidth="3" strokeLinecap="round" aria-hidden>
                      <path d="M5 12.5 10 17l9-10" />
                    </svg>
                  ) : (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                      <path d="M6 8h12l-1 12H7L6 8z" />
                      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
                    </svg>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
          {NODES.map((node) => (
            <div key={node.sub} style={{ width: 72, textAlign: "center" }}>
              <div style={{ fontFamily: MONO, fontSize: 11, fontWeight: 650, color: node.done ? t.ink : t.ink2 }}>{node.n}</div>
              <div style={{ fontSize: 9, color: t.muted, marginTop: 1, lineHeight: 1.25 }}>{node.sub}</div>
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 14,
          display: "flex",
          alignItems: "center",
          gap: 8,
          borderRadius: 10,
          border: `1px solid ${t.line}`,
          background: t.sunken,
          padding: "6px 6px 6px 10px",
        }}
      >
        <span style={{ flex: 1, fontFamily: MONO, fontSize: 11.5, color: t.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {LINK}
        </span>
        <button
          onClick={() => setCopied(true)}
          style={{
            border: 0,
            borderRadius: 8,
            background: t.accent,
            color: on,
            font: "inherit",
            fontSize: 11,
            fontWeight: 700,
            padding: "6px 10px",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            boxShadow: t.accentGlow,
          }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
            <rect x="8" y="8" width="12" height="12" rx="2" />
            <path d="M4 16V4h12" />
          </svg>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
        <span style={{ fontSize: 11, color: t.muted }}>Share via</span>
        <span style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          {[
            { id: "x", label: "X" },
            { id: "in", label: "LinkedIn" },
            { id: "mail", label: "Email" },
            { id: "chat", label: "Chat" },
          ].map((item) => (
            <button
              key={item.id}
              aria-label={`Share via ${item.label}`}
              aria-pressed={via === item.id}
              onClick={() => setVia(item.id)}
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                border: `1px solid ${via === item.id ? t.accent : t.line}`,
                background: via === item.id ? t.accentSoft : "transparent",
                color: via === item.id ? t.accent : t.ink2,
                cursor: "pointer",
                display: "grid",
                placeItems: "center",
                padding: 0,
              }}
            >
              <ShareIcon id={item.id} />
            </button>
          ))}
        </span>
      </div>

      {notice && (
        <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 22, height: 22, borderRadius: "50%", background: t.accent, color: on, display: "grid", placeItems: "center", fontSize: 10, fontWeight: 750 }}>D</div>
          <div style={{ fontSize: 12, color: t.ink2 }}>
            <b style={{ color: t.ink, fontWeight: 650 }}>dana</b> opened your invite
          </div>
          <button
            onClick={() => setNotice(false)}
            aria-label="Dismiss"
            style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 4, letterSpacing: 1 }}
          >
            ···
          </button>
        </div>
      )}
      {via && (
        <div style={{ position: "relative", marginTop: 8, fontSize: 10.5, color: t.accent }}>
          Link ready to share
        </div>
      )}
    </div>
  );
}

function ShareIcon({ id }: { id: string }) {
  if (id === "x") {
    return (
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
        <path d="M5 5l14 14M19 5 5 19" />
      </svg>
    );
  }
  if (id === "in") {
    return (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M6 9h3v9H6zM7.5 4.5A1.7 1.7 0 1 1 7.5 8a1.7 1.7 0 0 1 0-3.5zM12 9h2.8v1.3h.1c.4-.7 1.4-1.5 2.9-1.5 3.1 0 3.7 2 3.7 4.6V18h-3v-4.4c0-1 0-2.4-1.5-2.4s-1.7 1.1-1.7 2.3V18H12V9z" />
      </svg>
    );
  }
  if (id === "mail") {
    return (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </svg>
    );
  }
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M5 16.5A8 8 0 1 1 8 19L4 20l1-4z" />
    </svg>
  );
}
