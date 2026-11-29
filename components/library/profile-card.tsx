"use client";

// Profile Card — single file, no dependencies besides React 18+.
// Copy this file into your app as components/profile-card.tsx and render <ProfileCard />.

import { useState } from "react";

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

export default function ProfileCard({
  theme = "dark",
  accent = { h: 343, s: 0.72, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = t.A;
  const [following, setFollowing] = useState(false);
  const followers = 12480 + (following ? 1 : 0);
  const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));

  const stats = [
    { label: "Posts", value: "264" },
    { label: "Followers", value: fmt(followers) },
    { label: "Following", value: "318" },
  ];

  return (
    <div
      style={{
        width: 352,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 12,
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
      {/* cover */}
      <div
        style={{
          height: 74,
          borderRadius: 12,
          background: `linear-gradient(120deg, ${A(t.dark ? 40 : 62)}, ${A(t.dark ? 20 : 84, 55)})`,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `radial-gradient(rgba(255,255,255,0.28) 1px, transparent 1.2px)`,
            backgroundSize: "9px 9px",
            maskImage: "linear-gradient(180deg, transparent, #000)",
            WebkitMaskImage: "linear-gradient(180deg, transparent, #000)",
          }}
        />
      </div>

      {/* avatar row */}
      <div style={{ display: "flex", alignItems: "flex-end", marginTop: -26, padding: "0 8px", position: "relative" }}>
        <div style={{ position: "relative" }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: t.accent,
              color: t.dark ? "#0a0a0a" : "#fff",
              display: "grid",
              placeItems: "center",
              fontSize: 19,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              border: `3px solid ${t.bg}`,
              boxSizing: "border-box",
              boxShadow: t.accentGlow,
            }}
          >
            MC
          </div>
          <span
            aria-label="Online"
            style={{
              position: "absolute",
              right: 1,
              bottom: 2,
              width: 11,
              height: 11,
              borderRadius: "50%",
              background: t.ok,
              border: `2px solid ${t.bg}`,
              boxSizing: "border-box",
            }}
          />
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 6, paddingBottom: 2 }}>
          <button
            aria-label="Message"
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              border: `1px solid ${t.line}`,
              background: t.raised,
              color: t.ink2,
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
              padding: 0,
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
            </svg>
          </button>
          <button
            onClick={() => setFollowing((f) => !f)}
            aria-pressed={following}
            style={{
              height: 30,
              padding: "0 14px",
              borderRadius: 8,
              border: following ? `1px solid ${t.lineStrong}` : 0,
              background: following ? t.raised : t.accent,
              color: following ? t.ink : t.dark ? "#0a0a0a" : "#fff",
              boxShadow: following ? "none" : t.accentGlow,
              font: "inherit",
              fontSize: 11,
              fontWeight: 600,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            {!following && (
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
                <path d="M12 5v14M5 12h14" />
              </svg>
            )}
            {following ? "Following" : "Follow"}
          </button>
        </div>
      </div>

      {/* identity */}
      <div style={{ padding: "8px 8px 0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.02em" }}>Maya Chen</span>
          <svg width="13" height="13" viewBox="0 0 24 24" aria-label="Verified">
            <path d="M12 2l2.4 2 3.1-.2.9 3 2.7 1.6-1 3 1 3-2.7 1.6-.9 3-3.1-.2L12 22l-2.4-2-3.1.2-.9-3L2.9 15.6l1-3-1-3 2.7-1.6.9-3 3.1.2z" fill={t.accent} />
            <path d="M8.5 12l2.5 2.5 4.5-5" fill="none" stroke={t.dark ? "#0a0a0a" : "#fff"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div style={{ fontSize: 10, color: t.muted, marginTop: 3, fontFamily: MONO }}>
          @mayachen <span style={{ color: t.ok }}>· Online</span>
        </div>
        <p style={{ fontSize: 11, lineHeight: 1.5, color: t.ink2, margin: "8px 0 0" }}>
          Product designer at Oversight. Making dashboards feel alive.
        </p>
      </div>

      {/* stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          margin: "12px 8px 0",
          padding: "10px 0",
          borderTop: `1px solid ${t.line}`,
          borderBottom: `1px solid ${t.line}`,
        }}
      >
        {stats.map((s, i) => (
          <div key={s.label} style={{ textAlign: "center", borderLeft: i === 0 ? "none" : `1px solid ${t.line}` }}>
            <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: "-0.03em", fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
              {s.value}
            </div>
            <div style={{ fontSize: 8.5, color: t.muted, fontFamily: MONO, letterSpacing: "0.1em", textTransform: "uppercase", marginTop: 2 }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* followed by */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 8px 2px", fontSize: 10, color: t.ink2 }}>
        <div style={{ display: "flex" }}>
          {["LP", "NH"].map((x, i) => (
            <div
              key={x}
              style={{
                width: 20,
                height: 20,
                borderRadius: "50%",
                background: A(t.dark ? 62 : 52, 60 - i * 10),
                color: t.dark ? "#0a0a0a" : "#fff",
                display: "grid",
                placeItems: "center",
                fontSize: 7.5,
                fontWeight: 700,
                border: `2px solid ${t.bg}`,
                boxSizing: "border-box",
                marginLeft: i === 0 ? 0 : -6,
              }}
            >
              {x}
            </div>
          ))}
        </div>
        <span>
          Followed by <b style={{ color: t.ink, fontWeight: 600 }}>Leo, Noor</b> and 14 others
        </span>
      </div>
    </div>
  );
}
