"use client";

// Context Window — single file, no dependencies besides React 18+.
// Copy this file into your app as components/context-window.tsx and render <ContextWindow />.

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

const LIMITS = [8000, 32000, 128000] as const;

function k(n: number) {
  if (n >= 10000) return `${Math.round(n / 1000)}k`;
  if (n >= 1000) return `${(Math.round(n / 100) / 10).toFixed(1)}k`;
  return String(n);
}

export default function ContextWindow({
  theme = "dark",
  accent = { h: 194, s: 0.77, v: 0.95 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [limit, setLimit] = useState<(typeof LIMITS)[number]>(32000);
  const [chunks, setChunks] = useState(8);
  const [turns, setTurns] = useState(18);
  const [summarise, setSummarise] = useState(false);
  const [schemas, setSchemas] = useState(true);
  const [reserve, setReserve] = useState(4000);

  const system = 1100;
  const tools = schemas ? 2300 : 400;
  const docs = chunks * 1500;
  const history = Math.round(turns * 600 * (summarise ? 0.4 : 1));
  const output = reserve;
  const parts = [
    { name: "System", n: system, o: 1 },
    { name: "Tools", n: tools, o: 0.72 },
    { name: "Docs", n: docs, o: 0.5 },
    { name: "History", n: history, o: 0.34 },
    { name: "Output", n: output, o: 0.9 },
  ];
  const used = parts.reduce((a, p) => a + p.n, 0);
  const free = Math.max(0, limit - used);
  const over = Math.max(0, used - limit);
  const pct = Math.round((Math.min(used, limit) / (limit || 1)) * 100);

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
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinejoin="round" aria-hidden>
          <path d="M12 3 4 7.5 12 12l8-4.5L12 3Z" />
          <path d="m4 12 8 4.5L20 12M4 16.5 12 21l8-4.5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Context window</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
          {LIMITS.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setLimit(n)}
              aria-pressed={limit === n}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: limit === n ? t.raised : "transparent",
                color: limit === n ? t.ink : t.muted,
                boxShadow: limit === n ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {k(n)}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{Math.round(used / 1000)}k</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>of {k(limit)} tokens</span>
      </div>

      <div style={{ position: "relative", marginTop: 8, height: 14, borderRadius: 4, background: t.raised, display: "flex", overflow: "hidden" }}>
        {parts.map((p) => (
          <div
            key={p.name}
            style={{
              width: `${(p.n / (limit || 1)) * 100}%`,
              background: t.accent,
              opacity: p.o,
              boxShadow: p.name === "Output" ? t.accentGlow : "none",
            }}
          />
        ))}
        {free > 0 && (
          <div
            style={{
              flex: 1,
              backgroundImage: `repeating-linear-gradient(135deg, ${t.lineStrong} 0 1px, transparent 1px 4px)`,
            }}
          />
        )}
      </div>
      <div style={{ position: "relative", marginTop: 4, display: "flex", justifyContent: "space-between", fontSize: 10.5, color: over ? t.bad : t.muted }}>
        <span>{over ? "over the window" : `${pct}% used`}</span>
        <span>{over ? `${k(over)} over` : `${k(free)} free`}</span>
      </div>

      <div style={{ position: "relative", marginTop: 8, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 12px" }}>
        {parts.map((p) => (
          <span key={p.name} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: t.ink2 }}>
            <i style={{ width: 7, height: 7, borderRadius: 2, background: t.accent, opacity: p.o }} />
            {p.name} <b style={{ color: t.ink, fontWeight: 620, fontFamily: MONO }}>{k(p.n)}</b>
          </span>
        ))}
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
        <Stepper t={t} label="Retrieved chunks" value={chunks} set={(n) => setChunks(Math.max(0, Math.min(16, n)))} />
        <Stepper t={t} label="Chat turns" value={turns} set={(n) => setTurns(Math.max(0, Math.min(40, n)))} />
        <Toggle t={t} label="Summarise old turns" on={summarise} set={setSummarise} />
        <Toggle t={t} label="Tool schemas" on={schemas} set={setSchemas} />
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
            <span>Output reserve</span>
            <span style={{ fontFamily: MONO, color: t.ink2 }}>{k(reserve)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={8000}
            step={200}
            value={reserve}
            onChange={(e) => setReserve(Number(e.target.value))}
            aria-label="Output reserve"
            style={{ width: "100%", marginTop: 6, accentColor: t.accent }}
          />
          <div aria-hidden style={{ height: 6, marginTop: -14, borderRadius: 3, pointerEvents: "none", backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 6px)`, opacity: 0.7 }} />
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 8, textAlign: "center", fontSize: 11.5, color: over ? t.bad : t.ok }}>
        {over ? `Trim ${k(over)} to fit` : "Everything fits"}
      </div>
    </div>
  );
}

function Stepper({ t, label, value, set }: { t: ReturnType<typeof kit>; label: string; value: number; set: (n: number) => void }) {
  const btn = {
    width: 22,
    height: 22,
    borderRadius: 6,
    border: `1px solid ${t.line}`,
    background: t.raised,
    color: t.ink,
    font: "inherit",
    cursor: "pointer",
  } as const;
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      <span style={{ fontSize: 12.5 }}>{label}</span>
      <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
        <button type="button" aria-label={`Less ${label}`} onClick={() => set(value - 1)} style={btn}>–</button>
        <span style={{ fontFamily: MONO, fontSize: 12, width: 18, textAlign: "center", fontVariantNumeric: "tabular-nums" }}>{value}</span>
        <button type="button" aria-label={`More ${label}`} onClick={() => set(value + 1)} style={btn}>+</button>
      </span>
    </div>
  );
}

function Toggle({ t, label, on, set }: { t: ReturnType<typeof kit>; label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      <span style={{ fontSize: 12.5 }}>{label}</span>
      <button
        type="button"
        aria-pressed={on}
        onClick={() => set(!on)}
        style={{
          marginLeft: "auto",
          width: 34,
          height: 18,
          borderRadius: 99,
          border: 0,
          background: on ? t.accent : t.raised,
          position: "relative",
          cursor: "pointer",
          boxShadow: on ? t.accentGlow : "none",
        }}
      >
        <span style={{ position: "absolute", top: 2, left: on ? 16 : 2, width: 14, height: 14, borderRadius: 99, background: "#fff" }} />
      </button>
    </div>
  );
}
