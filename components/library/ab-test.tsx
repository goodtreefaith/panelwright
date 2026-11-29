"use client";

// A/B Test — single file, no dependencies besides React 18+.
// Copy this file into your app as components/ab-test.tsx and render <AbTest />.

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

const SCALE = 10;

function RulerBar({
  pct,
  color,
  glow,
  ticks,
  marker,
}: {
  pct: number;
  color: string;
  glow?: string;
  ticks: string;
  marker?: string;
}) {
  const width = `${Math.max(0, Math.min(100, pct))}%`;
  return (
    <div style={{ position: "relative", height: marker ? 8 : 10, marginTop: 6 }}>
      <div
        aria-hidden
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: marker ? 2 : 3,
          height: marker ? 4 : 4,
          backgroundImage: `repeating-linear-gradient(90deg, ${ticks} 0 1px, transparent 1px 5px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          height: "100%",
          width,
          borderRadius: 4,
          background: color,
          boxShadow: glow ?? "none",
        }}
      />
      {marker && (
        <div
          style={{
            position: "absolute",
            left: width,
            top: -3,
            width: 2,
            height: 14,
            borderRadius: 1,
            background: marker,
            transform: "translateX(-1px)",
          }}
        />
      )}
    </div>
  );
}

export default function AbTest({
  theme = "dark",
  accent = { h: 257, s: 0.59, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const arms = [
    {
      key: "A",
      name: "Control",
      rate: 5.1,
      detail: "100 of 1,961 converted",
      hot: false,
    },
    {
      key: "B",
      name: "Variant",
      rate: 6.46,
      detail: "126 of 1,949 converted",
      hot: true,
    },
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
            background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 55%), radial-gradient(80% 50% at 50% 120%, ${t.accent}22, transparent 62%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M9 3h6" />
            <path d="M10 3v6.2L5.2 19.2A2 2 0 0 0 7 22h10a2 2 0 0 0 1.8-2.8L14 9.2V3" />
            <path d="M8.2 14h7.6" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>New pricing page</span>
          <span
            style={{
              marginLeft: "auto",
              fontSize: 10,
              fontWeight: 600,
              color: t.accent,
              background: t.accentSoft,
              border: `1px solid ${t.accent}55`,
              borderRadius: 999,
              padding: "3px 8px",
            }}
          >
            Running
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 14 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
            +26.5%
          </span>
          <span style={{ fontSize: 12, color: t.ink2 }}>uplift for B</span>
        </div>
        <div style={{ marginTop: 3, fontSize: 11, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          3,910 of 12,000 visitors
        </div>

        <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 13 }}>
          {arms.map((arm) => (
            <div key={arm.key}>
              <div style={{ display: "flex", alignItems: "baseline" }}>
                <span style={{ fontFamily: MONO, fontSize: 11, color: arm.hot ? t.accent : t.muted, width: 16 }}>
                  {arm.key}
                </span>
                <span style={{ fontSize: 12.5, fontWeight: arm.hot ? 600 : 500 }}>{arm.name}</span>
                <span
                  style={{
                    marginLeft: "auto",
                    fontFamily: MONO,
                    fontSize: 13,
                    fontWeight: 600,
                    fontVariantNumeric: "tabular-nums",
                    color: arm.hot ? t.ink : t.ink2,
                  }}
                >
                  {arm.rate.toFixed(2)}%
                </span>
              </div>
              <RulerBar
                pct={(arm.rate / SCALE) * 100}
                color={arm.hot ? t.accent : t.dark ? "rgba(255,255,255,0.28)" : "rgba(0,0,0,0.28)"}
                glow={arm.hot ? t.accentGlow : undefined}
                ticks={t.lineStrong}
              />
              <div style={{ marginTop: 4, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                {arm.detail}
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 16 }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
            <span style={{ fontSize: 12, color: t.ink2 }}>Confidence</span>
            <span style={{ fontFamily: MONO, fontSize: 13, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
              93.3%
            </span>
          </div>
          <RulerBar pct={93.3} color={t.accent} glow={t.accentGlow} ticks={t.lineStrong} marker={t.ink} />
        </div>

        <div
          style={{
            marginTop: 14,
            borderRadius: 10,
            background: t.dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.035)",
            border: `1px solid ${t.line}`,
            textAlign: "center",
            padding: "9px 10px",
            fontSize: 11.5,
            color: t.ink2,
          }}
        >
          Not significant yet, keep running
        </div>
      </div>
    </div>
  );
}
