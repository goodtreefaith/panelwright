"use client";

// Model Router — single file, no dependencies besides React 18+.
// Copy this file into your app as components/model-router.tsx and render <ModelRouter />.

import { useMemo, useState } from "react";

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

type Tier = "large" | "mid" | "mini";
type Rule = { id: string; label: string; model: Tier; match: (prompt: string) => boolean };

const PRESETS: { id: string; label: string; text: string }[] = [
  { id: "short", label: "Short", text: "Rename this file." },
  { id: "code", label: "Code", text: "Refactor this: function sum(a,b){return a+b} into a typed arrow function" },
  { id: "long", label: "Long", text: "Write a calm note about tomorrow's delayed east-gate buses, the revised morning departure, and who to call if a child is still waiting." },
  { id: "math", label: "Math", text: "Prove that the sum of the first n integers is n(n+1)/2 and show the induction step." },
];

const TIERS: Tier[] = ["large", "mid", "mini"];

const SPEC: Record<Tier, { name: string; ms: number; cost: number }> = {
  large: { name: "nova-large", ms: 2400, cost: 0.00297 },
  mid: { name: "nova-mid", ms: 900, cost: 0.00084 },
  mini: { name: "nova-mini", ms: 280, cost: 0.00011 },
};

const INITIAL: Rule[] = [
  { id: "code", label: "if contains code", model: "large", match: (p) => /function|=>|const |class /.test(p) },
  { id: "short", label: "if under 12 words", model: "mini", match: (p) => p.trim().split(/\s+/).filter(Boolean).length < 12 },
  { id: "math", label: "if math or reasoning", model: "large", match: (p) => /prove|induction|integer|equation|reason/.test(p.toLowerCase()) },
  { id: "else", label: "else default", model: "mid", match: () => true },
];

export default function ModelRouter({
  theme = "dark",
  accent = { h: 221, s: 0.69, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [prompt, setPrompt] = useState(PRESETS[1]?.text ?? "");
  const [preset, setPreset] = useState("code");
  const [rules, setRules] = useState<Rule[]>(INITIAL);
  const [offline, setOffline] = useState<Tier[]>([]);
  const [drag, setDrag] = useState<string | null>(null);
  const [routed, setRouted] = useState(0);

  const hit = useMemo(() => {
    for (let i = 0; i < rules.length; i++) {
      const rule = rules[i];
      if (!rule) continue;
      if (rule.match(prompt) && !offline.includes(rule.model)) return i;
    }
    return -1;
  }, [rules, prompt, offline]);

  const chosen = hit >= 0 ? rules[hit]?.model : undefined;
  const served = chosen ? SPEC[chosen] : undefined;

  function cycle(id: string) {
    setRules((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const i = TIERS.indexOf(r.model);
        return { ...r, model: TIERS[(i + 1) % TIERS.length] ?? "mid" };
      }),
    );
  }

  function dropOn(target: string) {
    if (!drag || drag === target) return;
    setRules((prev) => {
      const from = prev.findIndex((r) => r.id === drag);
      const to = prev.findIndex((r) => r.id === target);
      if (from < 0 || to < 0) return prev;
      const next = prev.slice();
      const [row] = next.splice(from, 1);
      if (!row) return prev;
      next.splice(to, 0, row);
      return next;
    });
    setDrag(null);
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
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M4 7h6l2 3h8" />
            <path d="M14 14h6M4 17h10" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Model router</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted }}>FIRST MATCH WINS</span>
        </div>

        <div style={{ marginTop: 12, fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>PROMPT</div>
        <textarea
          value={prompt}
          onChange={(e) => {
            setPrompt(e.target.value);
            setPreset("");
          }}
          rows={3}
          style={{
            width: "100%",
            marginTop: 6,
            boxSizing: "border-box",
            resize: "none",
            borderRadius: 10,
            border: `1px solid ${t.line}`,
            background: t.sunken,
            color: t.ink,
            fontFamily: MONO,
            fontSize: 11,
            lineHeight: 1.45,
            padding: 8,
          }}
        />
        <div style={{ display: "flex", gap: 6, marginTop: 8, alignItems: "center" }}>
          {PRESETS.map((p) => {
            const on = preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPreset(p.id);
                  setPrompt(p.text);
                }}
                style={{
                  border: `1px solid ${on ? t.accent : t.line}`,
                  background: on ? t.accentSoft : "transparent",
                  color: on ? t.ink : t.ink2,
                  borderRadius: 8,
                  padding: "4px 8px",
                  font: "inherit",
                  fontSize: 11,
                  cursor: "pointer",
                }}
              >
                {p.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setRouted((n) => n + 1)}
            style={{
              marginLeft: "auto",
              border: 0,
              borderRadius: 8,
              background: t.accent,
              color: "#141414",
              font: "inherit",
              fontSize: 11.5,
              fontWeight: 650,
              padding: "5px 12px",
              cursor: "pointer",
              boxShadow: t.accentGlow,
            }}
          >
            Route
          </button>
        </div>

        <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
          {rules.map((rule, i) => {
            const active = i === hit;
            const down = offline.includes(rule.model);
            return (
              <div
                key={rule.id}
                draggable
                onDragStart={() => setDrag(rule.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => dropOn(rule.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  border: `1px solid ${active ? t.accent : t.line}`,
                  background: active ? t.accentSoft : t.sunken,
                  borderRadius: 8,
                  padding: "6px 8px",
                  boxShadow: active ? t.accentGlow : "none",
                  cursor: "grab",
                }}
              >
                <span style={{ fontFamily: MONO, fontSize: 10, color: active ? t.accent : t.muted, width: 14 }}>{active ? "✓" : i + 1}</span>
                <span style={{ flex: 1, fontSize: 11.5 }}>{rule.label}</span>
                <button
                  type="button"
                  onClick={() => cycle(rule.id)}
                  style={{
                    border: `1px solid ${t.line}`,
                    background: t.raised,
                    color: down ? t.bad : t.accent,
                    borderRadius: 6,
                    padding: "2px 7px",
                    font: "inherit",
                    fontFamily: MONO,
                    fontSize: 10,
                    cursor: "pointer",
                  }}
                >
                  {rule.model}
                  {down ? " off" : ""} ▾
                </button>
              </div>
            );
          })}
        </div>

        <div style={{ display: "flex", alignItems: "baseline", marginTop: 12 }}>
          <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>MODELS</span>
          <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted }}>Click to take offline</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginTop: 6 }}>
          {TIERS.map((tier) => {
            const on = !offline.includes(tier);
            const sel = chosen === tier;
            return (
              <button
                key={tier}
                type="button"
                onClick={() => setOffline((prev) => (prev.includes(tier) ? prev.filter((x) => x !== tier) : [...prev, tier]))}
                style={{
                  textAlign: "left",
                  border: `1px solid ${sel ? t.accent : t.line}`,
                  background: sel ? t.accentSoft : t.sunken,
                  borderRadius: 10,
                  padding: "8px 8px",
                  color: t.ink,
                  font: "inherit",
                  cursor: "pointer",
                  boxShadow: sel ? t.accentGlow : "none",
                  opacity: on ? 1 : 0.45,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12 }}>
                  <span style={{ width: 6, height: 6, borderRadius: 99, background: on ? t.ok : t.bad }} />
                  {tier}
                </div>
                <div style={{ marginTop: 4, fontFamily: MONO, fontSize: 10, color: t.muted }}>{SPEC[tier].ms} ms</div>
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: 10, background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 12, padding: "10px 12px" }}>
          <div style={{ fontFamily: MONO, fontSize: 10, color: t.accent }}>{served ? served.name : "no route"}</div>
          <div style={{ marginTop: 4, fontSize: 20, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
            {served ? `~${served.ms} ms` : "Offline"}
            <span style={{ fontSize: 12, fontWeight: 500, color: t.ink2 }}>{served ? ` · $${served.cost.toFixed(5)}` : ""}</span>
          </div>
          {routed > 0 && <div style={{ marginTop: 4, fontFamily: MONO, fontSize: 9, color: t.muted }}>Routed {routed} {routed === 1 ? "time" : "times"}</div>}
        </div>
      </div>
    </div>
  );
}
