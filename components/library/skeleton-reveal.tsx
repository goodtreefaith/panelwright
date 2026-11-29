"use client";

// Skeleton Reveal — single file, no dependencies besides React 18+.
// Copy this file into your app as components/skeleton-reveal.tsx and render <SkeletonReveal />.

import { useEffect, useState } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

const POSTS = [
  { title: "Shipping the calm dashboard", meta: "Product · 6 min" },
  { title: "How we measure activation", meta: "Data · 4 min" },
  { title: "A quieter notification model", meta: "Design · 5 min" },
];

export default function SkeletonReveal({
  theme = "dark",
  accent = { h: 194, s: 0.75, v: 0.77 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [slow, setSlow] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!loading) return;
    const id = window.setTimeout(() => setLoading(false), slow ? 4200 : 1600);
    return () => window.clearTimeout(id);
  }, [loading, slow, tick]);

  const reload = () => {
    setLoading(true);
    setTick((n) => n + 1);
  };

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
      <style>{`@keyframes skel-shimmer { from { transform: translateX(-60%); } to { transform: translateX(220%); } } @keyframes skel-spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 16, height: 16, borderRadius: 4, background: t.accent, display: "grid", placeItems: "center" }}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={t.dark ? "#141414" : "#fff"} strokeWidth="2.4" aria-hidden><path d="M6 4h12v16H6zM9 8h6M9 12h6M9 16h4" /></svg>
        </span>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Latest from the blog</span>
        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: t.ink2 }}>
          <button type="button" aria-pressed={slow} aria-label="Slow network" onClick={() => setSlow((v) => !v)} style={{ width: 28, height: 16, borderRadius: 99, border: 0, padding: 2, background: slow ? t.accent : t.raised, cursor: "pointer", boxShadow: slow ? "none" : `inset 0 0 0 1px ${t.line}` }}>
            <span style={{ display: "block", width: 12, height: 12, borderRadius: 99, background: "#fff", transform: slow ? "translateX(12px)" : "none" }} />
          </button>
          Slow network
        </span>
        <button type="button" onClick={reload} style={{ display: "flex", alignItems: "center", gap: 4, borderRadius: 99, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, font: "inherit", fontSize: 10.5, padding: "3px 8px", cursor: "pointer" }}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: loading ? "skel-spin .8s linear infinite" : "none" }} aria-hidden><path d="M20 12a8 8 0 1 1-2.2-5.5" /><path d="M20 4v5h-5" /></svg>
          {loading ? "Loading" : "Reload"}
        </button>
      </div>

      <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
        {(loading ? [0, 1, 2] : POSTS.map((_, i) => i)).map((i) =>
          loading ? (
            <div key={i} style={{ display: "flex", gap: 10 }}>
              <Bone t={t} w={46} h={46} radius={8} />
              <div style={{ flex: 1, display: "grid", gap: 6, alignContent: "center" }}>
                <Bone t={t} w={i === 1 ? "78%" : "92%"} h={8} radius={4} />
                <Bone t={t} w={i === 2 ? "60%" : "70%"} h={8} radius={4} />
                <Bone t={t} w="40%" h={8} radius={4} />
              </div>
            </div>
          ) : (
            <div key={POSTS[i].title} style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <span style={{ width: 46, height: 46, borderRadius: 8, background: t.accentSoft, flex: "none" }} />
              <span>
                <span style={{ display: "block", fontSize: 12.5, fontWeight: 640 }}>{POSTS[i].title}</span>
                <span style={{ display: "block", marginTop: 3, fontSize: 11, color: t.muted }}>{POSTS[i].meta}</span>
              </span>
            </div>
          ),
        )}
      </div>
      <div style={{ marginTop: 12, fontSize: 10.5, color: t.muted }}>{loading ? "Loading…" : "3 posts"}</div>
    </div>
  );
}

function Bone({ t, w, h, radius }: { t: ReturnType<typeof kit>; w: number | string; h: number; radius: number }) {
  return (
    <span style={{ position: "relative", overflow: "hidden", width: w, height: h, borderRadius: radius, background: t.raised, flex: "none" }}>
      <span aria-hidden style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 3px)`, opacity: 0.85 }} />
      <span aria-hidden style={{ position: "absolute", top: 0, bottom: 0, width: "30%", background: `linear-gradient(90deg, transparent, ${t.dark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.7)"}, transparent)`, animation: "skel-shimmer 1.4s linear infinite" }} />
    </span>
  );
}
