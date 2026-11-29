"use client";

// Live Visitors — single file, no dependencies besides React 18+.
// Copy this file into your app as components/live-visitors.tsx and render <LiveVisitors />.

import { useEffect, useState, type ReactNode } from "react";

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
    accentGlow: `0 0 20px hsl(${a.h} ${a.s * 100}% 62% / 0.33)`,
    tint: (alpha: number, l = dark ? 66 : 46) => `hsl(${a.h} ${a.s * 100}% ${l}% / ${alpha})`,
    ok: dark ? "#3ddc97" : "#12855a",
    warn: dark ? "#f0b354" : "#a86a10",
    bad: dark ? "#f2705f" : "#bf4132",
  };
}
type Kit = ReturnType<typeof kit>;

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

function Card({ t, w = 352, children }: { t: Kit; w?: number; children: ReactNode }) {
  return (
    <div
      style={{
        width: w,
        background: t.dark
          ? `radial-gradient(120% 80% at 50% -20%, ${t.tint(0.08)}, transparent 60%), radial-gradient(110% 45% at 50% 125%, ${t.tint(0.1)}, transparent 70%), ${t.bg}`
          : t.bg,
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
      {children}
    </div>
  );
}

function Head({ t, icon, title, right }: { t: Kit; icon: ReactNode; title: string; right?: ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {icon}
      </svg>
      <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>{title}</span>
      {right && <div style={{ marginLeft: "auto" }}>{right}</div>}
    </div>
  );
}

const SEED = [
  1121, 1134, 1152, 1169, 1177, 1166, 1148, 1131, 1119, 1110, 1112, 1108, 1117, 1129, 1141, 1138, 1127, 1109, 1092, 1071, 1054, 1038, 1043, 1031, 1020, 1034, 1049, 1071, 1088, 1099,
  1112, 1121, 1118, 1102, 1094, 1090, 1107, 1124, 1151, 1198,
];

const BARS = 40;

export default function LiveVisitors({
  theme = "dark",
  accent = { h: 193, s: 0.73, v: 0.92 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [hist, setHist] = useState<number[]>(SEED);
  const [paused, setPaused] = useState(false);
  const [peakIdx, setPeakIdx] = useState<number | null>(null);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setHist((h) => {
        const last = h[h.length - 1];
        const next = Math.max(900, Math.min(1320, Math.round(last + (Math.random() - 0.48) * 36)));
        return [...h.slice(1), next];
      });
    }, 1000);
    return () => clearInterval(id);
  }, [paused]);

  const now = hist[hist.length - 1];
  const prev = hist[hist.length - 2];
  const diff = now - prev;
  const max = Math.max(...hist);
  const min = Math.min(...hist);
  const avg = Math.round(hist.reduce((a, b) => a + b, 0) / (hist.length || 1));
  const span = max - min || 1;
  const active = peakIdx ?? hist.length - 1;

  const split = [
    { k: "Mobile", v: 58 },
    { k: "Desktop", v: 37 },
    { k: "Tablet", v: 5 },
  ];

  return (
    <Card t={t} w={340}>
      <Head
        t={t}
        icon={
          <>
            <circle cx="9" cy="8" r="3.2" />
            <path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 5.2a3.2 3.2 0 0 1 0 5.6M18.5 14.8c1.6.8 2.5 2.5 2.5 5.2" />
          </>
        }
        title="Live on site"
        right={
          <button
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Resume live updates" : "Pause live updates"}
            aria-pressed={paused}
            style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              border: `1px solid ${t.line}`,
              background: t.raised,
              boxShadow: `0 1px 0 ${t.lineStrong}`,
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
              color: t.ink,
              padding: 0,
            }}
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              {paused ? <path d="M7 4.5v15l12-7.5z" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}
            </svg>
          </button>
        }
      />

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 14 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
          {(peakIdx === null ? now : hist[active]).toLocaleString()}
        </span>
        <span style={{ fontFamily: MONO, fontSize: 10.5, fontWeight: 600, color: diff >= 0 ? t.ok : t.bad, fontVariantNumeric: "tabular-nums" }}>
          {diff >= 0 ? "+" : ""}
          {diff}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, fontSize: 10.5, color: t.muted }}>
        <span style={{ width: 6, height: 6, borderRadius: 3, background: t.accent, boxShadow: paused ? "none" : t.accentGlow, opacity: paused ? 0.4 : 1 }} />
        <span>
          Peak <span style={{ fontVariantNumeric: "tabular-nums", color: t.ink2 }}>{max.toLocaleString()}</span> in the last {hist.length}s
        </span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", color: paused ? t.warn : t.muted }}>{paused ? "Paused" : "Live"}</span>
      </div>

      <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 64, marginTop: 14, WebkitMaskImage: "linear-gradient(90deg, transparent 0, #000 12%, #000 100%)", maskImage: "linear-gradient(90deg, transparent 0, #000 12%, #000 100%)" }}>
        {hist.slice(-BARS).map((v, i, arr) => {
          const h = 10 + ((v - min) / span) * 54;
          const last = i === arr.length - 1;
          const sel = i === active;
          return (
            <div
              key={i}
              onMouseEnter={() => setPeakIdx(i)}
              onMouseLeave={() => setPeakIdx(null)}
              style={{ flex: 1, height: "100%", display: "flex", alignItems: "flex-end", cursor: "default" }}
            >
              <div
                style={{
                  width: "100%",
                  height: h,
                  borderRadius: 2,
                  background: t.accent,
                  opacity: last || sel ? 1 : 0.18 + (i / arr.length) * 0.27,
                  boxShadow: last || sel ? t.accentGlow : "none",
                  transition: "height .35s ease",
                }}
              />
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", color: t.muted }}>
        <span>{hist.length}s ago</span>
        <span>Now</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 11, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontFamily: MONO, fontSize: 9.5, color: t.muted }}>
        {split.map((s) => (
          <span key={s.k}>
            {s.k} <b style={{ color: t.ink, fontWeight: 600 }}>{s.v}%</b>
          </span>
        ))}
        <span style={{ marginLeft: "auto" }}>
          Avg <b style={{ color: t.ink, fontWeight: 600 }}>{avg.toLocaleString()}</b>
        </span>
      </div>
    </Card>
  );
}
