"use client";

// Live Visitors — single file, no dependencies besides React 18+.
// Copy this file into your app as components/live-visitors.tsx and render <LiveVisitors />.

import { useEffect, useState } from "react";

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

const COUNTRIES = [
  ["Philippines", 0.42],
  ["United States", 0.24],
  ["Japan", 0.14],
  ["Germany", 0.11],
  ["Other", 0.09],
] as const;

const PAGES = ["/", "/pricing", "/docs/quickstart", "/blog/ship-fast", "/changelog"];

export default function LiveVisitors({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [count, setCount] = useState(1284);
  const [bars, setBars] = useState<number[]>(() =>
    Array.from({ length: 28 }, (_, i) => 30 + Math.sin(i / 2.4) * 18 + Math.random() * 14),
  );

  useEffect(() => {
    const id = setInterval(() => {
      setCount((c) => Math.max(900, c + Math.round((Math.random() - 0.45) * 22)));
      setBars((b) => [...b.slice(1), Math.max(12, Math.min(88, b[b.length - 1] + (Math.random() - 0.5) * 26))]);
    }, 2200);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      style={{
        width: 348,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: 999,
            background: t.ok,
            boxShadow: `0 0 0 3px ${t.ok}22`,
            animation: "lvp 2s ease-in-out infinite",
          }}
        />
        <span style={{ fontSize: 12, fontWeight: 600 }}>Live right now</span>
        <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10, color: t.muted }}>
          updated 2s ago
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 6 }}>
        <span style={{ fontSize: 32, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {count.toLocaleString()}
        </span>
        <span style={{ fontSize: 11.5, color: t.muted }}>visitors on site</span>
      </div>

      <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 40, marginTop: 10 }}>
        {bars.map((b, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: `${b}%`,
              background: i === bars.length - 1 ? t.accent : t.accent,
              opacity: 0.22 + (i / bars.length) * 0.68,
              borderRadius: 1.5,
              transition: "height 0.5s ease",
            }}
          />
        ))}
      </div>

      <div style={{ marginTop: 14, borderTop: `1px solid ${t.line}`, paddingTop: 11 }}>
        <div style={{ fontSize: 9.5, textTransform: "uppercase", letterSpacing: "0.12em", color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', marginBottom: 7 }}>
          Top countries
        </div>
        <div style={{ display: "grid", gap: 5 }}>
          {COUNTRIES.map(([name, share]) => (
            <div key={name} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11 }}>
              <span style={{ color: t.ink2, width: 88 }}>{name}</span>
              <div style={{ flex: 1, height: 3, background: t.panel, borderRadius: 999 }}>
                <div style={{ width: `${share * 100 * 2}%`, height: "100%", background: t.ink2, opacity: 0.5, borderRadius: 999 }} />
              </div>
              <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10, color: t.muted, width: 34, textAlign: "right" }}>
                {Math.round(share * 100)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 11, display: "flex", gap: 5, flexWrap: "wrap" }}>
        {PAGES.map((p, i) => (
          <span
            key={p}
            style={{
              fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
              fontSize: 9.5,
              padding: "2px 6px",
              borderRadius: 4,
              background: i === 0 ? t.accent : t.panel,
              color: i === 0 ? "#fff" : t.muted,
              border: `1px solid ${i === 0 ? t.accent : t.line}`,
            }}
          >
            {p}
          </span>
        ))}
      </div>

      <style>{`@keyframes lvp{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
    </div>
  );
}
