"use client";

// Annotated Timeline — single file, no dependencies besides React 18+.
// Copy this file into your app as components/annotated-timeline.tsx and render <AnnotatedTimeline />.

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

const SIGNUPS = [
  197, 209, 216, 216, 209, 200, 193, 191, 197, 205, 214, 218, 213, 203, 190, 180, 176, 180,
  277, 294, 307, 313, 312, 311, 312, 319, 335, 356, 375, 391, 447, 448, 446, 447, 454, 468,
  486, 502, 513, 517, 514, 508, 506, 275, 305, 334, 566, 584, 595, 600, 603, 611, 626, 648,
  674, 700, 720, 733, 740, 744,
];

type Kind = "launch" | "campaign" | "incident" | "note";

const MARKS: { id: Kind; label: string; day: number; title: string; when: string; delta: number }[] = [
  { id: "launch", label: "Launch", day: 18, title: "New onboarding shipped", when: "Launch · Oct 17", delta: 29.7 },
  { id: "campaign", label: "Campaign", day: 30, title: "Fall search campaign", when: "Campaign · Oct 29", delta: 12.4 },
  { id: "incident", label: "Incident", day: 44, title: "Checkout outage", when: "Incident · Nov 12", delta: -18.6 },
  { id: "note", label: "Note", day: 50, title: "Pricing page rewrite", when: "Note · Nov 18", delta: 4.1 },
];

const AXIS = [
  { i: 0, label: "Sep 29" },
  { i: 15, label: "Oct 14" },
  { i: 30, label: "Oct 29" },
  { i: 44, label: "Nov 12" },
  { i: 59, label: "Nov 27" },
];

function glyph(kind: Kind) {
  if (kind === "launch") return "M5 19c2-6 4-8 7-13 3 5 5 7 7 13M12 6v4";
  if (kind === "campaign") return "M5 10v4l12 4V6L5 10zm12 1.5v3M6 14.5c.4 2.4 1.2 3.5 3 4.5";
  if (kind === "incident") return "M12 5 20 19H4L12 5zm0 5v4m0 2.5h.01";
  return "M6 18.5 16 6.5l2 2L8 20.5H6v-2z";
}

export default function AnnotatedTimeline({
  theme = "dark",
  accent = { h: 222, s: 0.67, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [on, setOn] = useState<Record<Kind, boolean>>({
    launch: true,
    campaign: true,
    incident: true,
    note: false,
  });
  const [sel, setSel] = useState<Kind>("launch");
  const [pinned, setPinned] = useState(true);

  const W = 328;
  const H = 112;
  const min = Math.min(...SIGNUPS);
  const max = Math.max(...SIGNUPS);
  const span = max - min || 1;
  const xy = (i: number) => {
    const x = (i / (SIGNUPS.length - 1 || 1)) * W;
    const y = 10 + (1 - (SIGNUPS[i] - min) / span) * (H - 22);
    return { x, y };
  };
  const line = SIGNUPS.map((_, i) => {
    const p = xy(i);
    return `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }).join(" ");
  const area = `${line} L${W} ${H} L0 ${H} Z`;
  const active = MARKS.find((m) => m.id === sel) ?? MARKS[0];
  const tone = (kind: Kind) => (kind === "incident" ? t.bad : kind === "note" ? t.ink2 : t.accent);

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 15,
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
            background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 55%), radial-gradient(80% 40% at 50% 120%, ${t.accent}18, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 19c2-7 4-9 7-14 3 5 5 7 7 14" />
            <path d="M9 15h6" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Daily signups</span>
          <div style={{ marginLeft: "auto", display: "flex", gap: 4, flexWrap: "wrap", justifyContent: "flex-end" }}>
            {MARKS.map((m) => {
              const live = on[m.id];
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={live}
                  onClick={() => {
                    const next = { ...on, [m.id]: !on[m.id] };
                    setOn(next);
                    if (!next[sel]) {
                      const fallback = MARKS.find((item) => next[item.id]);
                      if (fallback) setSel(fallback.id);
                    } else if (!on[m.id]) {
                      setSel(m.id);
                    }
                  }}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 3,
                    borderRadius: 8,
                    border: `1px solid ${live ? t.lineStrong : t.line}`,
                    background: live ? t.raised : "transparent",
                    color: live ? t.ink : t.muted,
                    padding: "3px 6px",
                    font: "inherit",
                    fontSize: 9.5,
                    cursor: "pointer",
                  }}
                >
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke={tone(m.id)} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d={glyph(m.id)} />
                  </svg>
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 10 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
            {SIGNUPS[SIGNUPS.length - 1]}
          </span>
          <span style={{ fontSize: 12, color: t.ink2 }}>today</span>
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} role="img" aria-label="Daily signups with event markers" style={{ display: "block", marginTop: 4 }}>
          <defs>
            <linearGradient id="signup-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={t.accent} stopOpacity="0.38" />
              <stop offset="100%" stopColor={t.accent} stopOpacity="0" />
            </linearGradient>
          </defs>
          {on.launch && (
            <rect x={xy(15).x} y={8} width={xy(24).x - xy(15).x} height={H - 16} fill={t.accent} opacity={0.08} rx={4} />
          )}
          <path d={area} fill="url(#signup-fill)" />
          <path d={line} fill="none" stroke={t.accent} strokeWidth="1.7" strokeLinejoin="round" />
          {MARKS.filter((m) => on[m.id]).map((m) => {
            const p = xy(m.day);
            const color = tone(m.id);
            const iconY = Math.max(16, p.y - 26);
            const chosen = sel === m.id;
            return (
              <g key={m.id} style={{ cursor: "pointer" }} onClick={() => setSel(m.id)}>
                <line x1={p.x} y1={iconY + 8} x2={p.x} y2={p.y} stroke={color} strokeDasharray="1.5 2.5" strokeWidth="1" />
                <circle cx={p.x} cy={p.y} r={chosen ? 3.2 : 2.4} fill={color} />
                <circle cx={p.x} cy={iconY} r="9" fill={t.bg} stroke={color} strokeWidth={chosen ? 1.6 : 1} />
                <path d={glyph(m.id)} transform={`translate(${p.x - 5} ${iconY - 5}) scale(0.42)`} fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            );
          })}
        </svg>

        <div style={{ position: "relative", height: 14, marginTop: 2 }}>
          {AXIS.map((a) => (
            <span
              key={a.label}
              style={{
                position: "absolute",
                left: `${(a.i / 59) * 100}%`,
                transform: a.i === 0 ? "none" : a.i === 59 ? "translateX(-100%)" : "translateX(-50%)",
                fontFamily: MONO,
                fontSize: 8,
                letterSpacing: "0.06em",
                color: t.muted,
                textTransform: "uppercase",
              }}
            >
              {a.label}
            </span>
          ))}
        </div>

        <div
          style={{
            marginTop: 8,
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 10px",
            borderRadius: 12,
            background: t.dark ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.03)",
            border: `1px solid ${t.line}`,
          }}
        >
          <span
            style={{
              width: 26,
              height: 26,
              borderRadius: 999,
              display: "grid",
              placeItems: "center",
              background: t.sunken,
              border: `1px solid ${tone(active.id)}55`,
              flexShrink: 0,
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={tone(active.id)} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={glyph(active.id)} />
            </svg>
          </span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: "-0.01em" }}>{active.title}</div>
            <div style={{ fontSize: 10, color: t.muted, marginTop: 1 }}>{active.when}</div>
          </div>
          <div style={{ marginLeft: "auto", textAlign: "right" }}>
            <div style={{ fontFamily: MONO, fontSize: 12, fontWeight: 650, color: active.delta >= 0 ? t.ok : t.bad, fontVariantNumeric: "tabular-nums" }}>
              {active.delta >= 0 ? "+" : "−"}
              {Math.abs(active.delta).toFixed(1)}%
            </div>
            <div style={{ fontSize: 9, color: t.muted, marginTop: 1 }}>7 days after vs before</div>
          </div>
          <button
            type="button"
            aria-pressed={pinned}
            aria-label={pinned ? "Unpin note" : "Pin note"}
            onClick={() => setPinned((v) => !v)}
            style={{
              border: 0,
              background: "transparent",
              color: pinned ? t.accent : t.muted,
              cursor: "pointer",
              padding: 2,
              flexShrink: 0,
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill={pinned ? t.accent : "none"} stroke={pinned ? t.accent : t.muted} strokeWidth="2" aria-hidden>
              <path d="M9 4h6l-1 6h4l-6 8-6-8h4L9 4z" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
