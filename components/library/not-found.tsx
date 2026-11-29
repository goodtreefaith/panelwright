"use client";

// Not Found — single file, no dependencies besides React 18+.
// Copy this file into your app as components/not-found.tsx and render <NotFound />.

import { useState, type ReactNode } from "react";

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
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const PAGES = [
  { path: "/dashboard/revenue", title: "Revenue" },
  { path: "/dashboard/billing", title: "Billing" },
  { path: "/settings/team", title: "Team" },
  { path: "/customers", title: "Customers" },
];
const BROKEN = "/dashbaord/revenue";
const MEANT = "/dashboard/revenue";

function Ico({ c, size = 14, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

export default function NotFound({
  theme = "dark",
  accent = { h: 191, s: 0.78, v: 0.93 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [focus, setFocus] = useState(false);
  const onAccent = t.dark ? "#062028" : "#ffffff";
  const hits = PAGES.filter((p) => q.trim() === "" ? focus : `${p.title} ${p.path}`.toLowerCase().includes(q.trim().toLowerCase()));

  const page = open === "/" ? { path: "/", title: "Home" } : PAGES.find((p) => p.path === open) ?? null;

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
          ? "inset 0 1px 0 rgba(255,255,255,0.05), 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "inset 0 1px 0 rgba(255,255,255,0.9), 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(70% 40% at 50% 18%, hsl(${accent.h} ${accent.s * 100}% 55% / 0.16), transparent 60%)` }} />}
      <div style={{ position: "relative" }}>
        {page ? (
          <div style={{ padding: "18px 4px 8px", textAlign: "center" }}>
            <div style={{ fontFamily: MONO, fontSize: 10, letterSpacing: "0.12em", color: t.accent }}>{page.path}</div>
            <div style={{ marginTop: 6, fontSize: 20, fontWeight: 720, letterSpacing: "-0.03em" }}>{page.title}</div>
            <div style={{ marginTop: 4, fontSize: 12.5, color: t.ink2 }}>This page is here. The typo was the only missing piece.</div>
            <button onClick={() => setOpen(null)} style={{ marginTop: 14, height: 36, padding: "0 14px", borderRadius: 999, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, font: "inherit", fontSize: 12.5, cursor: "pointer" }}>
              ← Back to the 404
            </button>
          </div>
        ) : (
          <>
            <div style={{ position: "relative", height: 118, display: "grid", placeItems: "center" }}>
              <div aria-hidden style={{ position: "absolute", fontSize: 92, fontWeight: 760, letterSpacing: "-0.06em", color: t.ink, opacity: t.dark ? 0.07 : 0.06, lineHeight: 1 }}>404</div>
              {[{ x: 28, y: 22 }, { x: 300, y: 30 }, { x: 54, y: 78 }, { x: 270, y: 70 }, { x: 180, y: 18 }].map((p) => (
                <span key={`${p.x}-${p.y}`} style={{ position: "absolute", left: p.x > 200 ? undefined : p.x / 3, right: p.x > 200 ? (328 - p.x) / 4 : undefined, top: p.y / 3, width: 3, height: 3, borderRadius: 99, background: t.accent, opacity: 0.7 }} />
              ))}
              <svg width="92" height="64" viewBox="0 0 92 64" aria-hidden>
                <ellipse cx="46" cy="32" rx="40" ry="12" fill="none" stroke={t.accent} strokeWidth="3" transform="rotate(-18 46 32)" opacity="0.85" />
                <circle cx="46" cy="32" r="16" fill={t.accent} />
                <ellipse cx="46" cy="32" rx="40" ry="12" fill="none" stroke={t.accent} strokeWidth="3" transform="rotate(-18 46 32)" strokeDasharray="0 52 80 120" opacity="0.95" />
              </svg>
            </div>
            <div aria-hidden style={{ height: 8, margin: "0 18px", backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 5px)`, opacity: 0.75 }} />
            <div style={{ marginTop: 10, textAlign: "center", fontFamily: MONO, fontSize: 10, letterSpacing: "0.14em", color: t.accent }}>ERROR 404</div>
            <div style={{ marginTop: 4, textAlign: "center", fontSize: 20, fontWeight: 740, letterSpacing: "-0.03em" }}>Lost in space</div>
            <div style={{ marginTop: 8, display: "flex", justifyContent: "center" }}>
              <span style={{ borderRadius: 999, border: `1px solid ${t.line}`, background: t.sunken, padding: "4px 10px", fontSize: 12, color: t.ink2 }}>
                <span style={{ fontFamily: MONO, color: t.ink }}>{BROKEN}</span> doesn&apos;t exist.
              </span>
            </div>
            <button
              onClick={() => setOpen(MEANT)}
              style={{ marginTop: 10, width: "100%", border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 13, fontWeight: 680, cursor: "pointer" }}
            >
              Did you mean {MEANT}? →
            </button>

            <div style={{ position: "relative", marginTop: 8 }}>
              {q === "" && <span style={{ position: "absolute", left: 34, top: 9, color: t.muted, fontSize: 13, pointerEvents: "none" }}>Search pages</span>}
              <div style={{ display: "flex", alignItems: "center", gap: 8, borderRadius: 12, border: `1px solid ${focus ? t.accent : t.line}`, background: t.sunken, padding: "8px 10px" }}>
                <Ico c={t.muted}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></Ico>
                <input
                  value={q}
                  aria-label="Search pages"
                  onChange={(e) => setQ(e.target.value)}
                  onFocus={() => setFocus(true)}
                  onBlur={() => window.setTimeout(() => setFocus(false), 120)}
                  style={{ flex: 1, border: 0, background: "transparent", color: t.ink, font: "inherit", fontSize: 13, outline: "none" }}
                />
              </div>
            </div>
            {(focus || q.trim() !== "") && hits.length > 0 && (
              <div style={{ marginTop: 6, borderRadius: 10, border: `1px solid ${t.line}`, overflow: "hidden" }}>
                {hits.map((p, i) => (
                  <button key={p.path} onMouseDown={() => setOpen(p.path)} style={{ width: "100%", textAlign: "left", border: 0, borderTop: i === 0 ? 0 : `1px solid ${t.line}`, background: t.raised, color: t.ink, font: "inherit", fontSize: 12, padding: "7px 10px", cursor: "pointer" }}>
                    <b style={{ fontWeight: 650 }}>{p.title}</b>
                    <span style={{ marginLeft: 8, fontFamily: MONO, color: t.muted, fontSize: 10 }}>{p.path}</span>
                  </button>
                ))}
              </div>
            )}

            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button onClick={() => setOpen(null)} style={{ flex: 1, height: 40, borderRadius: 999, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, font: "inherit", fontSize: 13, fontWeight: 650, cursor: "pointer" }}>
                ← Go back
              </button>
              <button onClick={() => setOpen("/")} style={{ flex: 1, height: 40, borderRadius: 999, border: 0, background: t.accent, color: onAccent, font: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, boxShadow: t.accentGlow }}>
                <Ico c={onAccent} size={14}><path d="M4 11 12 4l8 7" /><path d="M6 10v9h12v-9" /></Ico>
                Home
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
