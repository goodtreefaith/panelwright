"use client";

// Profile Strength — single file, no dependencies besides React 18+.
// Copy this file into your app as components/profile-strength.tsx and render <ProfileStrength />.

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

type TaskId = "photo" | "headline" | "skills" | "link" | "bio";

const TASKS: { id: TaskId; label: string; gain: number; icon: "cam" | "check" | "star" | "link" | "doc" }[] = [
  { id: "photo", label: "Add a photo", gain: 20, icon: "cam" },
  { id: "headline", label: "Write a headline", gain: 20, icon: "check" },
  { id: "skills", label: "Pick 3 skills", gain: 25, icon: "star" },
  { id: "link", label: "Add a portfolio link", gain: 15, icon: "link" },
  { id: "bio", label: "Write a short bio", gain: 20, icon: "doc" },
];

function tierFor(pct: number) {
  if (pct >= 100) return { name: "All-star", next: "", need: 0 };
  if (pct >= 70) return { name: "Strong", next: "All-star", need: 100 - pct };
  if (pct >= 40) return { name: "Rising", next: "Strong", need: 70 - pct };
  return { name: "Starter", next: "Rising", need: 40 - pct };
}

export default function ProfileStrength({
  theme = "dark",
  accent = { h: 222, s: 0.67, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [done, setDone] = useState<Record<TaskId, boolean>>({
    photo: false,
    headline: true,
    skills: false,
    link: false,
    bio: false,
  });
  const [open, setOpen] = useState<TaskId | null>("photo");
  const [shot, setShot] = useState<number | null>(null);

  const pct = TASKS.reduce((s, task) => s + (done[task.id] ? task.gain : 0), 0);
  const tier = tierFor(pct);
  const on = t.dark ? "#0a0a0a" : "#fff";

  const toggle = (id: TaskId) => {
    if (id === "photo") {
      setOpen("photo");
      return;
    }
    setDone((d) => ({ ...d, [id]: !d[id] }));
  };

  const pickShot = (i: number) => {
    setShot(i);
    setDone((d) => ({ ...d, photo: true }));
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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Profile strength</span>
        <span
          style={{
            marginLeft: "auto",
            fontSize: 10,
            fontWeight: 650,
            color: t.accent,
            background: t.accentSoft,
            borderRadius: 6,
            padding: "3px 8px",
          }}
        >
          {tier.name}
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", gap: 12, marginTop: 14, alignItems: "center" }}>
        <svg width="84" height="84" viewBox="0 0 84 84" aria-hidden>
          {Array.from({ length: 46 }, (_, i) => {
            const a = (i / 46) * Math.PI * 2 - Math.PI / 2;
            const lit = i < Math.round((pct / 100) * 46);
            return (
              <line
                key={i}
                x1={42 + Math.cos(a) * 28}
                y1={42 + Math.sin(a) * 28}
                x2={42 + Math.cos(a) * 38}
                y2={42 + Math.sin(a) * 38}
                stroke={lit ? t.accent : t.lineStrong}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            );
          })}
          <text x="42" y="47" textAnchor="middle" fill={t.ink} fontSize="16" fontWeight="650" fontFamily={SANS}>
            {pct}%
          </text>
        </svg>
        <div
          style={{
            flex: 1,
            borderRadius: 12,
            border: `1px solid ${t.line}`,
            background: t.dark ? "rgba(255,255,255,0.03)" : t.sunken,
            padding: "10px 12px",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: shade(accent, t.dark ? 42 : 70, 22),
              color: t.ink,
              display: "grid",
              placeItems: "center",
              fontSize: 11,
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            RB
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 650, letterSpacing: "-0.01em" }}>Riley Brooks</div>
            <div style={{ fontSize: 11, color: t.ink2, marginTop: 1 }}>Product designer</div>
            <span
              style={{
                display: "inline-block",
                marginTop: 6,
                fontSize: 9,
                fontWeight: 700,
                color: t.accent,
                background: t.accentSoft,
                borderRadius: 4,
                padding: "2px 6px",
              }}
            >
              Figma
            </span>
          </div>
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 10, fontSize: 11, color: t.ink2 }}>
        {tier.next ? `${tier.need}% more to ${tier.next}` : "Profile is complete"}
      </div>

      <div style={{ position: "relative", marginTop: 8 }}>
        {TASKS.map((task) => {
          const onTask = done[task.id];
          const expanded = open === task.id;
          return (
            <div key={task.id} style={{ borderTop: `1px solid ${t.line}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 0" }}>
                <button
                  onClick={() => toggle(task.id)}
                  aria-pressed={onTask}
                  style={{
                    flex: 1,
                    border: 0,
                    background: "transparent",
                    color: t.ink,
                    font: "inherit",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: 0,
                    textAlign: "left",
                  }}
                >
                  <TaskIcon name={onTask ? "check" : task.icon} color={onTask ? t.accent : t.ink2} />
                  <span style={{ fontSize: 12.5, fontWeight: 560 }}>{task.label}</span>
                  <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: t.accent, fontVariantNumeric: "tabular-nums" }}>
                    +{task.gain}%
                  </span>
                </button>
                <button
                  onClick={() => setOpen(expanded ? null : task.id)}
                  aria-expanded={expanded}
                  aria-label={`${expanded ? "Collapse" : "Expand"} ${task.label}`}
                  style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 2, display: "grid" }}
                >
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.4" style={{ transform: expanded ? "rotate(180deg)" : "none" }} aria-hidden>
                    <path d="M2 3.5 5 6.5 8 3.5" />
                  </svg>
                </button>
              </div>
              {expanded && task.id === "photo" && (
                <div style={{ display: "flex", gap: 10, padding: "0 0 12px 26px" }}>
                  {[0, 1, 2].map((i) => (
                    <button
                      key={i}
                      onClick={() => pickShot(i)}
                      aria-pressed={shot === i}
                      aria-label={`Photo option ${i + 1}`}
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: "50%",
                        border: shot === i ? `2px solid ${t.ink}` : "0",
                        background: shade(accent, 64 - i * 8),
                        color: on,
                        font: "inherit",
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: "pointer",
                        boxShadow: shot === i ? t.accentGlow : "none",
                      }}
                    >
                      RB
                    </button>
                  ))}
                </div>
              )}
              {expanded && task.id === "headline" && (
                <Field t={t} placeholder="Product designer who ships the quiet parts" done={onTask} onSave={() => setDone((d) => ({ ...d, headline: true }))} />
              )}
              {expanded && task.id === "skills" && (
                <Field t={t} placeholder="Product, prototyping, systems" done={onTask} onSave={() => setDone((d) => ({ ...d, skills: true }))} />
              )}
              {expanded && task.id === "link" && (
                <Field t={t} placeholder="riley.design" done={onTask} onSave={() => setDone((d) => ({ ...d, link: true }))} />
              )}
              {expanded && task.id === "bio" && (
                <Field t={t} placeholder="I design tools for people who build." done={onTask} onSave={() => setDone((d) => ({ ...d, bio: true }))} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Field({
  t,
  placeholder,
  done,
  onSave,
}: {
  t: ReturnType<typeof kit>;
  placeholder: string;
  done: boolean;
  onSave: () => void;
}) {
  const [value, setValue] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) onSave();
      }}
      style={{ display: "flex", gap: 6, padding: "0 0 12px 26px" }}
    >
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        style={{
          flex: 1,
          borderRadius: 8,
          border: `1px solid ${t.line}`,
          background: t.sunken,
          color: t.ink,
          font: "inherit",
          fontSize: 11.5,
          padding: "7px 8px",
          outline: "none",
        }}
      />
      <button
        type="submit"
        style={{
          border: 0,
          borderRadius: 8,
          background: done ? t.raised : t.accent,
          color: done ? t.ink2 : t.dark ? "#0a0a0a" : "#fff",
          font: "inherit",
          fontSize: 11,
          fontWeight: 650,
          padding: "0 10px",
          cursor: "pointer",
        }}
      >
        {done ? "Saved" : "Save"}
      </button>
    </form>
  );
}

function TaskIcon({ name, color }: { name: "cam" | "check" | "star" | "link" | "doc"; color: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {name === "check" && <path d="M5 12.5 10 17l9-10" />}
      {name === "cam" && (
        <>
          <path d="M4 8h4l2-2h4l2 2h4v11H4z" />
          <circle cx="12" cy="13" r="3" />
        </>
      )}
      {name === "star" && <path d="m12 3 2.4 5.2L20 9.2l-4 3.8.9 5.5L12 16.2 7.1 18.5 8 13 4 9.2l5.6-1z" />}
      {name === "link" && (
        <>
          <path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.2" />
          <path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7L12.7 18" />
        </>
      )}
      {name === "doc" && (
        <>
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <path d="M8 8h8M8 12h8M8 16h5" />
        </>
      )}
    </svg>
  );
}
