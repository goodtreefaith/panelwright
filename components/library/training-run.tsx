"use client";

// Training Run — single file, no dependencies besides React 18+.
// Copy this file into your app as components/training-run.tsx and render <TrainingRun />.

import { useEffect, useMemo, useState } from "react";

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

type Lr = "1e-5" | "3e-5" | "1e-4";

const TRAIN = [2.55, 2.2, 1.86, 1.52, 1.24, 1.02, 0.86, 0.74, 0.64, 0.55, 0.48, 0.42, 0.38, 0.35, 0.32, 0.29, 0.266];
const VAL = [2.9, 2.52, 2.18, 1.84, 1.55, 1.32, 1.14, 1.01, 0.91, 0.84, 0.78, 0.74, 0.71, 0.75, 0.79, 0.81, 0.83];

function scale(values: number[], lr: Lr): number[] {
  const k = lr === "1e-5" ? 0.82 : lr === "1e-4" ? 1.12 : 1;
  return values.map((v, i) => Math.max(0.12, v * (1 + (k - 1) * (i / (values.length - 1 || 1)))));
}

export default function TrainingRun({
  theme = "dark",
  accent = { h: 258, s: 0.61, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [lr, setLr] = useState<Lr>("3e-5");
  const [epoch, setEpoch] = useState(4);
  const [cursor, setCursor] = useState(TRAIN.length);
  const [playing, setPlaying] = useState(false);
  const [deployed, setDeployed] = useState<number | null>(null);

  const train = useMemo(() => scale(TRAIN, lr).slice(0, cursor), [lr, cursor]);
  const val = useMemo(() => scale(VAL, lr).slice(0, cursor), [lr, cursor]);
  const bestIdx = val.reduce((bi, v, i) => (v < (val[bi] ?? Infinity) ? i : bi), 0);
  const lastTrain = train[train.length - 1] ?? 0;
  const lastVal = val[val.length - 1] ?? 0;
  const acc = Math.min(96, 72 + (1 - lastVal / 3) * 22);

  useEffect(() => {
    if (!playing) return;
    if (cursor >= TRAIN.length) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => setCursor((c) => c + 1), 80);
    return () => window.clearTimeout(id);
  }, [playing, cursor]);

  const w = 300;
  const h = 92;
  const maxY = 3;
  function path(values: number[]) {
    const n = Math.max(values.length - 1, 1);
    return values.map((v, i) => `${i === 0 ? "M" : "L"}${(i / n) * w},${h - (v / maxY) * (h - 8)}`).join(" ");
  }
  const marks = [0, 2, 4, 6, 8, 10, 12, 14, 16];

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
            <path d="M12 3v4M12 17v4M4.9 6.5l2.8 2.8M16.3 14.7l2.8 2.8M3 12h4M17 12h4" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>support-tuned-v3</span>
          <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
            {(["1e-5", "3e-5", "1e-4"] as const).map((k) => (
              <button key={k} type="button" aria-pressed={lr === k} onClick={() => setLr(k)} style={{ border: 0, borderRadius: 5, padding: "3px 6px", font: "inherit", fontSize: 9.5, cursor: "pointer", background: lr === k ? t.raised : "transparent", color: lr === k ? t.ink : t.muted, boxShadow: lr === k ? `0 1px 0 ${t.lineStrong}` : "none" }}>
                {k}
              </button>
            ))}
          </div>
        </div>
        <div style={{ marginTop: 6, fontSize: 11, color: t.ink2 }}>{playing ? "Training…" : "Finished all 6 epochs"}</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{lastVal.toFixed(3)}</span>
          <span style={{ fontSize: 12, color: t.ink2 }}>validation loss</span>
        </div>

        <svg width="100%" viewBox={`0 0 ${w} ${h + 16}`} style={{ display: "block", marginTop: 4 }}>
          {[3, 2.3, 1.5, 0.8, 0].map((y) => (
            <g key={y}>
              <line x1={28} x2={w} y1={h - (y / maxY) * (h - 8)} y2={h - (y / maxY) * (h - 8)} stroke={t.line} />
              <text x={0} y={h - (y / maxY) * (h - 8) + 3} fill={t.muted} fontSize="8" fontFamily={MONO}>{y.toFixed(1)}</text>
            </g>
          ))}
          <path d={path(train)} fill="none" stroke={t.ink2} strokeWidth="1.4" />
          <path d={path(val)} fill="none" stroke={t.accent} strokeWidth="1.8" />
          {val.length > 2 && (
            <g>
              <circle cx={((bestIdx) / Math.max(val.length - 1, 1)) * w} cy={h - ((val[bestIdx] ?? 0) / maxY) * (h - 8)} r="3.5" fill={t.accent} />
              <text x={((bestIdx) / Math.max(val.length - 1, 1)) * w + 6} y={h - ((val[bestIdx] ?? 0) / maxY) * (h - 8) - 4} fill={t.accent} fontSize="8" fontFamily={MONO}>best</text>
            </g>
          )}
          <text x={28} y={h + 12} fill={t.muted} fontSize="8" fontFamily={MONO}>step 0</text>
          <text x={w - 18} y={h + 12} fill={t.muted} fontSize="8" fontFamily={MONO}>120</text>
        </svg>
        <div style={{ display: "flex", gap: 12, fontSize: 10, color: t.muted }}>
          <span><i style={{ display: "inline-block", width: 10, height: 2, background: t.ink2, marginRight: 4, verticalAlign: "middle" }} />Training</span>
          <span><i style={{ display: "inline-block", width: 10, height: 2, background: t.accent, marginRight: 4, verticalAlign: "middle" }} />Validation</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, marginTop: 10 }}>
          {[
            ["TRAIN LOSS", lastTrain.toFixed(3)],
            ["VAL LOSS", lastVal.toFixed(3)],
            ["VAL ACCURACY", `${acc.toFixed(1)}%`],
            ["THROUGHPUT", "18.2k tok/s"],
          ].map(([k, v]) => (
            <div key={k}>
              <div style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.06em", color: t.muted }}>{k}</div>
              <div style={{ fontSize: 12, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{v}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 10 }}>
          <span style={{ fontSize: 11, color: t.ink2 }}>Checkpoint</span>
          {marks.filter((n) => n > 0 && n <= 6).map((n) => (
            <button key={n} type="button" onClick={() => setEpoch(n)} style={{ width: 18, height: 18, borderRadius: 99, border: `1px solid ${epoch === n ? t.accent : t.line}`, background: epoch === n ? t.accent : "transparent", color: epoch === n ? "#141414" : t.ink2, font: "inherit", fontSize: 10, cursor: "pointer", padding: 0, boxShadow: epoch === n ? t.accentGlow : "none" }}>
              {n}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button type="button" onClick={() => { setCursor(2); setPlaying(true); setDeployed(null); }} style={{ border: `1px solid ${t.line}`, background: "transparent", color: t.ink, borderRadius: 8, padding: "8px 10px", font: "inherit", fontSize: 12, cursor: "pointer" }}>
            ↺ Retrain
          </button>
          <button type="button" onClick={() => setDeployed(epoch)} style={{ flex: 1, border: 0, borderRadius: 8, background: t.accent, color: "#141414", font: "inherit", fontSize: 12, fontWeight: 650, padding: "8px 10px", cursor: "pointer", boxShadow: t.accentGlow }}>
            {deployed === epoch ? `Deployed epoch ${epoch}` : `✦ Deploy epoch ${epoch}${epoch === 4 ? " (best)" : ""}`}
          </button>
        </div>
      </div>
    </div>
  );
}
