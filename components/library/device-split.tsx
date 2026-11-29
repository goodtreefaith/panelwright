"use client";

// Device Split — single file, no dependencies besides React 18+.
// Copy this file into your app as components/device-split.tsx and render <DeviceSplit />.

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

const DEVICES: { key: string; label: string; count: number; delta: number; color: string; os: string }[] = [
  { key: "desktop", label: "Desktop", count: 21480, delta: -2.4, color: "#0a6c86", os: "macOS 46% · Windows 41% · Linux 13%" },
  { key: "mobile", label: "Mobile", count: 16920, delta: 5.8, color: "#7c8f2a", os: "iOS 58% · Android 42%" },
  { key: "tablet", label: "Tablet", count: 2610, delta: 0.7, color: "#c2611f", os: "iPadOS 81% · Android 19%" },
];

const ICONS: Record<string, string> = {
  desktop: "M3 5h14v9H3zM7 17h6M10 14v3",
  mobile: "M7 3h6a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM9 15h2",
  tablet: "M5 3h10a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM9 15h2",
};

// Small stroke arrow used for trend deltas (0 = up, 180 = down).
function Arrow({ deg = 0, size = 9 }: { deg?: number; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 10 10"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      style={{ display: "inline-block", verticalAlign: "-1px", transform: `rotate(${deg}deg)`, flexShrink: 0 }}
    >
      <path d="M5 8.5V1.8M2 4.6l3-3 3 3" />
    </svg>
  );
}

export default function DeviceSplit({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [active, setActive] = useState<string | null>(null);

  const total = DEVICES.reduce((a, d) => a + d.count, 0);
  const R = 52;
  const C = 2 * Math.PI * R;
  const gap = 3;
  let offset = 0;
  const segs = DEVICES.map((d) => {
    const len = (d.count / (total || 1)) * C;
    const seg = { d, len: Math.max(len - gap, 0), offset };
    offset += len;
    return seg;
  });
  const focus = DEVICES.find((d) => d.key === active) ?? null;

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Device split</div>
        <div style={{ marginLeft: "auto", fontSize: 10, color: t.muted }}>last 30 days</div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 14 }}>
        <svg width={132} height={132} viewBox="0 0 132 132" style={{ flexShrink: 0 }}>
          <g transform="rotate(-90 66 66)">
            <circle cx={66} cy={66} r={R} fill="none" stroke={t.panel} strokeWidth={14} />
            {segs.map(({ d, len, offset: off }) => (
              <circle
                key={d.key}
                cx={66}
                cy={66}
                r={R}
                fill="none"
                stroke={d.color}
                strokeWidth={active === d.key ? 17 : 14}
                strokeDasharray={`${len} ${C - len}`}
                strokeDashoffset={-off}
                opacity={active && active !== d.key ? 0.3 : 1}
                style={{ transition: "all .2s ease", cursor: "default" }}
                onMouseEnter={() => setActive(d.key)}
                onMouseLeave={() => setActive(null)}
              />
            ))}
          </g>
          <text x={66} y={64} textAnchor="middle" fontSize={22} fontWeight={600} fill={t.ink} style={{ fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>
            {focus ? `${((focus.count / (total || 1)) * 100).toFixed(0)}%` : `${(total / 1000).toFixed(1)}k`}
          </text>
          <text x={66} y={80} textAnchor="middle" fontSize={9} fontFamily={MONO} fill={t.muted} style={{ letterSpacing: "0.1em", textTransform: "uppercase" }}>
            {focus ? focus.label : "sessions"}
          </text>
        </svg>

        <div style={{ flex: 1, display: "grid", gap: 4 }}>
          {DEVICES.map((d) => (
            <div
              key={d.key}
              onMouseEnter={() => setActive(d.key)}
              onMouseLeave={() => setActive(null)}
              style={{
                padding: "6px 8px",
                borderRadius: 8,
                background: active === d.key ? t.panel : "transparent",
                transition: "background .12s ease",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5 }}>
                <svg width={14} height={14} viewBox="0 0 20 20" fill="none" stroke={d.color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                  <path d={ICONS[d.key]} />
                </svg>
                <span style={{ color: t.ink2 }}>{d.label}</span>
                <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: t.ink, fontVariantNumeric: "tabular-nums" }}>
                  {((d.count / (total || 1)) * 100).toFixed(1)}%
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "baseline", marginTop: 3, paddingLeft: 20, fontFamily: MONO, fontSize: 10, color: t.muted }}>
                <span style={{ fontVariantNumeric: "tabular-nums" }}>{d.count.toLocaleString()}</span>
                <span style={{ marginLeft: "auto", color: d.delta >= 0 ? t.ok : t.bad, fontVariantNumeric: "tabular-nums" }}>
                  <Arrow deg={d.delta >= 0 ? 0 : 180} /> {Math.abs(d.delta).toFixed(1)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 14, paddingTop: 11, borderTop: `1px solid ${t.line}`, fontSize: 10.5, color: t.muted, minHeight: 15 }}>
        {focus ? (
          <>
            <b style={{ color: t.ink2, fontWeight: 550 }}>{focus.label}</b> · {focus.os}
          </>
        ) : (
          "Hover a segment for OS breakdown"
        )}
      </div>
    </div>
  );
}
