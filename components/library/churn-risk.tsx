"use client";

// Churn Risk — single file, no dependencies besides React 18+.
// Copy this file into your app as components/churn-risk.tsx and render <ChurnRisk />.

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

type Level = "High" | "Medium" | "Low";
type Filter = "All" | Level;

const ACCOUNTS: { id: string; name: string; score: number; mrr: number; level: Level; reasons: string[] }[] = [
  { id: "northwind", name: "Northwind", score: 86, mrr: 4200, level: "High", reasons: ["Logins −62%", "Champion left"] },
  { id: "globex", name: "Globex", score: 74, mrr: 2900, level: "High", reasons: ["Usage −41%", "No exec sponsor"] },
  { id: "initech", name: "Initech", score: 58, mrr: 1800, level: "Medium", reasons: ["NPS 12", "Open tickets 6"] },
  { id: "umbrella", name: "Umbrella", score: 41, mrr: 6100, level: "Medium", reasons: ["Seats −18%", "Renewal in 21d"] },
  { id: "hooll", name: "Hooll", score: 22, mrr: 950, level: "Low", reasons: ["Single user", "Trial leftover"] },
];

const FILTERS: Filter[] = ["All", "High", "Medium", "Low"];

function Ring({ score, color, track }: { score: number; color: string; track: string }) {
  const r = 13;
  const c = 2 * Math.PI * r;
  const dash = (Math.max(0, Math.min(100, score)) / 100) * c;
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden>
      <circle cx="18" cy="18" r={r} fill="none" stroke={track} strokeWidth="3" />
      <circle
        cx="18"
        cy="18"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${c}`}
        transform="rotate(-90 18 18)"
      />
      <text x="18" y="21" textAnchor="middle" fontSize="9" fontWeight="700" fill={color} fontFamily={MONO}>
        {score}
      </text>
    </svg>
  );
}

export default function ChurnRisk({
  theme = "dark",
  accent = { h: 18, s: 0.79, v: 0.95 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [filter, setFilter] = useState<Filter>("All");
  const [open, setOpen] = useState<string>("northwind");
  const [sent, setSent] = useState<Record<string, boolean>>({});

  const shown = ACCOUNTS.filter((a) => filter === "All" || a.level === filter);
  const attention = shown.filter((a) => a.level !== "Low");
  const mrr = attention.reduce((s, a) => s + a.mrr, 0);
  const levelColor = (level: Level) => (level === "High" ? t.bad : level === "Medium" ? t.warn : t.ink2);

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 15,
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
            background: `radial-gradient(120% 60% at 50% -20%, ${t.accent}14, transparent 52%), radial-gradient(90% 50% at 50% 120%, ${t.accent}26, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
            <path d="M12 3.5 21.5 20h-19L12 3.5z" />
            <path d="M12 10v4.5" stroke={t.dark ? "#141414" : "#fff"} strokeWidth="2" />
            <circle cx="12" cy="17" r="0.9" fill={t.dark ? "#141414" : "#fff"} />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Churn risk</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
            {shown.length} ACCOUNTS
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 12 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
            ${mrr.toLocaleString()}
          </span>
          <span style={{ fontSize: 12, color: t.ink2 }}>MRR at risk</span>
        </div>
        <div style={{ marginTop: 2, fontSize: 11.5, color: t.muted }}>
          {attention.length} account{attention.length === 1 ? "" : "s"} need attention
        </div>

        <div style={{ display: "flex", gap: 4, marginTop: 12 }}>
          {FILTERS.map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(f)}
                style={{
                  border: `1px solid ${active ? t.lineStrong : "transparent"}`,
                  background: active ? t.raised : "transparent",
                  color: active ? t.ink : t.muted,
                  borderRadius: 8,
                  padding: "4px 8px",
                  font: "inherit",
                  fontSize: 10.5,
                  cursor: "pointer",
                  boxShadow: active ? `0 1px 0 ${t.lineStrong}` : "none",
                }}
              >
                {f}
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
          {shown.map((a) => {
            const expanded = open === a.id;
            return (
              <div
                key={a.id}
                style={{
                  borderRadius: 12,
                  border: `1px solid ${expanded ? t.lineStrong : t.line}`,
                  background: expanded ? t.raised : "transparent",
                  padding: expanded ? 10 : "8px 8px",
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpen(expanded ? "" : a.id)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    border: 0,
                    background: "transparent",
                    color: t.ink,
                    font: "inherit",
                    cursor: "pointer",
                    padding: 0,
                    textAlign: "left",
                  }}
                >
                  <Ring score={a.score} color={t.accent} track={t.dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"} />
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: 13, fontWeight: 640 }}>{a.name}</span>
                    <span style={{ display: "block", marginTop: 1, fontSize: 11, color: t.ink2 }}>
                      ${a.mrr.toLocaleString()}/mo · <span style={{ color: levelColor(a.level), fontWeight: 650 }}>{a.level}</span>
                    </span>
                  </span>
                  <svg width="10" height="10" viewBox="0 0 12 12" style={{ marginLeft: "auto", transform: expanded ? "rotate(180deg)" : "none", flexShrink: 0 }} aria-hidden>
                    <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke={t.muted} strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </button>
                {expanded && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {a.reasons.map((reason) => (
                        <span
                          key={reason}
                          style={{
                            fontSize: 10.5,
                            color: t.ink2,
                            background: t.sunken,
                            border: `1px solid ${t.line}`,
                            borderRadius: 7,
                            padding: "3px 7px",
                          }}
                        >
                          {reason}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSent((s) => ({ ...s, [a.id]: true }))}
                      style={{
                        marginTop: 8,
                        width: "100%",
                        border: 0,
                        borderRadius: 8,
                        padding: "7px 10px",
                        cursor: sent[a.id] ? "default" : "pointer",
                        font: "inherit",
                        fontSize: 12,
                        fontWeight: 650,
                        background: sent[a.id] ? "transparent" : t.accent,
                        color: sent[a.id] ? t.ok : t.dark ? "#141414" : "#ffffff",
                        boxShadow: sent[a.id] ? "none" : t.accentGlow,
                        outline: sent[a.id] ? `1px solid ${t.ok}` : "none",
                      }}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                        {!sent[a.id] && (
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                            <path d="M8 3.5h2.5l1.2 3.2-1.8 1a11 11 0 0 0 5.4 5.4l1-1.8 3.2 1.2V15a2 2 0 0 1-2.2 2A14.5 14.5 0 0 1 7 6.7 2 2 0 0 1 8 3.5z" strokeLinejoin="round" />
                          </svg>
                        )}
                        {sent[a.id] ? "Note sent" : "Reach out"}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          {shown.length === 0 && (
            <div style={{ padding: "18px 8px", textAlign: "center", color: t.muted, fontSize: 12 }}>
              No accounts in this band.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
