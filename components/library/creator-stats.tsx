"use client";

// Creator Stats — single file, no dependencies besides React 18+.
// Copy this file into your app as components/creator-stats.tsx and render <CreatorStats />.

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

type Metric = "views" | "likes" | "comments" | "shares";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

const METRICS: Record<Metric, { label: string; short: string; value: string; delta: string; up: boolean; bars: number[]; score: number; top: string; title: string; stat: string; when: string }> = {
  views: { label: "Views this week", short: "Views", value: "38.7k", delta: "+18.4%", up: true, bars: [32, 38, 44, 40, 58, 100, 72], score: 92, top: "Top 8% of creators", title: "Studio tour, finally", stat: "3,740 views", when: "Saturday · 10% of the week" },
  likes: { label: "Likes this week", short: "Likes", value: "4,820", delta: "+6.1%", up: true, bars: [40, 48, 36, 62, 54, 88, 70], score: 81, top: "Top 14% of creators", title: "Studio tour, finally", stat: "640 likes", when: "Saturday · 13% of the week" },
  comments: { label: "Comments this week", short: "Comm...", value: "916", delta: "+3.4%", up: true, bars: [28, 34, 50, 46, 42, 78, 64], score: 74, top: "Top 19% of creators", title: "Color pass notes", stat: "128 comments", when: "Thursday · 14% of the week" },
  shares: { label: "Shares this week", short: "Shares", value: "640", delta: "−2.1%", up: false, bars: [70, 62, 48, 40, 36, 58, 44], score: 63, top: "Top 27% of creators", title: "Desk rebuild", stat: "96 shares", when: "Monday · 15% of the week" },
};

export default function CreatorStats({
  theme = "dark",
  accent = { h: 343, s: 0.73, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [metric, setMetric] = useState<Metric>("views");
  const m = METRICS[metric];
  const peak = m.bars.indexOf(Math.max(...m.bars));
  const gauge = 2 * Math.PI * 26;
  const arc = gauge * 0.72;
  const dash = (m.score / 100) * arc;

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
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(80% 40% at 70% 40%, ${A(66, accent.s * 100, 0.1)}, transparent 60%)` }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 32, height: 32, borderRadius: "50%", background: t.accent, color: onAccent, display: "grid", placeItems: "center", fontSize: 11, fontWeight: 750 }}>JM</span>
        <div>
          <div style={{ fontSize: 13, fontWeight: 650, letterSpacing: "-0.02em" }}>@jules.makes</div>
          <div style={{ fontSize: 10, color: t.muted }}>This week · 12 posts</div>
        </div>
        <span style={{ marginLeft: "auto", height: 20, padding: "0 8px", borderRadius: 999, border: `1px solid ${A(66, accent.s * 100, 0.45)}`, color: t.accent, fontSize: 10, fontWeight: 650, display: "inline-flex", alignItems: "center" }}>Creator</span>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", gap: 2, padding: 3, borderRadius: 10, background: t.sunken, border: `1px solid ${t.line}` }}>
        {(Object.keys(METRICS) as Metric[]).map((key) => {
          const on = key === metric;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setMetric(key)}
              aria-pressed={on}
              style={{
                flex: 1,
                height: 24,
                border: 0,
                borderRadius: 7,
                background: on ? t.raised : "transparent",
                color: on ? t.ink : t.muted,
                font: "inherit",
                fontSize: 10,
                fontWeight: on ? 650 : 500,
                cursor: "pointer",
                boxShadow: on ? `0 1px 0 ${t.lineStrong}` : "none",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 4,
              }}
            >
              <span style={{ width: 5, height: 5, borderRadius: "50%", background: on ? t.accent : t.muted }} />
              {METRICS[key].short}
            </button>
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 14, fontSize: 11, color: t.ink2 }}>{m.label}</div>
      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 2 }}>
        <span style={{ fontSize: 30, fontWeight: 620, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{m.value}</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: 11, color: m.up ? t.ok : t.bad, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden style={{ transform: m.up ? "none" : "scaleY(-1)" }}><path d="M5 15 12 7l7 8" /><path d="M12 7v12" /></svg>
          {m.delta}
        </span>
        <span style={{ fontSize: 10.5, color: t.muted }}>vs last week</span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "flex-end", gap: 8, height: 92, marginTop: 12 }}>
        {m.bars.map((v, i) => {
          const hot = i === peak;
          return (
            <div key={DAYS[i] + i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, height: "100%", justifyContent: "flex-end" }}>
              <div
                style={{
                  width: "70%",
                  height: `${v}%`,
                  borderRadius: 4,
                  background: hot ? t.accent : t.dark ? "#3a3a3a" : "#d9d9d6",
                  boxShadow: hot ? `0 0 14px ${A(62, accent.s * 100, 0.55)}` : "none",
                }}
              />
            </div>
          );
        })}
      </div>
      <div style={{ position: "relative", height: 6, marginTop: 6, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 5px)`, opacity: 0.7 }} />
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 4, fontFamily: MONO, fontSize: 9, color: t.muted }}>
        {DAYS.map((d, i) => <span key={d + i} style={{ flex: 1, textAlign: "center", color: i === peak ? t.ink : t.muted }}>{d}</span>)}
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1.35fr", gap: 8, marginTop: 12 }}>
        <div style={{ borderRadius: 12, border: `1px solid ${t.line}`, background: t.sunken, padding: "8px 8px 10px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <svg width="78" height="58" viewBox="0 0 78 58" aria-hidden>
            <circle cx="39" cy="34" r="26" fill="none" stroke={t.raised} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${arc} ${gauge}`} transform="rotate(140 39 34)" />
            <circle cx="39" cy="34" r="26" fill="none" stroke={t.accent} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${dash} ${gauge}`} transform="rotate(140 39 34)" style={{ filter: `drop-shadow(0 0 4px ${A(62, accent.s * 100, 0.6)})` }} />
          </svg>
          <div style={{ marginTop: -28, fontSize: 20, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>{m.score}</div>
          <div style={{ marginTop: 8, fontSize: 9.5, color: t.muted, textAlign: "center" }}>{m.top}</div>
        </div>
        <div style={{ borderRadius: 12, border: `1px solid ${t.line}`, background: t.sunken, padding: 10 }}>
          <div style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.12em", color: t.muted }}>TOP POST</div>
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <span style={{ width: 36, height: 36, borderRadius: 8, background: `linear-gradient(160deg, ${A(70)}, ${A(42)})`, flex: "0 0 auto" }} />
            <div>
              <div style={{ fontSize: 12, fontWeight: 650 }}>{m.title}</div>
              <div style={{ fontSize: 10, color: t.accent, marginTop: 2 }}>{m.stat}</div>
              <div style={{ fontSize: 10, color: t.muted, marginTop: 2 }}>{m.when}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
