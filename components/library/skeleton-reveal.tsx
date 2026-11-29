"use client";

// Skeleton Reveal — single file, no dependencies besides React 18+.
// Copy this file into your app as components/skeleton-reveal.tsx and render <SkeletonReveal />.

import { useEffect, useState, type CSSProperties } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

type Row = { name: string; role: string; hue: number; amount: string };

const ROWS: Row[] = [
  { name: "Mara Reyes", role: "Design lead", hue: 205, amount: "$4,820" },
  { name: "Ken Okafor", role: "Engineering", hue: 152, amount: "$3,115" },
  { name: "Ada Lim", role: "Growth", hue: 38, amount: "$2,640" },
];

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

export default function SkeletonReveal({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [loaded, setLoaded] = useState(false);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    setLoaded(false);
    const id = setTimeout(() => setLoaded(true), 2000);
    return () => clearTimeout(id);
  }, [cycle]);

  const bar = (w: number | string, h: number, r = 5): CSSProperties => ({
    width: w,
    height: h,
    borderRadius: r,
    backgroundImage: `linear-gradient(90deg, ${t.panel} 0%, ${t.line} 50%, ${t.panel} 100%)`,
    backgroundSize: "200% 100%",
    animation: "srshimmer 1.3s linear infinite",
  });

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        {loaded ? <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em", animation: "srfade 0.35s ease" }}>Top earners</div> : <div style={bar(96, 14)} />}
        <button
          onClick={() => setCycle((c) => c + 1)}
          aria-label="Reload"
          style={{ marginLeft: "auto", border: `1px solid ${t.line}`, background: "transparent", color: t.muted, borderRadius: 6, padding: "2px 8px", fontSize: 10, fontFamily: MONO, cursor: "pointer" }}
        >
          reload
        </button>
      </div>

      <div style={{ marginTop: 14, display: "grid", gap: 12 }}>
        {ROWS.map((r, i) => (
          <div key={r.name} style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 34 }}>
            {loaded ? (
              <div style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", animation: `srfade 0.4s ease ${i * 90}ms both` }}>
                <span
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 999,
                    background: `hsl(${r.hue} 52% 52%)`,
                    color: "#fff",
                    display: "grid",
                    placeItems: "center",
                    fontSize: 11,
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {initials(r.name)}
                </span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 580 }}>{r.name}</div>
                  <div style={{ fontSize: 10.5, color: t.muted }}>{r.role}</div>
                </div>
                <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 12, fontVariantNumeric: "tabular-nums", color: t.ink }}>{r.amount}</span>
              </div>
            ) : (
              <>
                <div style={{ ...bar(32, 32, 999), flexShrink: 0 }} />
                <div style={{ display: "grid", gap: 6 }}>
                  <div style={bar(96 - i * 8, 10)} />
                  <div style={bar(62, 8)} />
                </div>
                <div style={{ ...bar(46, 12), marginLeft: "auto" }} />
              </>
            )}
          </div>
        ))}
      </div>

      <div style={{ marginTop: 14, paddingTop: 10, borderTop: `1px solid ${t.line}`, display: "flex", fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
        <span>{loaded ? "loaded in 2.0s" : "fetching…"}</span>
        <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 6, color: loaded ? t.ok : t.warn }}>
          <span style={{ width: 6, height: 6, borderRadius: 999, background: "currentColor" }} />
          {loaded ? "ready" : "loading"}
        </span>
      </div>
      <style>{`@keyframes srshimmer{from{background-position:200% 0}to{background-position:-200% 0}}@keyframes srfade{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
