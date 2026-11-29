"use client";

// Error Tracker — single file, no dependencies besides React 18+.
// Copy this file into your app as components/error-tracker.tsx and render <ErrorTracker />.

import { useState, type CSSProperties } from "react";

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

type Status = "unresolved" | "resolved" | "ignored";
type Issue = {
  id: string;
  tone: "bad" | "warn";
  title: string;
  where: string;
  message: string;
  events: string;
  users: string;
  spark: number[];
  status: Status;
  code?: { n: number; text: string; hot?: boolean }[];
  blame?: string;
  seen?: string;
};

const SEED: Issue[] = [
  {
    id: "type",
    tone: "bad",
    title: "TypeError",
    where: "billing/Checkout.tsx",
    message: "Cannot read properties of undefined (reading 'plan')",
    events: "1,284",
    users: "312 users",
    spark: [4, 6, 5, 8, 7, 12, 9, 14, 11, 16, 13, 18, 15, 20],
    status: "unresolved",
    blame: "billing/Checkout.tsx:84",
    seen: "first seen 3d ago",
    code: [
      { n: 83, text: "const total = useTotal(cart);" },
      { n: 84, text: "const tier = account.plan.tier;", hot: true },
      { n: 85, text: "return <Summary tier={tier} />;" },
    ],
  },
  {
    id: "timeout",
    tone: "bad",
    title: "TimeoutError",
    where: "api/agents/run.ts",
    message: "LLM request exceeded 30000 ms",
    events: "402",
    users: "88 users",
    spark: [2, 3, 2, 4, 6, 3, 5, 8, 4, 7, 6, 9],
    status: "unresolved",
    seen: "first seen 6h ago",
  },
  {
    id: "warn",
    tone: "warn",
    title: "Warning",
    where: "feed/Timeline.tsx",
    message: 'Each child in a list should have a unique "key" prop',
    events: "8,520",
    users: "1,004 users",
    spark: [8, 9, 8, 10, 11, 9, 12, 13, 12, 14, 15, 14, 16],
    status: "unresolved",
    seen: "first seen 12d ago",
  },
];

export default function ErrorTracker({
  theme = "dark",
  accent = { h: 17, s: 0.83, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [issues, setIssues] = useState(SEED);
  const [tab, setTab] = useState<Status>("unresolved");
  const [open, setOpen] = useState("type");
  const [frames, setFrames] = useState(false);
  const counts = {
    unresolved: issues.filter((i) => i.status === "unresolved").length,
    resolved: issues.filter((i) => i.status === "resolved").length,
    ignored: issues.filter((i) => i.status === "ignored").length,
  };
  const visible = issues.filter((i) => i.status === tab);

  function setStatus(id: string, status: Status) {
    setIssues((list) => list.map((i) => (i.id === id ? { ...i, status } : i)));
  }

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
      <style>{`@keyframes liveDot { 0%,100% { opacity: 1 } 50% { opacity: .35 } }`}</style>
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 70% at 50% 110%, ${t.accent}18, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Issues</span>
        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: t.ink2 }}>
          <i style={{ width: 6, height: 6, borderRadius: 99, background: t.bad, animation: "liveDot 1.6s ease-in-out infinite" }} />
          Live
        </span>
      </div>
      <div style={{ position: "relative", marginTop: 2, fontSize: 11, color: t.muted }}>web-app · production</div>
      <div style={{ position: "relative", marginTop: 8, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em" }}>11.2k</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>events in 24 h · 2,304 users</span>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", gap: 1, padding: 2, borderRadius: 8, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
        {(["unresolved", "resolved", "ignored"] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setTab(s)}
            style={{
              flex: 1,
              border: 0,
              borderRadius: 6,
              padding: "5px 0",
              font: "inherit",
              fontSize: 11,
              cursor: "pointer",
              textTransform: "capitalize",
              background: tab === s ? t.raised : "transparent",
              color: tab === s ? t.ink : t.muted,
              boxShadow: tab === s ? `0 1px 0 ${t.lineStrong}` : "none",
            }}
          >
            {s} {counts[s]}
          </button>
        ))}
      </div>

      <div style={{ position: "relative", marginTop: 6 }}>
        {visible.length === 0 && <div style={{ padding: "16px 0", fontSize: 12, color: t.muted }}>Nothing in this inbox.</div>}
        {visible.map((issue) => {
          const color = issue.tone === "warn" ? t.warn : t.accent;
          const expanded = open === issue.id && tab === "unresolved";
          return (
            <div key={issue.id} style={{ borderTop: `1px solid ${t.line}`, padding: "8px 0 8px 8px", borderLeft: `2px solid ${color}` }}>
              <button type="button" onClick={() => setOpen(expanded ? "" : issue.id)} style={{ width: "100%", border: 0, background: "transparent", color: t.ink, font: "inherit", textAlign: "left", cursor: "pointer", padding: 0 }}>
                <div style={{ display: "flex", gap: 8 }}>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ fontSize: 12.5, fontWeight: 670 }}>{issue.title}</span>
                    <span style={{ marginLeft: 6, fontFamily: MONO, fontSize: 10, color: t.muted }}>{issue.where}</span>
                    <span style={{ display: "block", marginTop: 2, fontSize: 11.5, color: t.ink2 }}>{issue.message}</span>
                  </span>
                  <span style={{ textAlign: "right" }}>
                    <Spark values={issue.spark} color={color} />
                    <span style={{ display: "block", fontFamily: MONO, fontSize: 12, fontWeight: 650 }}>{issue.events}</span>
                    <span style={{ fontSize: 10, color: t.muted }}>{issue.users}</span>
                  </span>
                </div>
              </button>
              {expanded && (
                <div style={{ marginTop: 8 }}>
                  {issue.code && (
                    <pre style={{ margin: 0, background: t.sunken, borderRadius: 8, overflow: "hidden", fontFamily: MONO, fontSize: 10.5, lineHeight: 1.55 }}>
                      {issue.code.map((line) => (
                        <div key={line.n} style={{ display: "grid", gridTemplateColumns: "28px 1fr", background: line.hot ? (t.dark ? "#4a2618" : "#fde8e4") : "transparent", color: line.hot ? (t.dark ? "#ffd2bf" : t.ink) : t.ink2 }}>
                          <span style={{ textAlign: "right", padding: "0 6px", color: t.muted }}>{line.n}</span>
                          <span style={{ paddingRight: 8 }}>{line.text}</span>
                        </div>
                      ))}
                    </pre>
                  )}
                  {issue.blame && <div style={{ marginTop: 6, fontFamily: MONO, fontSize: 10, color: t.muted }}>{issue.blame}</div>}
                  {frames && issue.code && <div style={{ fontFamily: MONO, fontSize: 10, color: t.ink2, marginTop: 2 }}>hooks/useAccount.ts:22</div>}
                  <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                    {issue.code && (
                      <button type="button" onClick={() => setFrames((v) => !v)} style={{ border: 0, background: t.raised, color: t.ink2, borderRadius: 7, font: "inherit", fontSize: 10.5, padding: "4px 7px", cursor: "pointer" }}>
                        {frames ? "Hide" : "Show"} library frames
                      </button>
                    )}
                    <span style={{ fontSize: 10.5, color: t.muted }}>{issue.seen}</span>
                    <span style={{ marginLeft: "auto", width: 18, height: 18, borderRadius: 99, background: t.accent, color: t.dark ? "#2a1008" : "#fff", display: "grid", placeItems: "center", fontSize: 8, fontWeight: 700 }}>MK</span>
                    <button type="button" onClick={() => setStatus(issue.id, "ignored")} style={pill(t, false)}>Ignore</button>
                    <button type="button" onClick={() => setStatus(issue.id, "resolved")} style={pill(t, true)}>✓ Resolve</button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Spark({ values, color }: { values: number[]; color: string }) {
  const max = Math.max(...values) || 1;
  return (
    <span style={{ display: "flex", alignItems: "flex-end", gap: 1, height: 16, justifyContent: "flex-end" }}>
      {values.map((v, i) => (
        <i key={i} style={{ width: 3, height: Math.max(2, (v / max) * 16), background: color, opacity: i === values.length - 1 ? 1 : 0.55, borderRadius: 1 }} />
      ))}
    </span>
  );
}

function pill(t: ReturnType<typeof kit>, hot: boolean): CSSProperties {
  return {
    border: hot ? "none" : `1px solid ${t.lineStrong}`,
    background: hot ? t.ink : "transparent",
    color: hot ? t.bg : t.ink,
    borderRadius: 7,
    font: "inherit",
    fontSize: 11,
    padding: "4px 8px",
    cursor: "pointer",
  };
}
