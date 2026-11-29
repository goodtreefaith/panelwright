"use client";

// Referral Progress — single file, no dependencies besides React 18+.
// Copy this file into your app as components/referral-progress.tsx and render <ReferralProgress />.

import { useEffect, useRef, useState } from "react";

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

const GOAL = 5;
const LINK = "northwind.app/r/maya-4f2k";
const TIERS: { at: number; reward: string }[] = [
  { at: 1, reward: "1 free month" },
  { at: 3, reward: "Founder badge" },
  { at: 5, reward: "$50 credit" },
];

export default function ReferralProgress({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [count, setCount] = useState(3);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const copy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) navigator.clipboard.writeText(`https://${LINK}`).catch(() => undefined);
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  };

  const pct = (count / GOAL) * 100;
  const next = TIERS.find((x) => x.at > count);

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 30, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.03em" }}>{count}</span>
        <span style={{ fontSize: 13, color: t.muted }}>of {GOAL} invites joined</span>
        <button
          aria-label="Simulate a new referral"
          onClick={() => setCount((c) => (c >= GOAL ? 0 : c + 1))}
          style={{ marginLeft: "auto", border: `1px solid ${t.line}`, background: "transparent", color: t.muted, borderRadius: 6, padding: "2px 7px", fontSize: 10.5, fontFamily: count >= GOAL ? "inherit" : MONO, cursor: "pointer" }}
        >
          {count >= GOAL ? "Reset" : "+1"}
        </button>
      </div>
      <div style={{ fontSize: 11, color: t.ink2, marginTop: 3 }}>
        {next ? `${next.at - count} more to unlock ${next.reward}` : "All rewards unlocked. Nice work."}
      </div>

      <div style={{ position: "relative", marginTop: 24, height: 6, borderRadius: 999, background: t.line }}>
        <div style={{ width: `${pct}%`, height: "100%", borderRadius: 999, background: t.accent, transition: "width .35s ease" }} />
        {TIERS.map((x) => {
          const hit = count >= x.at;
          return (
            <div key={x.at} style={{ position: "absolute", left: `${(x.at / GOAL) * 100}%`, top: "50%", transform: "translate(-50%, -50%)" }}>
              <div style={{ width: 16, height: 16, borderRadius: 999, background: hit ? t.accent : t.bg, border: `2px solid ${hit ? t.accent : t.line}`, display: "grid", placeItems: "center", color: t.bg, boxSizing: "border-box", transition: "all .25s ease" }}>
                {hit && (
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ position: "relative", height: 34, marginTop: 8 }}>
        {TIERS.map((x) => (
          <div
            key={x.at}
            style={{
              position: "absolute",
              left: `${(x.at / GOAL) * 100}%`,
              transform: x.at === GOAL ? "translateX(-100%)" : "translateX(-50%)",
              textAlign: x.at === GOAL ? "right" : "center",
              whiteSpace: "nowrap",
            }}
          >
            <div style={{ fontSize: 10.5, fontWeight: 550, color: count >= x.at ? t.ink : t.muted }}>{x.reward}</div>
            <div style={{ fontSize: 9, fontFamily: MONO, color: t.muted }}>{x.at} invite{x.at > 1 ? "s" : ""}</div>
          </div>
        ))}
      </div>

      <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted, marginTop: 14 }}>Your link</div>
      <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
        <div style={{ flex: 1, minWidth: 0, height: 32, boxSizing: "border-box", display: "flex", alignItems: "center", padding: "0 10px", background: t.panel, border: `1px solid ${t.line}`, borderRadius: 8, fontSize: 11, fontFamily: MONO, color: t.ink2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {LINK}
        </div>
        <button
          onClick={copy}
          aria-label="Copy referral link"
          style={{ height: 32, padding: "0 13px", border: 0, borderRadius: 8, background: copied ? t.ok : t.ink, color: t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer", transition: "background .15s", minWidth: 62 }}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}
