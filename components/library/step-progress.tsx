"use client";

// Step Progress — single file, no dependencies besides React 18+.
// Copy this file into your app as components/step-progress.tsx and render <StepProgress />.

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

type Task = { id: string; label: string; done: boolean };
type Step = { id: string; name: string; tasks: Task[] };

const INITIAL: Step[] = [
  {
    id: "account",
    name: "Account",
    tasks: [
      { id: "email", label: "Verify your email", done: true },
      { id: "password", label: "Set a password", done: true },
    ],
  },
  {
    id: "workspace",
    name: "Workspace",
    tasks: [
      { id: "name", label: "Name the workspace", done: true },
      { id: "region", label: "Pick a region", done: false },
      { id: "logo", label: "Upload a logo", done: false },
    ],
  },
  {
    id: "data",
    name: "Data",
    tasks: [
      { id: "import", label: "Import a sample", done: false },
      { id: "source", label: "Connect a source", done: false },
    ],
  },
  {
    id: "invite",
    name: "Invite",
    tasks: [{ id: "teammate", label: "Invite a teammate", done: false }],
  },
];

export default function StepProgress({
  theme = "dark",
  accent = { h: 344, s: 0.72, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [steps, setSteps] = useState<Step[]>(INITIAL);
  const [index, setIndex] = useState(1);
  const current = steps[index];
  const tasks = steps.flatMap((s) => s.tasks);
  const done = tasks.filter((task) => task.done).length;
  const pct = Math.round((done / (tasks.length || 1)) * 100);
  const left = current.tasks.filter((task) => !task.done).length;
  const inkOn = t.dark ? "#141414" : "#ffffff";

  const toggle = (taskId: string) => {
    setSteps((prev) => prev.map((s, i) => i !== index ? s : {
      ...s,
      tasks: s.tasks.map((task) => task.id === taskId ? { ...task, done: !task.done } : task),
    }));
  };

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

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <rect x="3" y="3" width="7" height="7" rx="1.4" />
          <rect x="14" y="3" width="7" height="7" rx="1.4" />
          <rect x="3" y="14" width="7" height="7" rx="1.4" />
          <rect x="14" y="14" width="7" height="7" rx="1.4" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Setup</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
          {done} OF {tasks.length} TASKS
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{pct}%</span>
        <span style={{ fontSize: 13, color: t.ink2 }}>complete</span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "flex-start", marginTop: 16 }}>
        {steps.map((step, i) => {
          const complete = step.tasks.every((task) => task.done);
          const here = i === index;
          return (
            <div key={step.id} style={{ display: "flex", alignItems: "flex-start", flex: i === steps.length - 1 ? "0 0 auto" : 1 }}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                style={{ width: 58, border: 0, background: "transparent", color: "inherit", font: "inherit", cursor: "pointer", padding: 0 }}
              >
                <span
                  style={{
                    width: 26,
                    height: 26,
                    margin: "0 auto",
                    borderRadius: 99,
                    display: "grid",
                    placeItems: "center",
                    background: complete || here ? t.accent : "transparent",
                    border: complete || here ? "none" : `1.5px solid ${t.muted}`,
                    color: complete || here ? inkOn : t.muted,
                    boxShadow: here ? t.accentGlow : "none",
                    fontFamily: MONO,
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  {complete ? (
                    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                      <path d="M2.2 6.2 4.8 8.7 9.8 3.4" fill="none" stroke={inkOn} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : i + 1}
                </span>
                <span style={{ display: "block", marginTop: 6, fontSize: 10, fontWeight: here ? 650 : 500, color: here ? t.ink : t.muted }}>{step.name}</span>
              </button>
              {i < steps.length - 1 && (
                <span
                  style={{
                    flex: 1,
                    marginTop: 12,
                    borderTop: complete ? `2px solid ${t.accent}` : `2px dotted ${t.muted}`,
                    opacity: complete ? 1 : 0.75,
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 16, padding: 12, borderRadius: 12, background: t.sunken, border: `1px solid ${t.line}` }}>
        <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
          STEP {index + 1} OF {steps.length} · {current.name.toUpperCase()}
        </div>
        <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 2 }}>
          {current.tasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => toggle(task.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                border: 0,
                background: "transparent",
                color: task.done ? t.ink : t.ink2,
                font: "inherit",
                fontSize: 13,
                textAlign: "left",
                padding: "7px 2px",
                cursor: "pointer",
              }}
            >
              <span
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: 4,
                  flex: "0 0 auto",
                  display: "grid",
                  placeItems: "center",
                  background: task.done ? t.accent : "transparent",
                  border: task.done ? "none" : `1.5px solid ${t.muted}`,
                  boxShadow: task.done ? t.accentGlow : "none",
                }}
              >
                {task.done && (
                  <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden>
                    <path d="M2.2 6.2 4.8 8.7 9.8 3.4" fill="none" stroke={inkOn} strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                )}
              </span>
              {task.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", gap: 8, marginTop: 12 }}>
        <button
          type="button"
          aria-label="Previous step"
          disabled={index === 0}
          onClick={() => setIndex((v) => Math.max(0, v - 1))}
          style={{
            width: 36,
            height: 36,
            borderRadius: 8,
            border: `1px solid ${t.line}`,
            background: t.raised,
            color: t.ink,
            cursor: index === 0 ? "default" : "pointer",
            opacity: index === 0 ? 0.4 : 1,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
            <path d="M9 2.5 4.5 7 9 11.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => { if (left === 0 && index < steps.length - 1) setIndex(index + 1); }}
          style={{
            flex: 1,
            height: 36,
            borderRadius: 8,
            border: `1px solid ${left === 0 ? t.accent : t.line}`,
            background: left === 0 ? t.accent : t.raised,
            color: left === 0 ? inkOn : t.ink2,
            font: "inherit",
            fontSize: 12.5,
            cursor: left === 0 && index < steps.length - 1 ? "pointer" : "default",
          }}
        >
          {left === 0 ? (index < steps.length - 1 ? "Continue" : "All done") : `${left} left in this step`}
        </button>
      </div>
    </div>
  );
}
