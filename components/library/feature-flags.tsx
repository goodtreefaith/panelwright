"use client";

// Feature Flags — single file, no dependencies besides React 18+.
// Copy this file into your app as components/feature-flags.tsx and render <FeatureFlags />.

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

type Env = "dev" | "staging" | "prod";
type Flag = { id: string; name: string; detail: string; on: boolean };

const START: Record<Env, Flag[]> = {
  dev: [
    { id: "ai", name: "ai-summaries", detail: "LLM summaries on reports", on: true },
    { id: "co", name: "new-checkout", detail: "Redesigned checkout flow", on: true },
    { id: "dk", name: "dark-mode-v2", detail: "Updated dark palette", on: true },
  ],
  staging: [
    { id: "ai", name: "ai-summaries", detail: "LLM summaries on reports", on: true },
    { id: "co", name: "new-checkout", detail: "Redesigned checkout flow", on: true },
    { id: "dk", name: "dark-mode-v2", detail: "Updated dark palette", on: false },
  ],
  prod: [
    { id: "ai", name: "ai-summaries", detail: "LLM summaries on reports", on: true },
    { id: "co", name: "new-checkout", detail: "Redesigned checkout flow", on: false },
    { id: "dk", name: "dark-mode-v2", detail: "Updated dark palette", on: false },
  ],
};

const STOPS = [0, 5, 10, 25, 50, 75, 100];
const AUDIENCES = ["internal", "beta", "enterprise"] as const;

export default function FeatureFlags({
  theme = "dark",
  accent = { h: 147, s: 0.76, v: 0.87 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [env, setEnv] = useState<Env>("prod");
  const [flags, setFlags] = useState(START);
  const [open, setOpen] = useState("ai");
  const [roll, setRoll] = useState(25);
  const [aud, setAud] = useState<Record<string, boolean>>({ internal: true, beta: true, enterprise: false });
  const list = flags[env];
  const enabled = list.filter((f) => f.on).length;

  function toggle(id: string) {
    setFlags((all) => ({
      ...all,
      [env]: all[env].map((f) => (f.id === id ? { ...f, on: !f.on } : f)),
    }));
  }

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 70% at 50% 110%, ${t.accent}18, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <path d="M5 4v16M5 5h10l-2 4 2 4H5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Feature flags</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
          {(["dev", "staging", "prod"] as const).map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => setEnv(e)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: env === e ? t.raised : "transparent",
                color: env === e ? t.ink : t.muted,
                boxShadow: env === e ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {e}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{enabled}/3</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>flags on in {env}</span>
      </div>

      {list.map((f) => {
        const expanded = open === f.id;
        return (
          <div key={f.id} style={{ position: "relative", marginTop: 10, paddingTop: 8, borderTop: `1px solid ${t.line}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button type="button" onClick={() => setOpen(expanded ? "" : f.id)} style={{ flex: 1, border: 0, background: "transparent", color: t.ink, font: "inherit", textAlign: "left", cursor: "pointer", padding: 0 }}>
                <span style={{ display: "block", fontFamily: MONO, fontSize: 12.5, fontWeight: 650 }}>{f.name}</span>
                <span style={{ display: "block", marginTop: 2, fontSize: 11, color: t.muted }}>
                  {f.detail}
                  {f.id === "ai" ? ` · ${roll}%` : ""}
                </span>
              </button>
              <button type="button" aria-label="More" onClick={() => setOpen(expanded ? "" : f.id)} style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", letterSpacing: 1 }}>···</button>
              <Switch on={f.on} color={t.accent} glow={t.accentGlow} off={t.raised} set={() => toggle(f.id)} />
            </div>
            {expanded && f.id === "ai" && (
              <div style={{ marginTop: 8 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(12, 8px)", gap: 3 }}>
                    {Array.from({ length: 48 }, (_, i) => {
                      const lit = ((i * 17 + 3) % 100) < roll;
                      return <i key={i} style={{ width: 8, height: 8, borderRadius: 1.5, background: lit ? t.accent : t.raised, boxShadow: lit ? `0 0 6px ${t.accent}66` : "none" }} />;
                    })}
                  </div>
                  <div style={{ marginLeft: "auto", textAlign: "right" }}>
                    <div style={{ fontSize: 22, fontWeight: 650, color: t.accent, letterSpacing: "-0.03em" }}>{roll}%</div>
                    <div style={{ fontSize: 10, color: t.muted }}>of users</div>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={roll}
                  onChange={(e) => setRoll(Number(e.target.value))}
                  aria-label="Rollout percent"
                  style={{ width: "100%", marginTop: 8, accentColor: t.accent }}
                />
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 9, color: t.muted }}>
                  {STOPS.map((s) => (
                    <button key={s} type="button" onClick={() => setRoll(s)} style={{ border: 0, background: "transparent", color: roll === s ? t.accent : t.muted, font: "inherit", fontFamily: MONO, fontSize: 9, cursor: "pointer", padding: 0 }}>
                      {s}
                    </button>
                  ))}
                </div>
                <div style={{ marginTop: 8, fontSize: 11, color: t.muted }}>Always on for</div>
                <div style={{ marginTop: 6, display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {AUDIENCES.map((a) => {
                    const on = aud[a];
                    return (
                      <button
                        key={a}
                        type="button"
                        onClick={() => setAud((s) => ({ ...s, [a]: !s[a] }))}
                        style={{
                          border: `1px solid ${on ? t.accent : t.line}`,
                          background: on ? t.accentSoft : "transparent",
                          color: on ? t.accent : t.ink2,
                          borderRadius: 999,
                          padding: "3px 8px",
                          font: "inherit",
                          fontSize: 11,
                          cursor: "pointer",
                        }}
                      >
                        {on ? "✓ " : "+ "}
                        {a}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Switch({ on, set, color, glow, off }: { on: boolean; set: () => void; color: string; glow: string; off: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={set}
      style={{ width: 34, height: 18, borderRadius: 99, border: 0, background: on ? color : off, position: "relative", cursor: "pointer", boxShadow: on ? glow : "none" }}
    >
      <span style={{ position: "absolute", top: 2, left: on ? 16 : 2, width: 14, height: 14, borderRadius: 99, background: "#fff" }} />
    </button>
  );
}
