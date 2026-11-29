"use client";

// Sample Size — single file, no dependencies besides React 18+.
// Copy this file into your app as components/sample-size.tsx and render <SampleSize />.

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

// z-scores for two-sided alpha and power
const Z_ALPHA: Record<string, number> = { "90": 1.645, "95": 1.96, "99": 2.576 };
const Z_POWER: Record<string, number> = { "70": 0.524, "80": 0.842, "90": 1.282 };

export default function SampleSize({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [baseline, setBaseline] = useState<number>(4.2); // %
  const [mde, setMde] = useState<number>(10); // relative %
  const [conf, setConf] = useState<string>("95");
  const [power, setPower] = useState<string>("80");
  const [daily, setDaily] = useState<number>(620);
  const [collected, setCollected] = useState<number>(3180);

  const p1 = Math.min(Math.max(baseline / 100, 0.001), 0.99);
  const p2 = Math.min(p1 * (1 + mde / 100), 0.999);
  const pbar = (p1 + p2) / 2;
  const za = Z_ALPHA[conf];
  const zb = Z_POWER[power];
  const diff = Math.abs(p2 - p1) || 0.0001;
  const perVariant = Math.ceil(
    (Math.pow(za * Math.sqrt(2 * pbar * (1 - pbar)) + zb * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2)), 2)) / (diff * diff),
  );
  const total = perVariant * 2;
  const progress = Math.min((collected / (total || 1)) * 100, 100);
  const daysLeft = Math.max(Math.ceil((total - collected) / (daily || 1)), 0);

  const field = (label: string, unit: string, value: number, min: number, max: number, step: number, set: (n: number) => void) => (
    <div>
      <div style={{ display: "flex", alignItems: "baseline", fontSize: 10.5, color: t.muted }}>
        <span>{label}</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, color: t.ink, fontVariantNumeric: "tabular-nums" }}>
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        style={{ width: "100%", accentColor: t.accent, margin: "6px 0 0" }}
      />
    </div>
  );

  const seg = (opts: string[], value: string, set: (v: string) => void, suffix: string, name: string) => (
    <div style={{ display: "flex", gap: 2, background: t.panel, padding: 2, borderRadius: 7 }}>
      {opts.map((o) => (
        <button
          key={o}
          aria-label={`${name} ${o}${suffix}`}
          aria-pressed={value === o}
          onClick={() => set(o)}
          style={{
            flex: 1,
            border: 0,
            borderRadius: 5,
            padding: "3px 0",
            fontSize: 10,
            fontFamily: MONO,
            cursor: "pointer",
            background: value === o ? t.bg : "transparent",
            color: value === o ? t.ink : t.muted,
            boxShadow: value === o ? "0 1px 2px rgba(0,0,0,.08)" : "none",
          }}
        >
          {o}
          {suffix}
        </button>
      ))}
    </div>
  );

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Sample size calculator</div>
        <div style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: MONO }}>two-sided z-test</div>
      </div>

      <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
        {field("Baseline conversion", "%", baseline, 0.5, 20, 0.1, (n) => setBaseline(Number(n.toFixed(1))))}
        {field("Minimum detectable effect (relative)", "%", mde, 2, 50, 1, setMde)}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div>
            <div style={{ fontSize: 10.5, color: t.muted, marginBottom: 5 }}>Confidence</div>
            {seg(["90", "95", "99"], conf, setConf, "%", "Confidence")}
          </div>
          <div>
            <div style={{ fontSize: 10.5, color: t.muted, marginBottom: 5 }}>Power</div>
            {seg(["70", "80", "90"], power, setPower, "%", "Power")}
          </div>
        </div>
      </div>

      <div style={{ background: t.panel, borderRadius: 11, padding: "12px 13px", marginTop: 14 }}>
        <div style={{ fontSize: 9.5, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Required per variant</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 4 }}>
          <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.03em", color: t.accent, fontVariantNumeric: "tabular-nums" }}>
            {perVariant.toLocaleString()}
          </span>
          <span style={{ fontSize: 11.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>visitors · {total.toLocaleString()} total</span>
        </div>
        <div style={{ fontFamily: MONO, fontSize: 10, color: t.muted, marginTop: 4, fontVariantNumeric: "tabular-nums" }}>
          {(p1 * 100).toFixed(2)}% → {(p2 * 100).toFixed(2)}%
        </div>
      </div>

      <div style={{ marginTop: 14 }}>
        <div style={{ display: "flex", alignItems: "baseline", fontSize: 10.5, color: t.muted }}>
          <span>Collected so far</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
            {collected.toLocaleString()} / {total.toLocaleString()}
          </span>
        </div>
        <div style={{ height: 6, borderRadius: 999, background: t.panel, marginTop: 7, overflow: "hidden" }}>
          <div
            style={{
              width: `${progress}%`,
              height: "100%",
              borderRadius: 999,
              background: progress >= 100 ? t.ok : t.accent,
              transition: "width .3s ease",
            }}
          />
        </div>
        <div style={{ display: "flex", alignItems: "center", marginTop: 7, fontSize: 10.5, color: t.muted }}>
          <span style={{ fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{progress.toFixed(0)}%</span>
          <span style={{ marginLeft: "auto", color: progress >= 100 ? t.ok : t.ink2 }}>
            {progress >= 100 ? "Sample reached" : `~${daysLeft} day${daysLeft === 1 ? "" : "s"} left at ${daily}/day`}
          </span>
        </div>
      </div>

      <div style={{ display: "flex", gap: 6, marginTop: 12, paddingTop: 11, borderTop: `1px solid ${t.line}` }}>
        <button
          aria-label="Simulate one more day of traffic"
          onClick={() => setCollected((c) => c + daily)}
          style={{ border: `1px solid ${t.line}`, background: t.panel, color: t.ink2, borderRadius: 6, padding: "3px 9px", fontSize: 10, cursor: "pointer" }}
        >
          + 1 day
        </button>
        <button
          aria-label="Reset collected visitors"
          onClick={() => setCollected(3180)}
          style={{ border: `1px solid ${t.line}`, background: "transparent", color: t.muted, borderRadius: 6, padding: "3px 9px", fontSize: 10, cursor: "pointer" }}
        >
          Reset
        </button>
        <span style={{ marginLeft: "auto", display: "flex", gap: 2, alignItems: "center" }}>
          <button
            aria-label="Decrease daily traffic"
            onClick={() => setDaily((d) => Math.max(100, d - 100))}
            style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", fontSize: 12, padding: "0 5px" }}
          >
            −
          </button>
          <span style={{ fontFamily: MONO, fontSize: 10, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>{daily}/day</span>
          <button
            aria-label="Increase daily traffic"
            onClick={() => setDaily((d) => d + 100)}
            style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", fontSize: 12, padding: "0 5px" }}
          >
            +
          </button>
        </span>
      </div>
    </div>
  );
}
