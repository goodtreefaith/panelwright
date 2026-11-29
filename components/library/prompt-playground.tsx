"use client";

// Prompt Playground — single file, no dependencies besides React 18+.
// Copy this file into your app as components/prompt-playground.tsx and render <PromptPlayground />.

import { useEffect, useState, type KeyboardEvent, type ReactNode } from "react";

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

type Model = "large" | "medium" | "small";

const PRICE: Record<Model, number> = { large: 15, medium: 3, small: 0.8 };
const SPEED: Record<Model, number> = { large: 40, medium: 90, small: 180 };

const NAMES = ["Fieldkit", "Northpane", "Littlegrid", "Parcel UI", "Kindling", "Sable"];

export default function PromptPlayground({
  theme = "dark",
  accent = { h: 18, s: 0.86, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [model, setModel] = useState<Model>("medium");
  const [system, setSystem] = useState("You are a concise product copywriter.");
  const [user, setUser] = useState("Suggest three names for a React widget library.");
  const [temp, setTemp] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(256);
  const [output, setOutput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [full, setFull] = useState("");

  const tokensIn = Math.max(1, Math.round(user.length / 2.47));

  useEffect(() => {
    if (!streaming) return;
    if (output.length >= full.length) {
      setStreaming(false);
      return;
    }
    const id = window.setTimeout(() => setOutput(full.slice(0, output.length + 2)), 28);
    return () => window.clearTimeout(id);
  }, [streaming, output, full]);

  function replyFor(): string {
    const shift = Math.round(temp * 3) + (model === "small" ? 1 : 0);
    if (!/name|widget|library/i.test(user)) {
      const clipped = user.slice(0, Math.min(80, maxTokens));
      return `${system.split(".")[0]}. Noted: ${clipped}${user.length > clipped.length ? "…" : ""}`;
    }
    const a = NAMES[shift % NAMES.length];
    const b = NAMES[(shift + 2) % NAMES.length];
    const c = NAMES[(shift + 4) % NAMES.length];
    return `1. ${a}\n2. ${b}\n3. ${c}`;
  }

  function run() {
    const text = replyFor().slice(0, maxTokens);
    setFull(text);
    setOutput("");
    setStreaming(true);
  }

  function stop() {
    setStreaming(false);
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      run();
    }
  }

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 14,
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
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinejoin="round" aria-hidden>
            <path d="M10 2h4M9 2c2 4 2 6 0 10h6c-2-4-2-6 0-10" />
            <path d="M8 12h8l-1 8H9l-1-8z" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Prompt playground</span>
          <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
            {(["large", "medium", "small"] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={model === k}
                onClick={() => setModel(k)}
                style={{
                  border: 0,
                  borderRadius: 5,
                  padding: "3px 7px",
                  font: "inherit",
                  fontSize: 9.5,
                  cursor: "pointer",
                  background: model === k ? t.raised : "transparent",
                  color: model === k ? t.ink : t.muted,
                  boxShadow: model === k ? `0 1px 0 ${t.lineStrong}` : "none",
                  textTransform: "capitalize",
                }}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <Field label="SYSTEM" t={t}>
          <textarea value={system} onChange={(e) => setSystem(e.target.value)} onKeyDown={onKey} rows={2} style={area(t)} />
        </Field>
        <Field label="USER" t={t} aside={`${tokensIn} tokens in`}>
          <textarea value={user} onChange={(e) => setUser(e.target.value)} onKeyDown={onKey} rows={2} style={area(t)} />
        </Field>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 10 }}>
          <Slider t={t} label="TEMPERATURE" value={temp} min={0} max={1} step={0.1} display={temp.toFixed(1)} onChange={setTemp} />
          <Slider t={t} label="MAX TOKENS" value={maxTokens} min={32} max={400} step={8} display={String(maxTokens)} onChange={setMaxTokens} />
        </div>

        <div style={{ marginTop: 10, minHeight: 72, borderRadius: 10, border: `1px solid ${t.line}`, background: t.sunken, padding: 10, fontFamily: MONO, fontSize: 11.5, color: output ? t.ink : t.muted, whiteSpace: "pre-wrap" }}>
          {output || "Press Run, or ⌘ Enter in the prompt."}
          {streaming && <span style={{ color: t.accent }}>▍</span>}
        </div>

        <div style={{ display: "flex", alignItems: "center", marginTop: 10 }}>
          <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>
            ${PRICE[model]} per 1M · ~{SPEED[model]} tok/s
          </span>
          <button
            type="button"
            onClick={streaming ? stop : run}
            style={{
              marginLeft: "auto",
              border: 0,
              borderRadius: 8,
              background: t.accent,
              color: "#141414",
              font: "inherit",
              fontSize: 12,
              fontWeight: 650,
              padding: "7px 14px",
              cursor: "pointer",
              boxShadow: t.accentGlow,
            }}
          >
            {streaming ? "■ Stop" : "▶ Run"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, aside, t, children }: { label: string; aside?: string; t: ReturnType<typeof kit>; children: ReactNode }) {
  return (
    <div style={{ marginTop: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>{label}</span>
        {aside && <span style={{ fontFamily: MONO, fontSize: 9, color: t.muted }}>{aside}</span>}
      </div>
      {children}
    </div>
  );
}

function area(t: ReturnType<typeof kit>) {
  return {
    width: "100%",
    marginTop: 4,
    boxSizing: "border-box" as const,
    resize: "none" as const,
    borderRadius: 8,
    border: `1px solid ${t.line}`,
    background: t.sunken,
    color: t.ink,
    fontFamily: SANS,
    fontSize: 12,
    lineHeight: 1.4,
    padding: "8px 10px",
  };
}

function Slider({
  t,
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  t: ReturnType<typeof kit>;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (n: number) => void;
}) {
  const pct = ((value - min) / (max - min || 1)) * 100;
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted }}>
        <span>{label}</span>
        <span style={{ color: t.ink, letterSpacing: 0 }}>{display}</span>
      </div>
      <div style={{ position: "relative", height: 22, marginTop: 4 }}>
        <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 9, height: 8, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 5px)` }} />
        <div style={{ position: "absolute", left: 0, top: 10, height: 5, width: `${pct}%`, borderRadius: 3, background: t.accent, boxShadow: t.accentGlow }} />
        <div style={{ position: "absolute", top: 4, left: `calc(${pct}% - 7px)`, width: 14, height: 14, borderRadius: 99, background: "#f5f5f4", border: `2px solid ${t.accent}`, boxShadow: t.accentGlow, pointerEvents: "none" }} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label={label}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{ position: "absolute", inset: 0, width: "100%", margin: 0, opacity: 0, cursor: "pointer" }}
        />
      </div>
    </div>
  );
}
