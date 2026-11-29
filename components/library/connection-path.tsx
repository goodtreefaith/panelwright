"use client";

// Connection Path — single file, no dependencies besides React 18+.
// Copy this file into your app as components/connection-path.tsx and render <ConnectionPath />.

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

type Hop = { mark: string; name: string; role?: string };
type Person = {
  id: string;
  initials: string;
  short: string;
  name: string;
  role: string;
  degree: string;
  hops: Hop[];
  mutual: number;
  group: string;
  tags: string[];
  ask: string;
};

const PEOPLE: Person[] = [
  {
    id: "grace",
    initials: "GL",
    short: "Grace",
    name: "Grace Lin",
    role: "VP Design · Figma",
    degree: "2nd",
    hops: [
      { mark: "You", name: "You" },
      { mark: "T", name: "Theo", role: "Ex-colleague" },
      { mark: "G", name: "Grace" },
    ],
    mutual: 14,
    group: "Design Systems Club",
    tags: ["Typography", "Ceramics"],
    ask: "Ask Theo for an intro",
  },
  {
    id: "omar",
    initials: "OS",
    short: "Omar",
    name: "Omar Shah",
    role: "Staff Engineer · Linear",
    degree: "1st",
    hops: [
      { mark: "You", name: "You" },
      { mark: "O", name: "Omar" },
    ],
    mutual: 6,
    group: "Platform Guild",
    tags: ["Infra", "Sailing"],
    ask: "Message Omar",
  },
  {
    id: "ruth",
    initials: "RA",
    short: "Ruth",
    name: "Ruth Abebe",
    role: "Founder · Northwind",
    degree: "3rd",
    hops: [
      { mark: "You", name: "You" },
      { mark: "T", name: "Theo", role: "Ex-colleague" },
      { mark: "G", name: "Grace", role: "Teammate" },
      { mark: "R", name: "Ruth" },
    ],
    mutual: 3,
    group: "Design Systems Club",
    tags: ["Brand", "Ceramics"],
    ask: "Ask Grace for an intro",
  },
];

export default function ConnectionPath({
  theme = "dark",
  accent = { h: 259, s: 0.62, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [id, setId] = useState("grace");
  const [asked, setAsked] = useState<Record<string, boolean>>({});
  const person = PEOPLE.find((p) => p.id === id) ?? PEOPLE[0];
  const n = person.hops.length;
  const h = 96;
  const pts = person.hops.map((_, i) => {
    const x = n === 1 ? 50 : 12 + (i * 76) / (n - 1 || 1);
    const y = i === 0 || i === n - 1 ? 64 : 32;
    return { x, y };
  });
  let d = "";
  pts.forEach((pt, i) => {
    if (i === 0) d = `M ${pt.x} ${pt.y}`;
    else {
      const prev = pts[i - 1];
      if (!prev) return;
      const cx = (prev.x + pt.x) / 2;
      d += ` C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    }
  });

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
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(120% 70% at 50% -20%, ${A(66, accent.s * 100, 0.12)}, transparent 60%)` }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="6" cy="7" r="2.2" />
          <circle cx="17" cy="6" r="2.2" />
          <circle cx="12" cy="17" r="2.2" />
          <path d="M8 8.2 10.4 15M15.2 7.6 13.4 15" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>How you’re connected</span>
      </div>

      <div style={{ position: "relative", display: "flex", gap: 6, marginTop: 12 }}>
        {PEOPLE.map((p) => {
          const on = p.id === person.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setId(p.id)}
              aria-pressed={on}
              style={{
                height: 26,
                padding: "0 8px 0 3px",
                borderRadius: 999,
                border: on ? "none" : `1px solid ${t.line}`,
                background: on ? t.accent : t.raised,
                color: on ? onAccent : t.ink,
                font: "inherit",
                fontSize: 11,
                fontWeight: 600,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <span style={{ width: 20, height: 20, borderRadius: "50%", background: on ? onAccent : A(t.dark ? 48 : 70), color: on ? t.accent : onAccent, display: "grid", placeItems: "center", fontSize: 7.5, fontWeight: 750 }}>{p.initials}</span>
              {p.short}
            </button>
          );
        })}
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "flex-start", marginTop: 14 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 650, letterSpacing: "-0.02em" }}>{person.name}</div>
          <div style={{ fontSize: 11, color: t.muted, marginTop: 2 }}>{person.role}</div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: 26, fontWeight: 650, letterSpacing: "-0.04em", color: t.accent, lineHeight: 1 }}>{person.degree}</div>
          <div style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.14em", color: t.muted, marginTop: 2 }}>DEGREE</div>
        </div>
      </div>

      <div style={{ position: "relative", height: h, marginTop: 4 }}>
        <svg width="100%" height={h} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <path d={d} fill="none" stroke={t.accent} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
        </svg>
        {person.hops.map((hop, i) => {
          const mid = i > 0 && i < n - 1;
          const pt = pts[i];
          if (!pt) return null;
          return (
            <div key={`${hop.mark}-${i}`} style={{ position: "absolute", left: `${pt.x}%`, top: `${pt.y}%`, transform: "translate(-50%, -50%)", textAlign: "center", width: 32 }}>
              {mid && (
                <div style={{ position: "absolute", left: "50%", bottom: "calc(100% + 4px)", transform: "translateX(-50%)", width: 84 }}>
                  <div style={{ fontSize: 10, fontWeight: 620 }}>{hop.name}</div>
                  {hop.role && <div style={{ fontSize: 8.5, color: t.muted }}>{hop.role}</div>}
                </div>
              )}
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: t.accent, color: onAccent, display: "grid", placeItems: "center", fontSize: hop.mark === "You" ? 8 : 12, fontWeight: 750, boxShadow: i === n - 1 ? `0 0 12px ${A(62, accent.s * 100, 0.45)}` : "none" }}>
                {hop.mark}
              </div>
              {!mid && (
                <div style={{ position: "absolute", top: "calc(100% + 3px)", left: "50%", transform: "translateX(-50%)", width: 64, fontSize: 10, color: t.ink2 }}>
                  {hop.name}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ position: "relative", display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, height: 22, padding: "0 8px", borderRadius: 7, background: t.accentSoft, color: t.accent, fontSize: 10.5, fontWeight: 640 }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="9" cy="9" r="3" /><circle cx="16" cy="10" r="2.4" /><path d="M4 18c.8-2.2 2.6-3.4 5-3.4s4.2 1.2 5 3.4M14 18c.4-1.4 1.4-2.3 3-2.6" /></svg>
          {person.mutual} mutual
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, height: 22, padding: "0 8px", borderRadius: 7, border: `1px solid ${t.line}`, color: t.ink2, fontSize: 10.5 }}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill={t.accent} aria-hidden><path d="M12 3 21 12 12 21 3 12 12 3Z" /></svg>
          {person.group}
        </span>
        {person.tags.map((tag) => (
          <span key={tag} style={{ height: 22, padding: "0 8px", borderRadius: 7, border: `1px solid ${t.line}`, color: t.muted, fontSize: 10.5, display: "inline-flex", alignItems: "center" }}>{tag}</span>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setAsked((m) => ({ ...m, [person.id]: true }))}
        style={{
          position: "relative",
          marginTop: 12,
          width: "100%",
          height: 34,
          borderRadius: 10,
          border: 0,
          background: asked[person.id] ? t.raised : t.accent,
          color: asked[person.id] ? t.ink : onAccent,
          font: "inherit",
          fontSize: 12.5,
          fontWeight: 680,
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          boxShadow: asked[person.id] ? "none" : `0 0 16px ${A(62, accent.s * 100, 0.4)}`,
        }}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="m5 12 14-7-4 16-3.2-6.2L5 12Z" /></svg>
        {asked[person.id] ? "Request sent" : person.ask}
      </button>
    </div>
  );
}
