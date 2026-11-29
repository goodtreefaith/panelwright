"use client";

// Incident Banner — single file, no dependencies besides React 18+.
// Copy this file into your app as components/incident-banner.tsx and render <IncidentBanner />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

type Sev = "minor" | "major" | "resolved";

const DATA: Record<Sev, { label: string; title: string; area: string; since: string }> = {
  minor: { label: "Degraded", title: "Slower dashboard loads", area: "Dashboard · EU-West", since: "Started 14:08 UTC" },
  major: { label: "Major outage", title: "Payments are failing", area: "Checkout · Global", since: "Started 14:21 UTC" },
  resolved: { label: "Resolved", title: "All systems operational", area: "No affected areas", since: "Resolved 15:02 UTC" },
};

export default function IncidentBanner({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sev, setSev] = useState<Sev>("minor");
  const [hidden, setHidden] = useState(false);
  const c = sev === "minor" ? t.warn : sev === "major" ? t.bad : t.ok;
  const d = DATA[sev];

  return (
    <div style={{ width: 360, fontFamily: SANS, boxSizing: "border-box" }}>
      {hidden ? (
        <div style={{ border: `1px dashed ${t.line}`, borderRadius: 12, padding: 16, textAlign: "center", fontSize: 11, fontFamily: MONO, color: t.muted }}>
          banner dismissed ·{" "}
          <button onClick={() => setHidden(false)} aria-label="Show banner again" style={{ border: 0, background: "transparent", color: t.accent, cursor: "pointer", font: "inherit" }}>
            show again
          </button>
        </div>
      ) : (
        <div
          style={{
            background: `${c}12`,
            border: `1px solid ${c}44`,
            borderRadius: 12,
            padding: 14,
            display: "flex",
            gap: 11,
            alignItems: "flex-start",
            color: t.ink,
          }}
        >
          <span style={{ position: "relative", width: 10, height: 10, marginTop: 4, flexShrink: 0 }}>
            <span style={{ position: "absolute", inset: 0, borderRadius: 999, background: c }} />
            {sev !== "resolved" && <span style={{ position: "absolute", inset: 0, borderRadius: 999, background: c, animation: "ibping 1.6s ease-out infinite" }} />}
          </span>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <span
                style={{
                  fontSize: 10,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  fontFamily: MONO,
                  color: c,
                  fontWeight: 600,
                }}
              >
                {d.label}
              </span>
              <span style={{ fontSize: 10, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{d.since}</span>
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em", marginTop: 3 }}>{d.title}</div>
            <div style={{ fontSize: 11, color: t.ink2, marginTop: 2 }}>
              Affected: <span style={{ color: t.ink }}>{d.area}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 9 }}>
              <button
                aria-label="View status page"
                style={{ border: 0, background: "transparent", padding: 0, color: c, fontSize: 11, fontWeight: 600, fontFamily: "inherit", cursor: "pointer" }}
              >
                View status
              </button>
              <span style={{ fontSize: 10.5, color: t.muted }}>Subscribe to updates</span>
            </div>
          </div>
          <button
            onClick={() => setHidden(true)}
            aria-label="Dismiss banner"
            style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 2, display: "grid", placeItems: "center" }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      )}

      <div style={{ display: "flex", gap: 4, marginTop: 9, alignItems: "center" }}>
        {(["minor", "major", "resolved"] as Sev[]).map((s) => (
          <button
            key={s}
            onClick={() => {
              setSev(s);
              setHidden(false);
            }}
            aria-label={`Show ${s} incident`}
            style={{
              border: `1px solid ${sev === s ? t.ink : t.line}`,
              background: sev === s ? t.ink : "transparent",
              color: sev === s ? t.bg : t.muted,
              borderRadius: 5,
              padding: "2px 7px",
              fontSize: 9.5,
              fontFamily: MONO,
              cursor: "pointer",
            }}
          >
            {s}
          </button>
        ))}
      </div>
      <style>{`@keyframes ibping{0%{transform:scale(1);opacity:.55}100%{transform:scale(2.6);opacity:0}}`}</style>
    </div>
  );
}
