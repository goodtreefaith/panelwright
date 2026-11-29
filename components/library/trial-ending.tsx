"use client";

// Trial Ending — single file, no dependencies besides React 18+.
// Copy this file into your app as components/trial-ending.tsx and render <TrialEnding />.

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
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const STATS: { n: string; label: string; icon: "grid" | "people" | "bolt" }[] = [
  { n: "12", label: "dashboards", icon: "grid" },
  { n: "4", label: "teammates", icon: "people" },
  { n: "31", label: "automations", icon: "bolt" },
];

export default function TrialEnding({
  theme = "dark",
  accent = { h: 41, s: 0.85, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [day, setDay] = useState(11);
  const [extra, setExtra] = useState(0);
  const [plan, setPlan] = useState<"pro" | "team">("pro");
  const [closed, setClosed] = useState(false);
  const [upgraded, setUpgraded] = useState(false);
  const onInk = t.dark ? "#141414" : "#ffffff";
  const total = 14 + extra;
  const left = Math.max(0, total - day);
  const end = new Date(Date.UTC(2026, 10, 30) + extra * 86400000);
  const endLabel = `${MONTHS[end.getUTCMonth()]} ${end.getUTCDate()}`;

  const slide = (clientX: number, leftX: number, width: number) => {
    const x = Math.min(1, Math.max(0, (clientX - leftX) / (width || 1)));
    setDay(1 + Math.round(x * (total - 1)));
  };

  if (closed) {
    return (
      <div style={shell(t)}>
        <div style={{ fontSize: 13, fontWeight: 650 }}>Trial reminder hidden</div>
        <button type="button" onClick={() => setClosed(false)} style={{ marginTop: 8, border: 0, borderRadius: 8, background: t.accent, color: onInk, font: "inherit", fontSize: 12, fontWeight: 650, padding: "6px 10px", cursor: "pointer" }}>Show again</button>
      </div>
    );
  }

  return (
    <div style={shell(t)}>
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 48, pointerEvents: "none", background: `linear-gradient(180deg, transparent, hsl(${accent.h} ${accent.s * 100}% 48% / 0.14))` }} />
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden><path d="M4 8h16l-2 11H6L4 8z" /><path d="M8 8a4 4 0 0 1 8 0" fill="none" stroke={t.accent} strokeWidth="2" /></svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Free trial</span>
          <button type="button" aria-label="Dismiss" onClick={() => setClosed(true)} style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 2 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 12 }}>
          <span style={{ width: 42, height: 42, borderRadius: 99, border: `1.5px dashed ${t.accent}`, display: "grid", placeItems: "center", flex: "none" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill={t.accent} aria-hidden><path d="M4 9h16l-2 10H6L4 9z" /><path d="M8 9a4 4 0 0 1 8 0" fill="none" stroke={t.dark ? "#141414" : "#fff"} strokeWidth="1.6" /></svg>
          </span>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.03em" }}>
              <span style={{ color: t.accent, fontSize: 26, marginRight: 6 }}>{left}</span>
              days left in your trial
            </div>
            <div style={{ marginTop: 2, fontSize: 11, color: t.muted }}>Day {day} of {total} · ends {endLabel}</div>
          </div>
        </div>

        <div style={{ marginTop: 14, fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>KEEP EVERYTHING YOU BUILT</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginTop: 8 }}>
          {STATS.map((s) => (
            <div key={s.label} style={{ borderRadius: 12, border: `1px solid ${t.line}`, background: t.dark ? "rgba(255,255,255,0.03)" : t.sunken, padding: "10px 6px", textAlign: "center" }}>
              <StatIcon name={s.icon} color={t.accent} />
              <div style={{ marginTop: 4, fontSize: 16, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{s.n}</div>
              <div style={{ fontSize: 10, color: t.muted }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
          {([
            ["pro", "Pro", "$12/mo"],
            ["team", "Team", "$29/mo"],
          ] as const).map(([id, name, price]) => {
            const on = plan === id;
            return (
              <button key={id} type="button" aria-pressed={on} onClick={() => setPlan(id)} style={{ flex: 1, borderRadius: 10, border: `1px solid ${on ? t.accent : t.line}`, background: on ? t.accentSoft : "transparent", color: t.ink, font: "inherit", fontSize: 12, padding: "8px 8px", cursor: "pointer" }}>
                <b style={{ fontWeight: 700 }}>{name}</b> <span style={{ color: t.ink2 }}>{price}</span>
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button type="button" onClick={() => setExtra((n) => n + 7)} style={{ borderRadius: 10, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, font: "inherit", fontSize: 12.5, fontWeight: 650, padding: "10px 12px", cursor: "pointer" }}>+ 7 days</button>
          <button type="button" onClick={() => setUpgraded(true)} style={{ flex: 1, border: 0, borderRadius: 10, background: t.accent, color: onInk, font: "inherit", fontSize: 13, fontWeight: 720, padding: "10px 12px", cursor: "pointer" }}>
            {upgraded ? `${plan === "pro" ? "Pro" : "Team"} is active` : `Upgrade to ${plan === "pro" ? "Pro" : "Team"} →`}
          </button>
        </div>

        <div style={{ marginTop: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, color: t.muted }}>
            <span>Preview a day</span>
            <span style={{ fontFamily: MONO, color: t.ink2 }}>Day {day}</span>
          </div>
          <div
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              const r = e.currentTarget.getBoundingClientRect();
              slide(e.clientX, r.left, r.width);
            }}
            onPointerMove={(e) => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
              const r = e.currentTarget.getBoundingClientRect();
              slide(e.clientX, r.left, r.width);
            }}
            style={{ position: "relative", height: 20, marginTop: 4, cursor: "pointer" }}
          >
            <div style={{ position: "absolute", left: 0, right: 0, top: 8, height: 4, borderRadius: 99, background: t.sunken }}>
              <div aria-hidden style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 5px)` }} />
              <div style={{ width: `${((day - 1) / ((total - 1) || 1)) * 100}%`, height: "100%", borderRadius: 99, background: t.accent }} />
            </div>
            <div style={{ position: "absolute", top: 3, left: `calc(${((day - 1) / ((total - 1) || 1)) * 100}% - 7px)`, width: 14, height: 14, borderRadius: 99, background: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,.4)" }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function shell(t: ReturnType<typeof kit>) {
  return {
    width: 360,
    background: t.bg,
    border: `1px solid ${t.line}`,
    borderRadius: 20,
    padding: 16,
    color: t.ink,
    fontFamily: SANS,
    boxSizing: "border-box" as const,
    boxShadow: t.dark
      ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
      : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
    position: "relative" as const,
    overflow: "hidden" as const,
  };
}

function StatIcon({ name, color }: { name: "grid" | "people" | "bolt"; color: string }) {
  const props = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 1.8, strokeLinejoin: "round" as const };
  const body: Record<"grid" | "people" | "bolt", ReactNode> = {
    grid: (<><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>),
    people: (<><circle cx="9" cy="9" r="3" /><circle cx="16" cy="10" r="2.4" /><path d="M4 18c.6-2.4 2.4-3.6 5-3.6s4.4 1.2 5 3.6M14 14.6c1.4-.4 2.6-.2 3.6.6 1 .8 1.4 1.8 1.6 2.8" /></>),
    bolt: <path d="M13 3 5 14h7l-1 7 8-11h-7l1-7z" />,
  };
  return <svg {...props} aria-hidden>{body[name]}</svg>;
}
