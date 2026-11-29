"use client";

// Usage Meters — single file, no dependencies besides React 18+.
// Copy this file into your app as components/usage-meters.tsx and render <UsageMeters />.

type Accent = { h: number; s: number; v: number };

function kit(theme: "light" | "dark", a: Accent) {
  const A = (l: number, s = a.s * 100) => `hsl(${a.h} ${s}% ${l}%)`;
  const dark = theme === "dark";
  return {
    dark,
    A,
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

const METERS = [
  { label: "Seats", used: 18, cap: 25, unit: "", icon: "users" },
  { label: "Storage", used: 611, cap: 1000, unit: " GB", icon: "db" },
  { label: "API calls", used: 82450, cap: 100000, unit: "", icon: "code" },
] as const;

function Icon({ kind, color }: { kind: string; color: string }) {
  const p = {
    width: 11,
    height: 11,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (kind === "users")
    return (
      <svg {...p}>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20c.6-3.5 3-5.5 6.5-5.5s5.900 2 6.500 5.500" />
        <path d="M16 4.600a3.500 3.500 0 010 6.800M18 14.800c2 .6 3.200 2.400 3.500 5.200" />
      </svg>
    );
  if (kind === "db")
    return (
      <svg {...p}>
        <rect x="3" y="4" width="18" height="6" rx="1.500" />
        <rect x="3" y="14" width="18" height="6" rx="1.500" />
        <path d="M7 7h.01M7 17h.01" />
      </svg>
    );
  return (
    <svg {...p}>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M10 8c-1.500 0-1.500 1-1.500 2.500S8 12 7 12c1 0 1.500.5 1.500 1.500S8.500 16 10 16M14 8c1.500 0 1.500 1 1.500 2.500S16 12 17 12c-1 0-1.500.5-1.500 1.500S15.500 16 14 16" />
    </svg>
  );
}

export default function UsageMeters({
  theme = "dark",
  accent = { h: 39, s: 0.76, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  // Healthy meters use the complementary hue so the accent can mark the one at risk.
  const cool = (l: number) => `hsl(${(accent.h + 180) % 360} ${accent.s * 100 - 6}% ${l}%)`;
  const nearLimit = METERS.filter((m) => m.used / (m.cap || 1) >= 0.8).length;

  return (
    <div
      style={{
        width: 352,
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
            background: `radial-gradient(120% 60% at 50% 120%, ${t.accent}1c, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={cool(t.dark ? 62 : 46)} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M4 17a8 8 0 1116 0" />
          <path d="M12 17l4-5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Plan usage</span>
        <span
          style={{
            marginLeft: "auto",
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            padding: "3px 8px",
            borderRadius: 8,
            fontSize: 9.5,
            fontWeight: 600,
            color: t.accent,
            background: t.accentSoft,
            border: `1px solid ${t.accent}44`,
          }}
        >
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 3l10 18H2z" />
            <path d="M12 10v5M12 18h.01" />
          </svg>
          {nearLimit} near limit
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 12 }}>
        {METERS.map((m, i) => {
          const pct = Math.round((m.used / (m.cap || 1)) * 100);
          const hot = pct >= 80;
          const col = hot ? t.accent : cool(t.dark ? 62 : 46);
          const colDim = hot ? t.A(t.dark ? 48 : 58) : cool(t.dark ? 46 : 58);
          return (
            <div
              key={m.label}
              style={{
                padding: "11px 0 12px",
                borderTop: i === 0 ? "none" : `1px solid ${t.line}`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Icon kind={m.icon} color={hot ? t.accent : t.muted} />
                <span style={{ fontSize: 10.5, color: t.ink2 }}>{m.label}</span>
                {hot && (
                  <span
                    style={{
                      marginLeft: "auto",
                      fontFamily: MONO,
                      fontSize: 8.5,
                      letterSpacing: "0.1em",
                      fontWeight: 700,
                      color: t.accent,
                    }}
                  >
                    NEAR LIMIT
                  </span>
                )}
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 5 }}>
                <span
                  style={{
                    fontSize: 24,
                    fontWeight: 600,
                    letterSpacing: "-0.03em",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {m.used.toLocaleString()}
                </span>
                <span style={{ fontSize: 10.5, color: t.muted, fontFamily: MONO }}>
                  / {m.cap.toLocaleString()}
                  {m.unit}
                </span>
                <span
                  style={{
                    marginLeft: "auto",
                    fontFamily: MONO,
                    fontSize: 10,
                    fontWeight: 600,
                    fontVariantNumeric: "tabular-nums",
                    color: hot ? t.accent : t.ink2,
                  }}
                >
                  {pct}%
                </span>
              </div>
              <div style={{ position: "relative", height: 6, marginTop: 9 }}>
                {/* tick remainder */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1.500px, transparent 1.500px 5px)`,
                    opacity: 0.9,
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: `${Math.min(100, pct)}%`,
                    borderRadius: 4,
                    background: `linear-gradient(90deg, ${colDim}, ${col})`,
                    boxShadow: hot ? t.accentGlow : "none",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
