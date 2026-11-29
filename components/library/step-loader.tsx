"use client";

// Step Loader — single file, no dependencies besides React 18+.
// Copy this file into your app as components/step-loader.tsx and render <StepLoader />.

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

const STEPS: { title: string; active: string; ms: number }[] = [
  { title: "Validate", active: "Checking 1,204 rows against schema", ms: 1500 },
  { title: "Process", active: "Resolving 38 duplicate customers", ms: 2200 },
  { title: "Finish", active: "Writing import report", ms: 1300 },
];

export default function StepLoader({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (step >= STEPS.length) return;
    const id = setTimeout(() => setStep((s) => s + 1), STEPS[step].ms);
    return () => clearTimeout(id);
  }, [step, run]);

  const restart = () => {
    setStep(0);
    setRun((r) => r + 1);
  };

  const done = step >= STEPS.length;

  return (
    <div
      style={{
        width: 320,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12.5, fontWeight: 600 }}>{done ? "Import complete" : "Importing customers"}</div>
        <span style={{ marginLeft: "auto", fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {Math.min(step + 1, STEPS.length)}/{STEPS.length}
        </span>
      </div>
      <div style={{ fontSize: 10.5, color: t.muted, marginTop: 2 }}>customers-q4.csv · 412 KB</div>

      <div style={{ marginTop: 16 }}>
        {STEPS.map((s, i) => {
          const state = i < step ? "done" : i === step ? "active" : "todo";
          const last = i === STEPS.length - 1;
          return (
            <div key={s.title} style={{ display: "flex", gap: 11 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 999,
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                    background: state === "done" ? t.ok : "transparent",
                    border: state === "done" ? 0 : `1.5px solid ${state === "active" ? t.accent : t.line}`,
                    color: "#fff",
                    position: "relative",
                  }}
                >
                  {state === "done" && (
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  )}
                  {state === "active" && (
                    <span
                      style={{
                        position: "absolute",
                        inset: -1.5,
                        borderRadius: 999,
                        border: `1.5px solid transparent`,
                        borderTopColor: t.accent,
                        animation: "slspin .8s linear infinite",
                      }}
                    />
                  )}
                  {state === "todo" && <span style={{ fontSize: 9.5, fontFamily: MONO, color: t.muted }}>{i + 1}</span>}
                </div>
                {!last && (
                  <div style={{ width: 2, flex: 1, minHeight: 18, background: i < step ? t.ok : t.line, transition: "background .3s", margin: "3px 0" }} />
                )}
              </div>
              <div style={{ paddingBottom: last ? 0 : 12, paddingTop: 2 }}>
                <div style={{ fontSize: 12, fontWeight: state === "active" ? 600 : 500, color: state === "todo" ? t.muted : t.ink }}>{s.title}</div>
                {state === "active" && (
                  <div style={{ fontSize: 10.5, color: t.ink2, marginTop: 2, animation: "slfade .3s ease" }}>
                    {s.active}
                    <span style={{ animation: "slblink 1.2s steps(3) infinite" }}>…</span>
                  </div>
                )}
                {state === "done" && <div style={{ fontSize: 10, color: t.muted, marginTop: 2, fontFamily: MONO }}>done</div>}
              </div>
            </div>
          );
        })}
      </div>

      {done && (
        <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 9, background: `${t.ok}12`, border: `1px solid ${t.ok}40` }}>
          <span style={{ fontSize: 11, color: t.ok, fontWeight: 550 }}>1,166 imported · 38 merged</span>
          <button onClick={restart} style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, fontFamily: MONO, fontSize: 10, cursor: "pointer" }}>
            replay
          </button>
        </div>
      )}

      <style>{`@keyframes slspin{to{transform:rotate(360deg)}}@keyframes slfade{from{opacity:0;transform:translateY(2px)}to{opacity:1;transform:none}}@keyframes slblink{0%{opacity:.2}50%{opacity:1}100%{opacity:.2}}`}</style>
    </div>
  );
}
