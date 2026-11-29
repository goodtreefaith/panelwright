"use client";

// Points Rail — single file, no dependencies besides React 18+.
// Copy this file into your app as components/points-rail.tsx and render <PointsRail />.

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

type Tab = "home" | "shots" | "chat" | "ranks" | "settings";

const NAV: { id: Tab; badge?: string }[] = [
  { id: "home" },
  { id: "shots", badge: "3" },
  { id: "chat", badge: "9+" },
  { id: "ranks" },
  { id: "settings" },
];

function NavIcon({ id, color }: { id: Tab; color: string }) {
  const p = { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (id === "home") return <svg {...p}><path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-8.5Z" /></svg>;
  if (id === "shots") return <svg {...p}><rect x="4" y="5" width="16" height="14" rx="2" /><circle cx="9" cy="10" r="1.4" /><path d="m5 17 4.5-4 3 2.5L16 12l3 5" /></svg>;
  if (id === "chat") return <svg {...p}><path d="M6 17 4 20V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H8Z" /></svg>;
  if (id === "ranks") return <svg {...p}><path d="M7 20V10M12 20V4M17 20v-7" /></svg>;
  return <svg {...p}><circle cx="12" cy="12" r="3" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" /></svg>;
}

export default function PointsRail({
  theme = "dark",
  accent = { h: 40, s: 0.83, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [tab, setTab] = useState<Tab>("home");
  const [pts, setPts] = useState(720);
  const [claimed, setClaimed] = useState(false);
  const [notes, setNotes] = useState(true);
  const levelCap = 1000;
  const level = pts >= levelCap ? 2 : 1;
  const into = pts >= levelCap ? levelCap : pts;
  const remain = Math.max(0, levelCap - pts);
  const pct = Math.min(100, (into / levelCap) * 100);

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
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(70% 40% at 40% 110%, ${A(62, accent.s * 100, 0.14)}, transparent 70%)` }} />
      )}

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "58px 1fr", gap: 10, minHeight: 250 }}>
        <div style={{ borderRadius: 16, background: t.sunken, border: `1px solid ${t.line}`, padding: "10px 6px", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden>
            {Array.from({ length: 20 }).map((_, i) => {
              const ang = (i / 20) * Math.PI * 2 - Math.PI / 2;
              const inner = i % 2 ? 15 : 13;
              return <line key={i} x1={22 + Math.cos(ang) * inner} y1={22 + Math.sin(ang) * inner} x2={22 + Math.cos(ang) * 20} y2={22 + Math.sin(ang) * 20} stroke={t.accent} strokeWidth="1.4" strokeLinecap="round" />;
            })}
            <circle cx="22" cy="22" r="11" fill={t.bg} stroke={t.accent} strokeWidth="1.4" />
            <text x="22" y="26" textAnchor="middle" fontSize="12" fontWeight="700" fill={t.accent} fontFamily={SANS}>{level}</text>
          </svg>
          {NAV.map((item) => {
            const on = tab === item.id;
            return (
              <button key={item.id} type="button" aria-label={item.id} aria-pressed={on} onClick={() => setTab(item.id)} style={{ position: "relative", width: 32, height: 32, border: 0, borderRadius: 8, background: "transparent", cursor: "pointer", display: "grid", placeItems: "center", padding: 0 }}>
                {on && <span style={{ position: "absolute", left: -8, width: 3, height: 14, borderRadius: 2, background: t.accent }} />}
                <NavIcon id={item.id} color={on ? t.accent : t.muted} />
                {item.badge && (
                  <span style={{ position: "absolute", top: 0, right: -2, minWidth: 14, height: 14, borderRadius: 99, background: t.accent, color: onAccent, fontSize: 8, fontWeight: 750, display: "grid", placeItems: "center", padding: "0 3px" }}>{item.badge}</span>
                )}
              </button>
            );
          })}
        </div>

        <div style={{ padding: "6px 4px 0 0", minWidth: 0 }}>
          {tab === "home" && (
            <>
              <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.16em", color: t.muted }}>HOME</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 6 }}>
                <span style={{ fontSize: 34, fontWeight: 640, letterSpacing: "-0.04em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{pts.toLocaleString()}</span>
                <span style={{ fontSize: 13, color: t.ink2 }}>pts</span>
              </div>
              <div style={{ marginTop: 6, fontSize: 12, color: t.ink2 }}>{remain === 0 ? "Level 2 reached" : `${remain} to level 2`}</div>
              <div style={{ marginTop: 8, height: 7, borderRadius: 4, background: t.raised, position: "relative", overflow: "hidden" }}>
                <div aria-hidden style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 5px)` }} />
                <div style={{ position: "relative", width: `${pct}%`, height: "100%", background: t.accent, boxShadow: `0 0 12px ${A(62, accent.s * 100, 0.5)}` }} />
              </div>
              <div style={{ marginTop: 16, padding: 12, borderRadius: 14, border: `1px solid ${t.line}`, background: t.sunken }}>
                <div style={{ fontSize: 12.5, fontWeight: 650 }}>Daily reward</div>
                <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 28, height: 28, borderRadius: 8, background: t.accentSoft, display: "grid", placeItems: "center" }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="1.8" aria-hidden><rect x="4" y="10" width="16" height="10" rx="1.4" /><path d="M12 10v10M4 14h16M12 10c-2-4-6-3.2-5.2-1.2S12 10 12 10s2.2-2.4 5.2-1.2S14 6 12 10Z" /></svg>
                  </span>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 620 }}>Day 6 · +150 pts</div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={claimed}
                  onClick={() => {
                    setPts((n) => n + 150);
                    setClaimed(true);
                  }}
                  style={{
                    marginTop: 12,
                    width: "100%",
                    height: 34,
                    borderRadius: 9,
                    border: 0,
                    background: claimed ? t.raised : t.accent,
                    color: claimed ? t.ink2 : onAccent,
                    font: "inherit",
                    fontSize: 13,
                    fontWeight: 720,
                    cursor: claimed ? "default" : "pointer",
                    boxShadow: claimed ? "none" : `0 0 14px ${A(62, accent.s * 100, 0.4)}`,
                  }}
                >
                  {claimed ? "Claimed" : "Claim +150"}
                </button>
              </div>
            </>
          )}

          {tab === "shots" && (
            <>
              <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.16em", color: t.muted }}>SHOTS</div>
              <div style={{ marginTop: 8, fontSize: 18, fontWeight: 650 }}>3 new from the studio</div>
              {["Podium glow study", "Empty state pass", "Lisbon meetup"].map((title, i) => (
                <div key={title} style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 36, height: 28, borderRadius: 6, background: A(t.dark ? 40 - i * 6 : 70) }} />
                  <span style={{ fontSize: 12 }}>{title}</span>
                </div>
              ))}
            </>
          )}

          {tab === "chat" && (
            <>
              <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.16em", color: t.muted }}>CHAT</div>
              <div style={{ marginTop: 8, fontSize: 18, fontWeight: 650 }}>9+ unread</div>
              {["Maya · podium notes", "Leo · ship window", "Noor · canary held"].map((line) => (
                <div key={line} style={{ marginTop: 8, fontSize: 12, color: t.ink2, padding: "8px 0", borderBottom: `1px solid ${t.line}` }}>{line}</div>
              ))}
            </>
          )}

          {tab === "ranks" && (
            <>
              <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.16em", color: t.muted }}>RANKS</div>
              {[
                ["Maya", "18,420"],
                ["You", pts.toLocaleString()],
                ["Leo", "640"],
              ].map(([name, score], i) => (
                <div key={name} style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                  <span style={{ width: 16, color: t.muted, fontFamily: MONO }}>{i + 1}</span>
                  <span style={{ fontWeight: name === "You" ? 700 : 550 }}>{name}</span>
                  <span style={{ marginLeft: "auto", fontFamily: MONO, color: t.ink2 }}>{score}</span>
                </div>
              ))}
            </>
          )}

          {tab === "settings" && (
            <>
              <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.16em", color: t.muted }}>SETTINGS</div>
              <button type="button" onClick={() => setNotes((v) => !v)} aria-pressed={notes} style={{ marginTop: 12, width: "100%", height: 36, borderRadius: 8, border: `1px solid ${t.line}`, background: t.sunken, color: t.ink, font: "inherit", fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 10px" }}>
                Reward reminders
                <span style={{ width: 28, height: 16, borderRadius: 99, background: notes ? t.accent : t.raised, position: "relative" }}>
                  <span style={{ position: "absolute", top: 2, left: notes ? 14 : 2, width: 12, height: 12, borderRadius: "50%", background: notes ? onAccent : t.muted }} />
                </span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
