"use client";

// Status Page — single file, no dependencies besides React 18+.
// Copy this file into your app as components/status-page.tsx and render <StatusPage />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const DAYS = 90;
const END = Date.UTC(2026, 10, 29);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type Svc = { name: string; uptime: string; state: "up" | "degraded"; marks: number[] };

const SERVICES: Svc[] = [
  { name: "API", uptime: "99.98%", state: "up", marks: [48] },
  { name: "Dashboard", uptime: "99.89%", state: "up", marks: [18, 19, 61] },
  { name: "Webhooks", uptime: "99.81%", state: "degraded", marks: [12, 28, 55, 70, 78, 82, 84, 85, 86, 88] },
  { name: "AI summaries", uptime: "99.96%", state: "up", marks: [33, 34] },
];

function dayLabel(index: number) {
  const d = new Date(END - (DAYS - 1 - index) * 86400000);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

export default function StatusPage({
  theme = "dark",
  accent = { h: 40, s: 0.75, v: 0.92 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [hover, setHover] = useState<{ s: number; d: number } | null>(null);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const wash = `hsl(${accent.h} ${accent.s * 100}% ${t.dark ? 66 : 46}% / 0.08)`;
  const onInk = t.dark ? "#141414" : "#ffffff";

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
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(120% 50% at 50% -10%, ${wash}, transparent 55%)` }} />}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinejoin="round" aria-hidden>
            <path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>System status</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>UPDATED JUST NOW</span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
          <span style={{ fontSize: 32, fontWeight: 680, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>99.90%</span>
          <span style={{ fontSize: 12.5, color: t.ink2 }}>uptime, last 90 days</span>
        </div>

        <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8, borderRadius: 8, padding: "7px 10px", background: `${t.warn}18`, border: `1px solid ${t.warn}55`, color: t.warn }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
            <path d="M12 3 2 20h20z" />
            <path d="M12 10v4M12 17h.01" />
          </svg>
          <span style={{ fontSize: 12, fontWeight: 650 }}>Degraded: Webhooks</span>
        </div>

        <div style={{ display: "grid", gap: 14, marginTop: 16 }}>
          {SERVICES.map((svc, s) => {
            const hot = hover && hover.s === s ? hover.d : null;
            const degraded = svc.state === "degraded";
            return (
              <div key={svc.name}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 650 }}>{svc.name}</span>
                  <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: degraded ? t.warn : t.ok }}>
                    <span style={{ width: 6, height: 6, borderRadius: 99, background: degraded ? t.warn : t.ok }} />
                    {degraded ? "Degraded" : "Operational"}
                  </span>
                </div>
                <div style={{ display: "flex", gap: 1.5, height: 22, marginTop: 6 }} onMouseLeave={() => setHover(null)}>
                  {Array.from({ length: DAYS }, (_, i) => {
                    const bad = svc.marks.includes(i);
                    const on = hot === i;
                    return (
                      <div
                        key={i}
                        onMouseEnter={() => setHover({ s, d: i })}
                        style={{
                          flex: 1,
                          borderRadius: 1,
                          background: bad ? t.warn : t.ok,
                          opacity: hot === null || on ? 1 : 0.45,
                          transform: on ? "scaleY(1.15)" : "none",
                        }}
                      />
                    );
                  })}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                  <span>90 days ago</span>
                  <span style={{ color: t.ink2 }}>
                    {hot === null ? `${svc.uptime} uptime` : `${dayLabel(hot)} · ${svc.marks.includes(hot) ? "Degraded" : "Operational"}`}
                  </span>
                  <span>Today</span>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 16, paddingTop: 12, borderTop: `1px solid ${t.line}` }}>
          <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>PAST INCIDENTS</div>
          <div style={{ marginTop: 8, padding: 10, borderRadius: 12, background: t.dark ? "rgba(255,255,255,0.03)" : t.sunken, border: `1px solid ${t.line}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>Nov 21</span>
              <span style={{ fontSize: 12.5, fontWeight: 650 }}>Webhook delivery delays</span>
              <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 4, borderRadius: 99, border: `1px solid ${t.warn}55`, color: t.warn, fontSize: 10, padding: "2px 7px" }}>
                <span style={{ width: 5, height: 5, borderRadius: 99, background: t.warn }} />
                Monitoring
              </span>
            </div>
            <p style={{ margin: "6px 0 0", fontSize: 11.5, lineHeight: 1.45, color: t.ink2 }}>
              Deliveries to some EU endpoints are delayed by up to 4 minutes. A fix is deployed and we are watching the queue.
            </p>
          </div>
        </div>

        <div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px solid ${t.line}` }}>
          <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>EMAIL UPDATES</div>
          {subscribed ? (
            <div style={{ marginTop: 8, fontSize: 12, color: t.ink2 }}>You&apos;re on the list. We&apos;ll write when status changes.</div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email.includes("@")) setSubscribed(true);
              }}
              style={{ display: "flex", gap: 6, marginTop: 8 }}
            >
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                required
                placeholder="ada@northwind.io"
                aria-label="Email"
                style={{
                  flex: 1,
                  minWidth: 0,
                  background: t.sunken,
                  border: `1px solid ${t.line}`,
                  borderRadius: 8,
                  color: t.ink,
                  font: "inherit",
                  fontSize: 12,
                  padding: "8px 10px",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
              <button type="submit" style={{ border: 0, borderRadius: 8, background: t.accent, color: onInk, font: "inherit", fontSize: 12, fontWeight: 680, padding: "8px 10px", cursor: "pointer" }}>
                Subscribe
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
