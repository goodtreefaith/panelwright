"use client";

// Web Vitals — single file, no dependencies besides React 18+.
// Copy this file into your app as components/web-vitals.tsx and render <WebVitals />.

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

function tone(a: Accent, l: number, alpha?: number) {
  return alpha === undefined
    ? `hsl(${a.h} ${a.s * 100}% ${l}%)`
    : `hsl(${a.h} ${a.s * 100}% ${l}% / ${alpha})`;
}

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Device = "mobile" | "desktop";
type Key = "LCP" | "INP" | "CLS";
type Grade = "good" | "needs" | "poor";

type MetricSpec = {
  key: Key;
  name: string;
  unit: string;
  good: number;
  poor: number;
  max: number;
  digits: number;
};

const SPECS: MetricSpec[] = [
  { key: "LCP", name: "Largest Contentful Paint", unit: "s", good: 2.5, poor: 4, max: 5, digits: 2 },
  { key: "INP", name: "Interaction to Next Paint", unit: "ms", good: 200, poor: 500, max: 700, digits: 0 },
  { key: "CLS", name: "Cumulative Layout Shift", unit: "", good: 0.1, poor: 0.25, max: 0.35, digits: 2 },
];

const VALUES: Record<Device, Record<Key, number>> = {
  mobile: { LCP: 2.9, INP: 180, CLS: 0.07 },
  desktop: { LCP: 1.42, INP: 96, CLS: 0.04 },
};

const PAGE: Record<Device, string> = {
  mobile: "oversight.app/pricing",
  desktop: "oversight.app/home",
};

const TICKS = 60;

function zoneAt(v: number, spec: MetricSpec): Grade {
  if (v <= spec.good) return "good";
  if (v <= spec.poor) return "needs";
  return "poor";
}

function formatNum(spec: MetricSpec, value: number) {
  const n = spec.digits === 0 ? Math.round(value).toString() : value.toFixed(spec.digits);
  return spec.unit ? `${n} ${spec.unit}` : n;
}

function gradeWord(g: Grade) {
  if (g === "good") return "Good";
  if (g === "needs") return "Needs work";
  return "Poor";
}

export default function WebVitals({
  theme = "dark",
  accent = { h: 222, s: 0.64, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [device, setDevice] = useState<Device>("mobile");

  const rows = SPECS.map((spec) => {
    const value = VALUES[device][spec.key];
    const grade = zoneAt(value, spec);
    return { spec, value, grade };
  });
  const goodN = rows.filter((r) => r.grade === "good").length;
  const fails = rows.filter((r) => r.grade !== "good");
  const anyPoor = fails.some((r) => r.grade === "poor");

  const colorOf = (g: Grade) => (g === "good" ? t.ok : g === "needs" ? t.warn : t.bad);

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
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% -20%, ${tone(accent, 66, 0.08)}, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4.5 16.5a8.5 8.5 0 1 1 15 0" />
            <path d="M12 16.5 16.2 10" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Core Web Vitals</span>
          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              gap: 1,
              padding: 2,
              borderRadius: 7,
              background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
              border: `1px solid ${t.line}`,
            }}
          >
            {(["mobile", "desktop"] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDevice(d)}
                aria-pressed={device === d}
                style={{
                  border: 0,
                  borderRadius: 5,
                  padding: "3px 7px",
                  font: "inherit",
                  fontSize: 9.5,
                  cursor: "pointer",
                  background: device === d ? t.raised : "transparent",
                  color: device === d ? t.ink : t.muted,
                  boxShadow: device === d ? `0 1px 0 ${t.lineStrong}` : "none",
                }}
              >
                {d === "mobile" ? "Mobile" : "Desktop"}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
            {goodN} of 3
          </span>
          <span style={{ fontSize: 12.5, color: t.ink2 }}>good on {device}</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 7 }}>
          {fails.length === 0 ? (
            <>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={t.ok} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M5 12.5 9.5 17 19 7" />
              </svg>
              <span style={{ fontSize: 11.5, fontWeight: 600, color: t.ok }}>Passes all three</span>
            </>
          ) : (
            <>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={anyPoor ? t.bad : t.warn} strokeWidth="2.6" strokeLinecap="round" aria-hidden>
                <path d="M7 7l10 10M17 7 7 17" />
              </svg>
              <span style={{ fontSize: 11.5, fontWeight: 600, color: anyPoor ? t.bad : t.warn }}>
                Fails on {fails.map((f) => f.spec.key).join(", ")}
              </span>
            </>
          )}
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted }}>{PAGE[device]}</span>
        </div>

        {rows.map(({ spec, value, grade }) => {
          const gc = colorOf(grade);
          const vp = value / (spec.max || 1);
          return (
            <div key={spec.key} style={{ marginTop: 11 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 650, letterSpacing: "-0.02em" }}>{spec.key}</span>
                <span style={{ fontSize: 10.5, color: t.muted }}>{spec.name}</span>
                <span
                  style={{
                    marginLeft: "auto",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 3,
                    color: gc,
                    fontSize: 12,
                    fontWeight: 650,
                    fontVariantNumeric: "tabular-nums",
                    flexShrink: 0,
                    transition: "color .2s ease",
                  }}
                >
                  {formatNum(spec, value)}
                  {grade !== "good" && (
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke={gc} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  )}
                </span>
              </div>

              <div
                role="img"
                aria-label={`${spec.key} ${formatNum(spec, value)}, ${gradeWord(grade)}`}
                style={{ position: "relative", height: 16, marginTop: 5 }}
              >
                {Array.from({ length: TICKS }, (_, i) => {
                  const p = i / (TICKS - 1 || 1);
                  const z = zoneAt(p * spec.max, spec);
                  const peak = Math.min(0.8, Math.max(0.12, vp * 0.85));
                  const bell = Math.exp(-0.5 * Math.pow((p - peak) / 0.18, 2));
                  const h = 4 + bell * 11;
                  const near = Math.abs(p - vp) < 0.028;
                  const opacity = near ? 1 : z === grade ? 0.92 : 0.38;
                  return (
                    <div
                      key={i}
                      style={{
                        position: "absolute",
                        left: `${p * 100}%`,
                        bottom: 0,
                        width: 2,
                        height: h,
                        marginLeft: -1,
                        borderRadius: 1,
                        background: colorOf(z),
                        opacity,
                      }}
                    />
                  );
                })}
                <div
                  style={{
                    position: "absolute",
                    left: `${Math.min(100, Math.max(0, vp * 100))}%`,
                    top: -3,
                    bottom: -2,
                    width: 1.5,
                    marginLeft: -0.75,
                    background: t.ink,
                    borderRadius: 1,
                    boxShadow: t.dark ? "0 0 8px rgba(255,255,255,0.55)" : "0 0 6px rgba(0,0,0,0.3)",
                    pointerEvents: "none",
                    transition: "left .35s ease",
                  }}
                />
              </div>

              <div style={{ display: "flex", alignItems: "baseline", marginTop: 3, gap: 8 }}>
                <span style={{ fontSize: 10.5, fontWeight: 600, color: gc }}>{gradeWord(grade)}</span>
                <span
                  style={{
                    marginLeft: "auto",
                    fontFamily: MONO,
                    fontSize: 9,
                    color: t.muted,
                    fontVariantNumeric: "tabular-nums",
                    whiteSpace: "nowrap",
                  }}
                >
                  good to {formatNum(spec, spec.good)} · poor over {formatNum(spec, spec.poor)}
                </span>
              </div>
            </div>
          );
        })}

        <div
          style={{
            marginTop: 12,
            textAlign: "center",
            fontFamily: MONO,
            fontSize: 9,
            letterSpacing: "0.1em",
            color: t.muted,
            textTransform: "uppercase",
          }}
        >
          Field data · 75th percentile · 28 days
        </div>
      </div>
    </div>
  );
}
