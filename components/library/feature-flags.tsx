"use client";

// Feature Flags — single file, no dependencies besides React 18+.
// Copy this file into your app as components/feature-flags.tsx and render <FeatureFlags />.

import { useState } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f2f5f6", ink: "#0d1417", ink2: "#39474d",
    muted: "#5f6d73", line: "#dbe2e5", accent: "#0a6c86", ok: "#1b7f4c",
    warn: "#9a6200", bad: "#b8322a",
  },
  dark: {
    bg: "#111517", panel: "#182023", ink: "#ecf1f3", ink2: "#b6c3c8",
    muted: "#869399", line: "#263136", accent: "#56c3dc", ok: "#4fcf95",
    warn: "#e3ae4c", bad: "#f07a6c",
  },
};

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

type Env = "prod" | "staging" | "dev";
type Flag = { key: string; desc: string; envs: Record<Env, boolean>; rollout: number };

const ENVS: Env[] = ["prod", "staging", "dev"];

const INITIAL: Flag[] = [
  { key: "new-checkout-flow", desc: "Single-page checkout", envs: { prod: true, staging: true, dev: true }, rollout: 25 },
  { key: "ai-search-v2", desc: "Vector + keyword hybrid", envs: { prod: false, staging: true, dev: true }, rollout: 0 },
  { key: "bulk-export", desc: "CSV export for audit logs", envs: { prod: true, staging: true, dev: true }, rollout: 100 },
  { key: "dark-mode-beta", desc: "Theme toggle in settings", envs: { prod: true, staging: false, dev: true }, rollout: 60 },
];

export default function FeatureFlags({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [flags, setFlags] = useState<Flag[]>(INITIAL);

  const toggle = (key: string, env: Env) =>
    setFlags((fs) => fs.map((f) => (f.key === key ? { ...f, envs: { ...f.envs, [env]: !f.envs[env] } } : f)));
  const setRollout = (key: string, v: number) => setFlags((fs) => fs.map((f) => (f.key === key ? { ...f, rollout: v } : f)));

  const liveCount = flags.filter((f) => f.envs.prod && f.rollout > 0).length;

  return (
    <div
      style={{
        width: 380,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", background: t.panel, borderBottom: `1px solid ${t.line}` }}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>Feature flags</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {liveCount} live in prod
        </span>
      </div>

      {flags.map((f, i) => (
        <div key={f.key} style={{ padding: "12px 16px", borderTop: i === 0 ? "none" : `1px solid ${t.line}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: MONO, fontSize: 11.5, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.key}</div>
              <div style={{ fontSize: 10.5, color: t.muted, marginTop: 2 }}>{f.desc}</div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              {ENVS.map((e) => {
                const on = f.envs[e];
                return (
                  <div key={e} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                    <button
                      role="switch"
                      aria-checked={on}
                      aria-label={`${f.key} in ${e}`}
                      onClick={() => toggle(f.key, e)}
                      style={{
                        width: 28,
                        height: 16,
                        borderRadius: 999,
                        border: "none",
                        background: on ? (e === "prod" ? t.ok : t.accent) : t.line,
                        position: "relative",
                        cursor: "pointer",
                        padding: 0,
                      }}
                    >
                      <span style={{ position: "absolute", top: 2, left: on ? 14 : 2, width: 12, height: 12, borderRadius: 999, background: "#ffffff", transition: "left .15s" }} />
                    </button>
                    <span style={{ fontFamily: MONO, fontSize: 8.5, textTransform: "uppercase", letterSpacing: "0.08em", color: t.muted }}>{e}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8, opacity: f.envs.prod ? 1 : 0.4 }}>
            <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Rollout</span>
            <input
              type="range"
              aria-label={`Rollout percentage for ${f.key}`}
              min={0}
              max={100}
              step={5}
              value={f.rollout}
              disabled={!f.envs.prod}
              onChange={(e) => setRollout(f.key, Number(e.target.value))}
              style={{ flex: 1, accentColor: t.accent, margin: 0 }}
            />
            <span style={{ width: 34, textAlign: "right", fontFamily: MONO, fontSize: 11, fontVariantNumeric: "tabular-nums" }}>{f.rollout}%</span>
          </div>
        </div>
      ))}
    </div>
  );
}
