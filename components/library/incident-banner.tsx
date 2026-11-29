"use client";

// Incident Banner — single file, no dependencies besides React 18+.
// Copy this file into your app as components/incident-banner.tsx and render <IncidentBanner />.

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

const STAGES = ["Investigating", "Identified", "Monitoring", "Resolved"] as const;
const NOTES = [
  "Elevated error rates on write requests. We're investigating.",
  "A bad deploy is failing writes in eu-west.",
  "The fix is out. Error rate is falling.",
  "Write error rate is back to normal.",
];

function Ico({ c, size = 14, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

export default function IncidentBanner({
  theme = "dark",
  accent = { h: 16, s: 0.83, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [stage, setStage] = useState(0);
  const [sub, setSub] = useState(false);
  const [log, setLog] = useState(false);
  const wash = `hsl(${accent.h} ${accent.s * 100}% 50% / 0.28)`;
  const name = STAGES[stage];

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
      {t.dark && <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 72, pointerEvents: "none", background: `linear-gradient(180deg, transparent, ${wash})` }} />}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Ico c={t.accent} size={15}><path d="M12 4 2.8 20h18.4L12 4z" /><path d="M12 10v4" /><path d="M12 17h.01" /></Ico>
          <span style={{ fontSize: 13.5, fontWeight: 680 }}>Elevated error rates</span>
          <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 5, border: `1px solid ${t.accent}`, color: t.accent, borderRadius: 999, padding: "3px 8px", fontSize: 11, fontWeight: 650 }}>
            <span style={{ width: 6, height: 6, borderRadius: 99, background: t.accent, boxShadow: t.accentGlow }} />
            {name}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
          <span style={{ fontSize: 32, fontWeight: 680, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>23:01</span>
          <span style={{ fontSize: 12, color: t.ink2 }}>{stage === 3 ? "resolved" : "ongoing"} · API · eu-west</span>
        </div>

        <div style={{ position: "relative", marginTop: 16, paddingTop: 2 }}>
          <div aria-hidden style={{ position: "absolute", left: 16, right: 16, top: 7, height: 8, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 5px)` }} />
          <div aria-hidden style={{ position: "absolute", left: 16, top: 10, height: 2, width: `calc(${(stage / 3) * 100}% - 8px)`, background: t.accent, maxWidth: "calc(100% - 32px)" }} />
          <div style={{ display: "flex", justifyContent: "space-between", position: "relative" }}>
            {STAGES.map((label, i) => {
              const on = i === stage;
              const past = i < stage;
              return (
                <button key={label} onClick={() => setStage(i)} style={{ width: 72, border: 0, background: "transparent", padding: 0, cursor: "pointer", font: "inherit", color: on ? t.accent : t.muted }}>
                  <span style={{ width: 12, height: 12, borderRadius: 99, margin: "0 auto", display: "grid", placeItems: "center", background: t.bg, border: `2px solid ${on || past ? t.accent : t.lineStrong}`, boxShadow: on ? t.accentGlow : "none" }}>
                    {(on || past) && <span style={{ width: 4, height: 4, borderRadius: 99, background: t.accent }} />}
                  </span>
                  <span style={{ display: "block", marginTop: 6, fontSize: 9, fontWeight: on ? 700 : 500, letterSpacing: "-0.01em" }}>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 14 }}>
          <button onClick={() => setSub((v) => !v)} style={{ display: "inline-flex", alignItems: "center", gap: 5, height: 28, padding: "0 10px", borderRadius: 999, border: `1px solid ${t.line}`, background: t.raised, color: sub ? t.accent : t.ink, font: "inherit", fontSize: 11.5, cursor: "pointer" }}>
            <Ico c="currentColor" size={12}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /></Ico>
            {sub ? "Subscribed" : "Subscribe"}
          </button>
          <button onClick={() => setLog((v) => !v)} aria-expanded={log} style={{ display: "inline-flex", alignItems: "center", gap: 4, height: 28, padding: "0 10px", borderRadius: 999, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, font: "inherit", fontSize: 11.5, cursor: "pointer" }}>
            {stage + 1} update
            <Ico c={t.muted} size={11}><path d={log ? "m6 14 6-6 6 6" : "m6 10 6 6 6-6"} /></Ico>
          </button>
          <button
            onClick={() => setStage((s) => Math.min(3, s + 1))}
            style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 4, border: 0, background: "transparent", color: t.ink2, font: "inherit", fontSize: 12, cursor: "pointer" }}
          >
            Next update
            <Ico c="currentColor" size={12}><path d="M5 12h14M13 6l6 6-6 6" /></Ico>
          </button>
        </div>
        {log && (
          <div style={{ marginTop: 8, padding: "8px 10px", borderRadius: 10, background: t.sunken, border: `1px solid ${t.line}`, fontSize: 11.5, color: t.ink2 }}>
            <span style={{ fontFamily: MONO, color: t.muted }}>14:02</span> · {NOTES[stage]}
          </div>
        )}

        <div style={{ marginTop: 12, paddingTop: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 680, color: t.accent }}>
            <span style={{ width: 6, height: 6, borderRadius: 99, background: t.accent }} />
            {name}
            <span style={{ fontFamily: MONO, fontWeight: 500, fontSize: 10, color: t.muted }}>14:02</span>
          </div>
          <div style={{ marginTop: 3, fontSize: 12.5, color: t.ink, lineHeight: 1.4 }}>{NOTES[stage]}</div>
        </div>
      </div>
    </div>
  );
}
