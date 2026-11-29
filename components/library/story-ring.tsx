"use client";

// Story Ring — single file, no dependencies besides React 18+.
// Copy this file into your app as components/story-ring.tsx and render <StoryRing />.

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

function shade(a: Accent, l: number, s = a.s * 100) {
  return `hsl(${a.h} ${s}% ${l}%)`;
}

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

const STORIES = [
  { ini: "M", name: "Maya", text: "Dawn from the miradouro. Lisbon stays pink for about four minutes." },
  { ini: "L", name: "Leo", text: "Shipped the podium easing. The last 200ms finally lands." },
  { ini: "N", name: "Noor", text: "Incident 219 is quiet. Leaving the bridge up for one more hour." },
  { ini: "S", name: "Sam", text: "Frontend freeze starts tonight. No surprises, please." },
  { ini: "I", name: "Ivy", text: "iOS build 412 is on TestFlight. The new nav is in." },
];

export default function StoryRing({
  theme = "dark",
  accent = { h: 343, s: 0.73, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const on = t.dark ? "#2a0614" : "#fff";
  const [active, setActive] = useState<number | null>(null);
  const [seen, setSeen] = useState<number[]>([]);
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);

  useEffect(() => {
    if (active === null || holding) return;
    const id = window.setInterval(() => {
      setProgress((p) => Math.min(1, p + 0.02));
    }, 80);
    return () => window.clearInterval(id);
  }, [active, holding]);

  useEffect(() => {
    if (active === null || progress < 1) return;
    const id = window.setTimeout(() => {
      setSeen((cur) => (cur.includes(active) ? cur : [...cur, active]));
      setActive((i) => (i === null ? i : (i + 1) % STORIES.length));
      setProgress(0);
    }, 180);
    return () => window.clearTimeout(id);
  }, [progress, active]);

  const open = (i: number) => {
    setActive(i);
    setProgress(0);
  };

  const skip = (dir: number) => {
    if (active === null) return;
    setSeen((cur) => (cur.includes(active) ? cur : [...cur, active]));
    setActive((active + dir + STORIES.length) % STORIES.length);
    setProgress(0);
  };

  const story = active === null ? null : STORIES[active];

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(90% 40% at 50% 100%, ${t.accent}20, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <path d="M9 7.5v9l8-4.5-8-4.5z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Stories</span>
      </div>

      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 14 }}>
        {STORIES.map((s, i) => {
          const watched = seen.includes(i);
          const onAir = active === i;
          return (
            <button
              key={s.name}
              onClick={() => open(i)}
              aria-pressed={onAir}
              style={{ border: 0, background: "transparent", color: t.ink, font: "inherit", cursor: "pointer", padding: 0, width: 58 }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  margin: "0 auto",
                  borderRadius: "50%",
                  padding: 2,
                  background: watched && !onAir ? t.lineStrong : `conic-gradient(from 210deg, ${shade(accent, 74)}, ${shade(accent, 48)}, ${shade(accent, 66)})`,
                  boxShadow: onAir ? t.accentGlow : "none",
                }}
              >
                <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: t.bg, padding: 2, boxSizing: "border-box" }}>
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      borderRadius: "50%",
                      background: shade(accent, 66 - i * 6),
                      color: on,
                      display: "grid",
                      placeItems: "center",
                      fontSize: 16,
                      fontWeight: 700,
                    }}
                  >
                    {s.ini}
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 6, fontSize: 11, color: onAir ? t.ink : t.ink2 }}>{s.name}</div>
            </button>
          );
        })}
      </div>

      <div
        onPointerDown={() => active !== null && setHolding(true)}
        onPointerUp={() => setHolding(false)}
        onPointerLeave={() => setHolding(false)}
        style={{
          position: "relative",
          marginTop: 14,
          minHeight: 196,
          borderRadius: 16,
          border: `1px solid ${t.line}`,
          background: `linear-gradient(180deg, ${t.sunken} 30%, ${t.accentSoft} 100%)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: 16,
          overflow: "hidden",
        }}
      >
        {story && (
          <div style={{ position: "absolute", top: 10, left: 12, right: 12, display: "flex", gap: 3 }}>
            {STORIES.map((s, i) => (
              <span key={s.name} style={{ flex: 1, height: 2, borderRadius: 1, background: "rgba(255,255,255,0.16)", overflow: "hidden" }}>
                <span
                  style={{
                    display: "block",
                    height: "100%",
                    width: i < (active ?? 0) ? "100%" : i === active ? `${progress * 100}%` : "0%",
                    background: t.accent,
                  }}
                />
              </span>
            ))}
          </div>
        )}

        {story ? (
          <>
            <div style={{ fontSize: 11, color: t.accent, fontWeight: 650, marginBottom: 8 }}>{story.name}</div>
            <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.35, maxWidth: 260 }}>{story.text}</div>
            <div style={{ marginTop: 10, fontSize: 10, color: t.muted }}>{holding ? "Paused" : "Hold to pause"}</div>
            <button aria-label="Previous story" onClick={() => skip(-1)} style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "32%", border: 0, background: "transparent", cursor: "pointer" }} />
            <button aria-label="Next story" onClick={() => skip(1)} style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: "32%", border: 0, background: "transparent", cursor: "pointer" }} />
          </>
        ) : (
          <>
            <button
              onClick={() => open(0)}
              aria-label="Play stories"
              style={{
                width: 42,
                height: 42,
                borderRadius: "50%",
                border: 0,
                background: t.accent,
                color: on,
                cursor: "pointer",
                display: "grid",
                placeItems: "center",
                boxShadow: t.accentGlow,
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill={on} aria-hidden>
                <path d="M8 5.5v13l11-6.5-11-6.5z" />
              </svg>
            </button>
            <div style={{ marginTop: 14, fontSize: 13.5, fontWeight: 650 }}>Tap a story to watch</div>
            <div style={{ marginTop: 6, fontSize: 11, color: t.muted }}>Tap the sides to skip · hold to pause</div>
          </>
        )}
      </div>
    </div>
  );
}
