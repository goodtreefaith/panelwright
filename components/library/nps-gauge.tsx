"use client";

// NPS Gauge — single file, no dependencies besides React 18+.
// Copy this file into your app as components/nps-gauge.tsx and render <NpsGauge />.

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

const PROMOTERS = 612;
const PASSIVES = 248;
const DETRACTORS = 164;
const RESPONSES = PROMOTERS + PASSIVES + DETRACTORS;
const NPS = Math.round(((PROMOTERS - DETRACTORS) / RESPONSES) * 100);

export default function NpsGauge({
  theme = "dark",
  accent = { h: 344, s: 0.72, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const ticks = 42;
  const cx = 160;
  const cy = 138;
  const r0 = 92;
  const r1 = 108;
  const scoreT = (NPS + 100) / 200;
  const needle = Math.PI - scoreT * Math.PI;
  const nx = cx + Math.cos(needle) * 78;
  const ny = cy - Math.sin(needle) * 78;
  const bands = [
    { label: "Promoters", value: PROMOTERS, dot: t.accent },
    { label: "Passives", value: PASSIVES, dot: t.ink2 },
    { label: "Detractors", value: DETRACTORS, dot: t.bad },
  ];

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
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(80% 50% at 50% 100%, ${t.accent}28, transparent 62%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
            <path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Net Promoter Score</span>
          <span
            style={{
              marginLeft: "auto",
              fontSize: 10,
              fontWeight: 650,
              color: t.accent,
              background: t.accentSoft,
              border: `1px solid ${t.accent}55`,
              borderRadius: 999,
              padding: "3px 8px",
            }}
          >
            Great
          </span>
        </div>

        <div style={{ position: "relative", height: 168, marginTop: 4 }}>
          <svg viewBox="0 0 320 168" width="100%" height="168" role="img" aria-label={`NPS plus ${NPS}`}>
            {Array.from({ length: ticks }, (_, i) => {
              const u = i / (ticks - 1);
              const ang = Math.PI - u * Math.PI;
              const lit = u <= scoreT;
              const x1 = cx + Math.cos(ang) * r0;
              const y1 = cy - Math.sin(ang) * r0;
              const x2 = cx + Math.cos(ang) * r1;
              const y2 = cy - Math.sin(ang) * r1;
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={t.accent}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity={lit ? 0.95 : 0.28}
                />
              );
            })}
            <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={t.ink} strokeWidth="2" strokeLinecap="round" />
            <circle cx={nx} cy={ny} r="4.5" fill={t.ink} />
            <circle cx={cx} cy={cy} r="3" fill={t.ink2} />
            <text x={cx - 108} y={cy + 14} textAnchor="middle" fontSize="9" fill={t.muted} fontFamily={MONO}>
              −100
            </text>
            <text x={cx + 108} y={cy + 14} textAnchor="middle" fontSize="9" fill={t.muted} fontFamily={MONO}>
              +100
            </text>
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, top: 78, textAlign: "center", pointerEvents: "none" }}>
            <div style={{ fontSize: 36, fontWeight: 640, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>
              {NPS >= 0 ? "+" : ""}
              {NPS}
            </div>
            <div style={{ marginTop: 2, fontSize: 11, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
              {RESPONSES.toLocaleString()} responses
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 4 }}>
          {bands.map((band) => (
            <div key={band.label} style={{ borderRadius: 10, border: `1px solid ${t.line}`, background: t.dark ? "rgba(255,255,255,0.03)" : t.sunken, padding: "8px 8px 7px", textAlign: "center" }}>
              <div style={{ fontSize: 16, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>{band.value.toLocaleString()}</div>
              <div style={{ marginTop: 3, display: "flex", alignItems: "center", justifyContent: "center", gap: 5, fontSize: 10.5, color: t.ink2 }}>
                <span style={{ width: 6, height: 6, borderRadius: 999, background: band.dot }} />
                {band.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
