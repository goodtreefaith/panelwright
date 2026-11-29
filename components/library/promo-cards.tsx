"use client";

// Promo Cards — single file, no dependencies besides React 18+.
// Copy this file into your app as components/promo-cards.tsx and render <PromoCards />.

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

type Card = { id: string; title: string; body: string; cta: string; primary: boolean; icon: "live" | "spark" | "grid" | "rocket" };

const CARDS: Card[] = [
  { id: "live", icon: "live", title: "Live workshop starting", body: "Join 1,200 makers building a dashboard from scratch in 45 minutes.", cta: "Join now", primary: true },
  { id: "smart", icon: "spark", title: "Smart suggestions ready", body: "We found 3 layout tweaks that could lift conversion by about 8%.", cta: "Review", primary: false },
  { id: "templates", icon: "grid", title: "3 new templates", body: "", cta: "", primary: false },
  { id: "version", icon: "rocket", title: "Version 2.4 released", body: "", cta: "View changelog", primary: false },
];

export default function PromoCards({
  theme = "dark",
  accent = { h: 41, s: 0.85, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [gone, setGone] = useState<string[]>([]);
  const [acted, setActed] = useState<string[]>([]);
  const onInk = t.dark ? "#141414" : "#ffffff";
  const left = CARDS.filter((c) => !gone.includes(c.id));

  return (
    <div
      style={{
        width: 360,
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
      }}
    >
      <div style={{ display: "grid", gap: 8 }}>
        {left.length === 0 && <div style={{ padding: 18, textAlign: "center", fontSize: 12, color: t.muted }}>You&apos;re all caught up.</div>}
        {left.map((c) => {
          const did = acted.includes(c.id);
          return (
            <div key={c.id} style={{ position: "relative", overflow: "hidden", borderRadius: 16, border: `1px solid ${t.line}`, background: t.dark ? "#1c1c1c" : t.sunken, padding: "12px 12px 14px" }}>
              <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 28, background: `linear-gradient(180deg, transparent, hsl(${accent.h} ${accent.s * 100}% 50% / 0.16))`, pointerEvents: "none" }} />
              <div style={{ display: "flex", gap: 8, alignItems: "flex-start", position: "relative" }}>
                <span style={{ width: 22, height: 22, borderRadius: 99, display: "grid", placeItems: "center", background: t.accentSoft, flex: "none" }}>
                  <Icon name={c.icon} color={t.accent} />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 650, letterSpacing: "-0.01em" }}>{c.title}</div>
                  {c.body && <div style={{ marginTop: 3, fontSize: 11.5, lineHeight: 1.4, color: t.ink2 }}>{c.body}</div>}
                  {c.cta && (
                    <button
                      type="button"
                      onClick={() => setActed((xs) => (xs.includes(c.id) ? xs : [...xs, c.id]))}
                      style={{
                        marginTop: 8,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        borderRadius: 99,
                        border: c.primary ? "none" : `1px solid ${t.lineStrong}`,
                        background: c.primary ? t.accent : t.raised,
                        color: c.primary ? onInk : t.ink,
                        font: "inherit",
                        fontSize: 11.5,
                        fontWeight: 650,
                        padding: "5px 10px",
                        cursor: "pointer",
                      }}
                    >
                      {c.primary && <span style={{ width: 6, height: 6, borderRadius: 99, background: onInk }} />}
                      {did ? (c.primary ? "You're in" : "Opened") : c.cta}
                    </button>
                  )}
                </div>
                <button type="button" aria-label="Dismiss" onClick={() => setGone((xs) => [...xs, c.id])} style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 2 }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Icon({ name, color }: { name: Card["icon"]; color: string }) {
  const common = { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const paths: Record<Card["icon"], ReactNode> = {
    live: (<><path d="M5 9a7 7 0 0 1 0 6" /><path d="M8.5 10.5a3.5 3.5 0 0 1 0 3" /><circle cx="14" cy="12" r="1.2" fill={color} stroke="none" /></>),
    spark: <path d="M12 3l1.6 5.2L19 10l-5.4 1.8L12 17l-1.6-5.2L5 10l5.4-1.8z" />,
    grid: (<><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>),
    rocket: (<><path d="M14 4c2 2 3 5 3 8l-4 1-1 4c-3 0-6-1-8-3 2-2 5-3 8-3l1-4 1-3z" /><path d="M9 15l-2 5 5-2" /></>),
  };
  return <svg {...common} aria-hidden>{paths[name]}</svg>;
}
