"use client";

// Dynamic Pill — single file, no dependencies besides React 18+.
// Copy this file into your app as components/dynamic-pill.tsx and render <DynamicPill />.

import { useEffect, useState } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

type Stage = "queued" | "building" | "deploying" | "live" | "failed";
const STAGES: Stage[] = ["queued", "building", "deploying", "live"];

const LABEL: Record<Stage, string> = { queued: "Queued", building: "Building", deploying: "Deploying", live: "Live", failed: "Failed" };
const DETAIL: Record<Stage, string> = {
  queued: "Waiting for a free runner · position 2",
  building: "Compiling 214 modules · next build",
  deploying: "Uploading to 6 edge regions",
  live: "Serving traffic at acme.co",
  failed: "Build exited with code 1 · type error in cart.tsx",
};

export default function DynamicPill({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [stage, setStage] = useState<Stage>("queued");
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => {
      setStage((s) => {
        if (s === "failed") return "queued";
        const i = STAGES.indexOf(s);
        return STAGES[(i + 1) % STAGES.length];
      });
    }, 2000);
    return () => clearInterval(id);
  }, [auto]);

  const color = (s: Stage) => (s === "live" ? t.ok : s === "failed" ? t.bad : s === "queued" ? t.muted : t.accent);
  const c = color(stage);
  const busy = stage === "building" || stage === "deploying";
  const step = stage === "failed" ? 1 : STAGES.indexOf(stage);

  return (
    <div
      style={{
        width: 330,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Deployment</div>
          <div style={{ fontSize: 13, fontWeight: 600, marginTop: 3, fontFamily: MONO }}>acme-web · a3f9c21</div>
        </div>
        <span
          style={{
            marginLeft: "auto",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            background: `${c}16`,
            border: `1px solid ${c}44`,
            color: c,
            borderRadius: 6,
            padding: "4px 11px 4px 9px",
            fontSize: 11.5,
            fontWeight: 600,
            minWidth: 86,
            justifyContent: "center",
            transition: "all 0.28s ease",
          }}
        >
          {busy ? (
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" style={{ animation: "dpspin 0.9s linear infinite" }}>
              <path d="M21 12a9 9 0 11-3-6.7M21 4v5h-5" />
            </svg>
          ) : stage === "live" ? (
            <span style={{ width: 7, height: 7, borderRadius: 999, background: c }} />
          ) : stage === "failed" ? (
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          ) : (
            <span style={{ width: 7, height: 7, borderRadius: 999, border: `1.5px solid ${c}` }} />
          )}
          <span key={stage} style={{ animation: "dpswap 0.28s ease" }}>{LABEL[stage]}</span>
        </span>
      </div>

      <div style={{ display: "flex", gap: 4, marginTop: 14 }}>
        {STAGES.map((s, i) => (
          <div key={s} style={{ flex: 1 }}>
            <div style={{ height: 3, borderRadius: 999, background: i <= step ? color(stage === "failed" ? "failed" : s) : t.line, transition: "background 0.3s" }} />
            <div style={{ fontSize: 9, fontFamily: MONO, color: i <= step ? t.ink2 : t.muted, marginTop: 5 }}>{s}</div>
          </div>
        ))}
      </div>

      <div style={{ fontSize: 11, color: t.ink2, marginTop: 12, minHeight: 16 }}>{DETAIL[stage]}</div>

      <div style={{ display: "flex", gap: 4, marginTop: 12, flexWrap: "wrap", alignItems: "center" }}>
        {[...STAGES, "failed" as Stage].map((s) => (
          <button
            key={s}
            onClick={() => {
              setAuto(false);
              setStage(s);
            }}
            aria-label={`Set ${s}`}
            style={{
              border: `1px solid ${stage === s ? t.ink : t.line}`,
              background: stage === s ? t.ink : "transparent",
              color: stage === s ? t.bg : t.muted,
              borderRadius: 5,
              padding: "2px 7px",
              fontSize: 9.5,
              fontFamily: MONO,
              cursor: "pointer",
            }}
          >
            {s}
          </button>
        ))}
        <button
          onClick={() => setAuto((a) => !a)}
          aria-label="Toggle auto cycle"
          style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, fontSize: 9.5, fontFamily: MONO, cursor: "pointer" }}
        >
          {auto ? "pause" : "auto"}
        </button>
      </div>
      <style>{`@keyframes dpspin{to{transform:rotate(360deg)}}@keyframes dpswap{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
