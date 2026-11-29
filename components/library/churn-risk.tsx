"use client";

// Churn Risk — single file, no dependencies besides React 18+.
// Copy this file into your app as components/churn-risk.tsx and render <ChurnRisk />.

import { useState } from "react";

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

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

type Account = { id: string; name: string; plan: string; score: number; mrr: number; lastLogin: number; signal: string };

const ACCOUNTS: Account[] = [
  { id: "c1", name: "Northwind Logistics", plan: "Scale", score: 91, mrr: 4200, lastLogin: 34, signal: "No admin login in 34 days, 2 seats removed" },
  { id: "c2", name: "Halcyon Health", plan: "Team", score: 84, mrr: 1890, lastLogin: 21, signal: "Usage down 62% vs 90-day avg" },
  { id: "c3", name: "Brightpath Academy", plan: "Growth", score: 77, mrr: 1240, lastLogin: 12, signal: "3 open tickets, CSAT 2/5" },
  { id: "c4", name: "Lumen Studio", plan: "Team", score: 63, mrr: 980, lastLogin: 9, signal: "Contract renews in 18 days" },
  { id: "c5", name: "Oakridge Dental", plan: "Starter", score: 48, mrr: 340, lastLogin: 5, signal: "Skipped last onboarding checklist" },
];

export default function ChurnRisk({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [open, setOpen] = useState<string | null>("c1");
  const [flagged, setFlagged] = useState<string[]>([]);

  const color = (s: number) => (s >= 80 ? t.bad : s >= 60 ? t.warn : t.muted);
  const atRisk = ACCOUNTS.filter((a) => a.score >= 60).reduce((s, a) => s + a.mrr, 0);
  const total = ACCOUNTS.reduce((s, a) => s + a.mrr, 0);

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: t.ink }}>MRR at risk</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 4 }}>
            <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", color: t.bad }}>
              ${(atRisk / 1000).toFixed(1)}k
            </span>
            <span style={{ fontSize: 11.5, color: t.muted }}>{((atRisk / (total || 1)) * 100).toFixed(0)}% of watchlist</span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: 10.5, color: t.muted }}>Flagged</div>
          <div style={{ fontSize: 15, fontWeight: 600, marginTop: 3, fontVariantNumeric: "tabular-nums" }}>{flagged.length}</div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          marginTop: 14,
          paddingBottom: 6,
          borderBottom: `1px solid ${t.line}`,
          fontSize: 9.5,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          fontFamily: MONO,
          color: t.muted,
        }}
      >
        <span style={{ flex: 1 }}>Account · risk score</span>
        <span style={{ width: 52, textAlign: "right" }}>MRR</span>
        <span style={{ width: 44, textAlign: "right" }}>Login</span>
      </div>

      {ACCOUNTS.map((a) => {
        const c = color(a.score);
        const isOpen = open === a.id;
        const isFlagged = flagged.includes(a.id);
        return (
          <div key={a.id} style={{ borderBottom: `1px solid ${t.line}` }}>
            <button
              aria-label={`Toggle ${a.name} details`}
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : a.id)}
              style={{ all: "unset", boxSizing: "border-box", width: "100%", cursor: "pointer", padding: "9px 0 8px", display: "block" }}
            >
              <div style={{ display: "flex", alignItems: "baseline" }}>
                <span style={{ flex: 1, minWidth: 0, fontSize: 11.5, color: t.ink, fontWeight: 550, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {isFlagged && (
                    <svg width={10} height={10} viewBox="0 0 10 10" fill="none" stroke={t.bad} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-label="Flagged" style={{ marginRight: 5, verticalAlign: "-1px" }}>
                      <path d="M2.2 9.2V1.2M2.2 1.6h5.6L6.5 3.6l1.3 2H2.2" />
                    </svg>
                  )}
                  {a.name}
                </span>
                <span style={{ width: 52, textAlign: "right", fontFamily: MONO, fontSize: 10.5, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
                  ${a.mrr.toLocaleString()}
                </span>
                <span
                  style={{
                    width: 44,
                    textAlign: "right",
                    fontFamily: MONO,
                    fontSize: 10.5,
                    color: a.lastLogin > 20 ? t.bad : a.lastLogin > 10 ? t.warn : t.muted,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {a.lastLogin}d
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
                <div style={{ flex: 1, height: 5, borderRadius: 999, background: t.panel, overflow: "hidden" }}>
                  <div style={{ width: `${a.score}%`, height: "100%", borderRadius: 999, background: c, transition: "width .3s ease" }} />
                </div>
                <span style={{ width: 22, textAlign: "right", fontFamily: MONO, fontSize: 10.5, fontWeight: 600, color: c, fontVariantNumeric: "tabular-nums" }}>
                  {a.score}
                </span>
                <span style={{ fontFamily: MONO, fontSize: 9, color: t.muted, width: 42 }}>{a.plan}</span>
              </div>
            </button>
            {isOpen && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, paddingBottom: 10, fontSize: 10.5, color: t.ink2 }}>
                <span style={{ flex: 1 }}>{a.signal}</span>
                <button
                  aria-label={isFlagged ? `Unflag ${a.name}` : `Flag ${a.name} for outreach`}
                  onClick={() => setFlagged((f) => (isFlagged ? f.filter((x) => x !== a.id) : [...f, a.id]))}
                  style={{
                    border: `1px solid ${isFlagged ? t.accent : t.line}`,
                    background: isFlagged ? `${t.accent}18` : t.panel,
                    color: isFlagged ? t.accent : t.ink2,
                    borderRadius: 6,
                    padding: "2px 8px",
                    fontSize: 10,
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  {isFlagged ? "Flagged" : "Flag for CSM"}
                </button>
              </div>
            )}
          </div>
        );
      })}

      <div style={{ marginTop: 11, fontSize: 10.5, color: t.muted }}>
        Score blends usage trend, seat changes, support sentiment and renewal date.
      </div>
    </div>
  );
}
