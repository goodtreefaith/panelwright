"use client";

// Pull Request — single file, no dependencies besides React 18+.
// Copy this file into your app as components/pull-request.tsx and render <PullRequest />.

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
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

type Check = { name: string; state: "pass" | "fail" | "pending"; time: string };
type Reviewer = { initials: string; name: string; state: "approved" | "changes" | "waiting"; hue: string };

const CHECKS: Check[] = [
  { name: "build", state: "pass", time: "1m 12s" },
  { name: "unit tests", state: "pass", time: "2m 41s" },
  { name: "lint + types", state: "pass", time: "38s" },
  { name: "e2e (chromium)", state: "pending", time: "running" },
];

export default function PullRequest({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [approved, setApproved] = useState(false);
  const [merged, setMerged] = useState(false);

  const reviewers: Reviewer[] = [
    { initials: "MK", name: "Maya K.", state: "approved", hue: t.ok },
    { initials: "JT", name: "Jonas T.", state: approved ? "approved" : "waiting", hue: approved ? t.ok : t.muted },
    { initials: "RS", name: "Rina S.", state: "waiting", hue: t.muted },
  ];

  const pending = CHECKS.filter((c) => c.state === "pending").length;
  const failed = CHECKS.filter((c) => c.state === "fail").length;
  const approvals = reviewers.filter((r) => r.state === "approved").length;
  const ready = pending === 0 && failed === 0 && approvals >= 2;
  const cColor = (s: Check["state"]) => (s === "pass" ? t.ok : s === "fail" ? t.bad : t.warn);

  return (
    <div
      style={{
        width: 380,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            fontFamily: MONO,
            fontSize: 9.5,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            color: merged ? t.accent : t.ok,
            background: `${merged ? t.accent : t.ok}18`,
            borderRadius: 999,
            padding: "2px 8px",
          }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="6" cy="6" r="2.5" />
            <circle cx="6" cy="18" r="2.5" />
            <circle cx="18" cy="12" r="2.5" />
            <path d="M6 8.5v7M8.5 6H12a6 6 0 0 1 6 6v-.5" />
          </svg>
          {merged ? "merged" : "open"}
        </span>
        <span style={{ fontFamily: MONO, fontSize: 10.5, color: t.muted }}>#1482</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10.5, fontVariantNumeric: "tabular-nums" }}>
          <span style={{ color: t.ok }}>+342</span> <span style={{ color: t.bad }}>−87</span>
        </span>
      </div>

      <div style={{ marginTop: 10, fontSize: 14, fontWeight: 600, lineHeight: 1.35 }}>Add retry with backoff to webhook dispatcher</div>
      <div style={{ marginTop: 4, fontFamily: MONO, fontSize: 10.5, color: t.muted }}>
        faith/webhook-retry → main · 9 files · 2 commits
      </div>

      <div style={{ display: "flex", height: 4, borderRadius: 999, overflow: "hidden", gap: 1, marginTop: 10 }}>
        {[1, 1, 1, 1, 1].map((_, i) => (
          <div key={i} style={{ flex: 1, background: i < 4 ? t.ok : t.bad }} />
        ))}
      </div>

      <div style={{ marginTop: 14, display: "grid", gap: 0 }}>
        {CHECKS.map((c) => (
          <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", borderTop: `1px solid ${t.line}` }}>
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: 999,
                border: `1.5px solid ${cColor(c.state)}`,
                background: c.state === "pass" ? cColor(c.state) : "transparent",
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
                animation: c.state === "pending" ? "pr 1.4s ease-in-out infinite" : "none",
              }}
            >
              {c.state === "pass" && (
                <svg width="7" height="7" viewBox="0 0 24 24" fill="none" stroke={t.bg} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m20 6-11 11-5-5" />
                </svg>
              )}
            </span>
            <span style={{ fontSize: 11.5 }}>{c.name}</span>
            <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: c.state === "pending" ? t.warn : t.muted }}>{c.time}</span>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, paddingTop: 12, borderTop: `1px solid ${t.line}` }}>
        <div style={{ display: "flex" }}>
          {reviewers.map((r, i) => (
            <button
              key={r.initials}
              aria-label={`${r.name} ${r.state}`}
              title={`${r.name} · ${r.state}`}
              onClick={() => r.initials === "JT" && setApproved((a) => !a)}
              style={{
                width: 26,
                height: 26,
                borderRadius: 999,
                marginLeft: i === 0 ? 0 : -6,
                border: `2px solid ${t.bg}`,
                outline: `1.5px solid ${r.hue}`,
                background: t.panel,
                color: t.ink2,
                fontFamily: MONO,
                fontSize: 9,
                fontWeight: 600,
                cursor: r.initials === "JT" ? "pointer" : "default",
                padding: 0,
              }}
            >
              {r.initials}
            </button>
          ))}
        </div>
        <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{approvals}/2 approvals</span>

        <button
          aria-label="Merge pull request"
          disabled={!ready || merged}
          onClick={() => setMerged(true)}
          style={{
            marginLeft: "auto",
            border: "none",
            background: merged ? t.panel : ready ? t.ok : t.panel,
            color: merged ? t.muted : ready ? (theme === "dark" ? "#111517" : "#ffffff") : t.muted,
            borderRadius: 7,
            padding: "6px 12px",
            fontSize: 11.5,
            fontWeight: 600,
            fontFamily: SANS,
            cursor: ready && !merged ? "pointer" : "not-allowed",
          }}
        >
          {merged ? "Merged" : pending ? "Checks running" : ready ? "Merge" : "Needs review"}
        </button>
      </div>
      <div style={{ marginTop: 6, fontFamily: MONO, fontSize: 9.5, color: t.muted }}>Tip: click JT to simulate the second approval</div>

      <style>{`@keyframes pr{0%,100%{opacity:1}50%{opacity:.35}}`}</style>
    </div>
  );
}
