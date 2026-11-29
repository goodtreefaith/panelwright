"use client";

// Model Compare — single file, no dependencies besides React 18+.
// Copy this file into your app as components/model-compare.tsx and render <ModelCompare />.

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

type Goal = "quality" | "speed" | "cost";
type Id = "large" | "medium" | "small" | "70b";

type Model = {
  id: Id;
  name: string;
  quality: number;
  speed: number;
  first: number;
  context: number;
  price: number;
};

const MODELS: Model[] = [
  { id: "large", name: "Large", quality: 94, speed: 45, first: 650, context: 200, price: 15 },
  { id: "medium", name: "Medium", quality: 86, speed: 90, first: 380, context: 200, price: 3 },
  { id: "small", name: "Small", quality: 74, speed: 180, first: 180, context: 128, price: 0.8 },
  { id: "70b", name: "70B", quality: 91, speed: 32, first: 900, context: 128, price: 0.4 },
];

const WEIGHTS: Record<Goal, [number, number, number, number, number]> = {
  quality: [0.5, 0.08, 0.07, 0.2, 0.15],
  speed: [0.12, 0.5, 0.28, 0.05, 0.05],
  cost: [0.12, 0.08, 0.05, 0.05, 0.7],
};

const GOAL_LABEL: Record<Goal, string> = { quality: "quality", speed: "speed", cost: "cost" };

function spread(vals: number[], higher: boolean): number[] {
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  if (hi === lo) return vals.map(() => 100);
  return vals.map((v) => (higher ? (v - lo) / (hi - lo || 1) : (hi - v) / (hi - lo || 1)) * 100);
}

export default function ModelCompare({
  theme = "dark",
  accent = { h: 254, s: 0.55, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [goal, setGoal] = useState<Goal>("quality");
  const [picked, setPicked] = useState<Id[]>(["large", "medium", "small"]);
  const [page, setPage] = useState(3);

  const selected = MODELS.filter((m) => picked.includes(m.id));
  const fit = useMemo(() => {
    const w = WEIGHTS[goal];
    const q = spread(selected.map((m) => m.quality), true);
    const s = spread(selected.map((m) => m.speed), true);
    const f = spread(selected.map((m) => m.first), false);
    const c = spread(selected.map((m) => m.context), true);
    const p = spread(selected.map((m) => m.price), false);
    return selected.map((m, i) => ({
      id: m.id,
      score: Math.round((w[0] ?? 0) * (q[i] ?? 0) + (w[1] ?? 0) * (s[i] ?? 0) + (w[2] ?? 0) * (f[i] ?? 0) + (w[3] ?? 0) * (c[i] ?? 0) + (w[4] ?? 0) * (p[i] ?? 0)),
    }));
  }, [goal, selected]);

  const best = fit.reduce((a, b) => (b.score > a.score ? b : a), fit[0] ?? { id: "large" as Id, score: 0 });
  const bestModel = MODELS.find((m) => m.id === best.id) ?? MODELS[0];

  function toggle(id: Id) {
    setPicked((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev;
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }

  function toggleOpen(on: boolean) {
    if (on) {
      setPicked((prev) => (prev.includes("70b") ? prev : prev.length >= 3 ? [...prev.slice(1), "70b"] : [...prev, "70b"]));
      return;
    }
    setPicked((prev) => {
      const next = prev.filter((id) => id !== "70b");
      return next.length ? next : ["small"];
    });
  }

  const rows: { label: string; unit: string; key: keyof Model; higher: boolean; fmt: (n: number) => string }[] = [
    { label: "Quality", unit: "score", key: "quality", higher: true, fmt: (n) => String(n) },
    { label: "Speed", unit: "tok/s", key: "speed", higher: true, fmt: (n) => String(n) },
    { label: "First token", unit: "ms", key: "first", higher: false, fmt: (n) => String(n) },
    { label: "Context", unit: "k tokens", key: "context", higher: true, fmt: (n) => `${n}k` },
    { label: "Price", unit: "per 1M", key: "price", higher: false, fmt: (n) => (n < 1 ? `$${n}` : `$${n}`) },
  ];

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
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
            <path d="M4 19V5M4 19h16" />
            <path d="M8 15v-4M12 15V7M16 15v-6" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Compare models</span>
          <button
            type="button"
            onClick={() => setPage((p) => (p % 4) + 1)}
            style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, font: "inherit", fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", cursor: "pointer" }}
          >
            {page} OF 4
          </button>
        </div>

        <div style={{ marginTop: 12, fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>BEST FIT</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{best.score}</span>
          <span style={{ fontSize: 12.5, color: t.ink2 }}>
            {bestModel?.name} for {GOAL_LABEL[goal]}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
          <span style={{ fontSize: 11, color: t.ink2 }}>Optimise for</span>
          <div style={{ display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
            {(["quality", "speed", "cost"] as const).map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={goal === g}
                onClick={() => setGoal(g)}
                style={{
                  border: 0,
                  borderRadius: 5,
                  padding: "3px 8px",
                  font: "inherit",
                  fontSize: 9.5,
                  cursor: "pointer",
                  background: goal === g ? t.raised : "transparent",
                  color: goal === g ? t.ink : t.muted,
                  boxShadow: goal === g ? `0 1px 0 ${t.lineStrong}` : "none",
                  textTransform: "capitalize",
                }}
              >
                {g === "quality" ? "Quality" : g === "speed" ? "Speed" : "Cost"}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
          {MODELS.filter((m) => m.id !== "70b").map((m) => {
            const on = picked.includes(m.id);
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(m.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  border: `1px solid ${on ? t.accent : t.line}`,
                  background: on ? t.accentSoft : "transparent",
                  color: t.ink,
                  borderRadius: 8,
                  padding: "4px 8px",
                  font: "inherit",
                  fontSize: 11,
                  cursor: "pointer",
                  boxShadow: on && m.id === best.id ? t.accentGlow : "none",
                }}
              >
                <span style={{ width: 6, height: 6, borderRadius: 99, background: t.accent, opacity: on ? 1 : 0.35 }} />
                {m.name}
              </button>
            );
          })}
        </div>
        <label style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, fontSize: 11, color: t.ink2, cursor: "pointer" }}>
          <input type="checkbox" checked={picked.includes("70b")} onChange={(e) => toggleOpen(e.target.checked)} />
          Open 70B
        </label>

        <div style={{ display: "grid", gridTemplateColumns: `88px repeat(${selected.length || 1}, 1fr)`, gap: 4, marginTop: 8, alignItems: "end" }}>
          <span />
          {selected.map((m) => (
            <span key={m.id} style={{ fontSize: 10, color: t.ink2, display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: 99, background: t.accent, opacity: m.id === best.id ? 1 : 0.4 }} />
              {m.name}
            </span>
          ))}
        </div>

        {rows.map((row) => {
          const nums = selected.map((m) => m[row.key] as number);
          const hi = Math.max(...nums, 1);
          let winner = 0;
          nums.forEach((n, i) => {
            const better = row.higher ? n > (nums[winner] ?? 0) : n < (nums[winner] ?? Infinity);
            if (better) winner = i;
          });
          return (
            <div key={row.label} style={{ display: "grid", gridTemplateColumns: `88px repeat(${selected.length || 1}, 1fr)`, gap: 4, marginTop: 8, paddingTop: 6, borderTop: `1px solid ${t.line}` }}>
              <div>
                <div style={{ fontSize: 11 }}>{row.label}</div>
                <div style={{ fontFamily: MONO, fontSize: 8.5, color: t.muted }}>{row.unit}</div>
              </div>
              {selected.map((m, i) => {
                const n = m[row.key] as number;
                const win = i === winner;
                return (
                  <div key={m.id}>
                    <div style={{ display: "flex", alignItems: "center", gap: 3, fontFamily: MONO, fontSize: 11, fontVariantNumeric: "tabular-nums", color: win ? t.accent : t.ink }}>
                      {win && (
                        <svg width="8" height="8" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
                          <path d="m12 2 2.4 7.2H22l-6 4.4 2.3 7.2L12 16.8 5.7 20.8 8 13.6 2 9.2h7.6L12 2z" />
                        </svg>
                      )}
                      {row.fmt(n)}
                    </div>
                    <div style={{ marginTop: 3, height: 4, borderRadius: 2, background: t.raised }}>
                      <div
                        style={{
                          width: `${Math.max(8, (n / hi) * 100)}%`,
                          height: "100%",
                          borderRadius: 2,
                          background: t.accent,
                          opacity: win ? 1 : 0.38,
                          boxShadow: win ? t.accentGlow : "none",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
