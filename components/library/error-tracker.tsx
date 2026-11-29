"use client";

// Error Tracker — single file, no dependencies besides React 18+.
// Copy this file into your app as components/error-tracker.tsx and render <ErrorTracker />.

import { useState } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f7f6f3", ink: "#141312", ink2: "#4a4741",
    muted: "#8a857c", line: "#e4e0d8", accent: "#4b5bd6", ok: "#1f8a5b",
    warn: "#b8791a", bad: "#c0453a",
  },
  dark: {
    bg: "#171716", panel: "#201f1e", ink: "#f4f2ed", ink2: "#c4c0b8",
    muted: "#8a857c", line: "#2e2c29", accent: "#8b95ff", ok: "#4ecf9a",
    warn: "#e0ac54", bad: "#f07d70",
  },
};

const MONO = "ui-monospace, monospace";
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

type Issue = {
  id: string;
  type: string;
  msg: string;
  count: number;
  users: number;
  first: string;
  last: string;
  level: "error" | "warn";
  spark: number[];
  stack: string[];
};

const ISSUES: Issue[] = [
  {
    id: "ISS-2841",
    type: "TypeError",
    msg: "Cannot read properties of undefined (reading 'plan')",
    count: 1842,
    users: 311,
    first: "3d ago",
    last: "12s ago",
    level: "error",
    spark: [2, 3, 2, 4, 6, 9, 14, 22, 31, 40, 38, 44],
    stack: ["at getEntitlements (billing/plan.ts:48:21)", "at resolveSession (auth/session.ts:112:9)", "at async handler (api/me/route.ts:19:5)"],
  },
  {
    id: "ISS-2837",
    type: "TimeoutError",
    msg: "Upstream request exceeded 8000ms",
    count: 406,
    users: 94,
    first: "9d ago",
    last: "4m ago",
    level: "error",
    spark: [8, 6, 9, 7, 10, 8, 7, 9, 11, 8, 9, 10],
    stack: ["at fetchWithTimeout (lib/http.ts:27:11)", "at syncInventory (jobs/inventory.ts:63:18)"],
  },
  {
    id: "ISS-2829",
    type: "ValidationError",
    msg: "email must be a valid address",
    count: 88,
    users: 61,
    first: "1d ago",
    last: "21m ago",
    level: "warn",
    spark: [1, 0, 2, 1, 3, 2, 1, 4, 2, 3, 2, 3],
    stack: ["at parseSignup (schemas/signup.ts:14:7)", "at POST (api/signup/route.ts:9:22)"],
  },
];

export default function ErrorTracker({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [open, setOpen] = useState<string | null>("ISS-2841");

  return (
    <div
      style={{
        width: 380,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", background: t.panel, borderBottom: `1px solid ${t.line}` }}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>Issues</span>
        <span style={{ fontFamily: MONO, fontSize: 10.5, color: t.muted }}>unresolved · 24h</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10.5, color: t.bad, fontVariantNumeric: "tabular-nums" }}>
          {ISSUES.reduce((a, i) => a + i.count, 0).toLocaleString("en-US")} events
        </span>
      </div>

      {ISSUES.map((it, i) => {
        const isOpen = open === it.id;
        const c = it.level === "error" ? t.bad : t.warn;
        return (
          <div key={it.id} style={{ borderTop: i === 0 ? "none" : `1px solid ${t.line}` }}>
            <button
              aria-label={`Toggle stack trace for ${it.id}`}
              onClick={() => setOpen(isOpen ? null : it.id)}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 64px 44px",
                alignItems: "center",
                gap: 10,
                width: "100%",
                border: "none",
                background: isOpen ? t.panel : "transparent",
                color: "inherit",
                font: "inherit",
                textAlign: "left",
                padding: "11px 16px",
                cursor: "pointer",
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ width: 6, height: 6, borderRadius: 999, background: c, flexShrink: 0 }} />
                  <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 600, color: c }}>{it.type}</span>
                  <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted }}>{it.id}</span>
                </div>
                <div style={{ marginTop: 3, fontSize: 11, color: t.ink2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{it.msg}</div>
                <div style={{ marginTop: 3, fontFamily: MONO, fontSize: 9.5, color: t.muted }}>
                  first {it.first} · last {it.last} · {it.users} users
                </div>
              </div>
              <Spark values={it.spark} color={c} />
              <div style={{ textAlign: "right", fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{it.count.toLocaleString("en-US")}</div>
                <div style={{ fontSize: 9, color: t.muted }}>events</div>
              </div>
            </button>
            {isOpen && (
              <div
                style={{
                  margin: "0 16px 12px",
                  background: theme === "dark" ? "#121211" : t.panel,
                  border: `1px solid ${t.line}`,
                  borderRadius: 8,
                  padding: "8px 10px",
                  fontFamily: MONO,
                  fontSize: 10.2,
                  lineHeight: 1.75,
                }}
              >
                <div style={{ color: c }}>{it.type}: {it.msg}</div>
                {it.stack.map((s, k) => (
                  <div key={k} style={{ color: k === 0 ? t.ink : t.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {s}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Spark({ values, color }: { values: number[]; color: string }) {
  const w = 64;
  const h = 24;
  const max = Math.max(...values) || 1;
  const bw = w / values.length;
  return (
    <svg width={w} height={h} style={{ display: "block" }}>
      {values.map((v, i) => {
        const bh = Math.max(1.5, (v / max) * (h - 2));
        return <rect key={i} x={i * bw + 0.5} y={h - bh} width={bw - 1.5} height={bh} rx="1" fill={color} opacity={0.35 + 0.65 * (v / max)} />;
      })}
    </svg>
  );
}
