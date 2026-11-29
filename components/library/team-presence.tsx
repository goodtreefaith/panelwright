"use client";

// Team Presence — single file, no dependencies besides React 18+.
// Copy this file into your app as components/team-presence.tsx and render <TeamPresence />.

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

function shade(a: Accent, l: number, s = a.s * 100) {
  return `hsl(${a.h} ${s}% ${l}%)`;
}

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Dot = "ok" | "warn" | "bad" | "off";
type Member = { ini: string; name: string; detail: string; dot: Dot };

const MEMBERS: Member[] = [
  { ini: "MC", name: "Maya Chen", detail: "Viewing Pricing page", dot: "ok" },
  { ini: "LP", name: "Leo Park", detail: "Viewing Roadmap Q1", dot: "ok" },
  { ini: "IO", name: "Ivy Okafor", detail: "Viewing iOS build 412", dot: "ok" },
  { ini: "NH", name: "Noor Haddad", detail: "Busy · Incident #219", dot: "bad" },
  { ini: "SR", name: "Sam Rivera", detail: "Away · Frontend", dot: "warn" },
  { ini: "HS", name: "Hana Sato", detail: "Viewing Settings", dot: "ok" },
  { ini: "BO", name: "Ben Ortiz", detail: "Offline", dot: "off" },
];

export default function TeamPresence({
  theme = "dark",
  accent = { h: 149, s: 0.78, v: 0.88 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const on = t.dark ? "#042014" : "#fff";
  const [open, setOpen] = useState(true);
  const [all, setAll] = useState(false);
  const [waved, setWaved] = useState<string[]>([]);

  const here = MEMBERS.filter((m) => m.dot !== "off").length;
  const list = all ? MEMBERS : MEMBERS.slice(0, 5);
  const dotColor = (d: Dot) => (d === "ok" ? t.ok : d === "warn" ? t.warn : d === "bad" ? t.bad : t.muted);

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(90% 50% at 50% 110%, ${t.accent}20, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="8" cy="9" r="3" />
          <circle cx="16" cy="9" r="2.4" />
          <path d="M3 19c.6-3 2.6-4.5 5-4.5s4.4 1.5 5 4.5M14 14.6c1.6-.4 3.2.2 4.2 1.6.8 1.2 1.1 2.4 1.3 2.8" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Team</span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 10 }}>
        <span style={{ fontFamily: MONO, fontSize: 32, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>{here}</span>
        <span style={{ fontSize: 12.5, color: t.ink2 }}>here now · {MEMBERS.length} members</span>
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 12,
          display: "flex",
          alignItems: "center",
          gap: 8,
          borderRadius: 12,
          border: `1px solid ${t.line}`,
          background: t.dark ? "rgba(255,255,255,0.03)" : t.sunken,
          padding: "6px 8px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          {MEMBERS.slice(0, 4).map((m, i) => (
            <span
              key={m.ini}
              style={{
                width: 26,
                height: 26,
                marginLeft: i ? -6 : 0,
                borderRadius: "50%",
                background: shade(accent, 64 - i * 4),
                color: on,
                fontSize: 8,
                fontWeight: 750,
                display: "grid",
                placeItems: "center",
                boxShadow: `0 0 0 2px ${t.bg}`,
                position: "relative",
              }}
            >
              {m.ini}
              <i style={{ position: "absolute", right: -1, bottom: -1, width: 7, height: 7, borderRadius: "50%", background: dotColor(m.dot), boxShadow: `0 0 0 1.5px ${t.bg}` }} />
            </span>
          ))}
          <span style={{ width: 26, height: 26, marginLeft: -6, borderRadius: "50%", background: t.raised, color: t.ink2, fontSize: 9, fontWeight: 700, display: "grid", placeItems: "center", boxShadow: `0 0 0 2px ${t.bg}`, fontFamily: MONO }}>
            +3
          </span>
        </div>
        <button
          onClick={() => setOpen((v) => !v)}
          style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.ink2, font: "inherit", fontSize: 12, cursor: "pointer" }}
        >
          {open ? "Hide" : "Show"} {open ? "⌃" : "⌄"}
        </button>
      </div>

      {open && (
        <div style={{ position: "relative", marginTop: 6 }}>
          {list.map((m) => {
            const did = waved.includes(m.name);
            return (
              <div key={m.name} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0" }}>
                <span style={{ position: "relative", flexShrink: 0 }}>
                  <span style={{ width: 32, height: 32, borderRadius: "50%", background: shade(accent, 62), color: on, display: "grid", placeItems: "center", fontSize: 10, fontWeight: 750 }}>{m.ini}</span>
                  <i style={{ position: "absolute", right: -1, bottom: -1, width: 8, height: 8, borderRadius: "50%", background: dotColor(m.dot), boxShadow: `0 0 0 2px ${t.bg}` }} />
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "block", fontSize: 12.5, fontWeight: 640 }}>{m.name}</span>
                  <span style={{ display: "block", fontSize: 10.5, color: t.muted, marginTop: 1 }}>{m.detail}</span>
                </span>
                <button
                  onClick={() => setWaved((cur) => (cur.includes(m.name) ? cur : [...cur, m.name]))}
                  aria-pressed={did}
                  style={{
                    borderRadius: 8,
                    border: `1px solid ${did ? t.accent : t.line}`,
                    background: did ? t.accentSoft : "transparent",
                    color: did ? t.accent : t.ink2,
                    font: "inherit",
                    fontSize: 11,
                    padding: "5px 8px",
                    cursor: did ? "default" : "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <path d="M8 11V6M12 11V4M16 11V7" strokeLinecap="round" />
                    <path d="M7 12c0 5 2 8 5 8s5-3 5-8" />
                  </svg>
                  {did ? "Waved" : "Wave"}
                </button>
              </div>
            );
          })}
          <button
            onClick={() => setAll((v) => !v)}
            style={{ width: "100%", border: 0, background: "transparent", color: t.ink2, font: "inherit", fontSize: 12, padding: "8px 0 2px", cursor: "pointer" }}
          >
            {all ? "Show less" : `Show all ${MEMBERS.length}`} {all ? "⌃" : "⌄"}
          </button>
        </div>
      )}
    </div>
  );
}
