"use client";

// Settings Toggles — single file, no dependencies besides React 18+.
// Copy this file into your app as components/settings-toggles.tsx and render <SettingsToggles />.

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

type Row = { id: string; label: string; sub?: string; icon: "bell" | "speaker" | "badge" | "mail" | "tray" | "at" };

const ROWS: Row[] = [
  { id: "push", label: "Push notifications", icon: "bell" },
  { id: "sounds", label: "Sounds", icon: "speaker" },
  { id: "badge", label: "Badge count", icon: "badge" },
  { id: "email", label: "Email", icon: "mail" },
  { id: "digest", label: "Weekly digest", sub: "Mondays, 9:00", icon: "tray" },
  { id: "mentions", label: "Only @mentions", sub: "Mute everything else", icon: "at" },
];

const INITIAL: Record<string, boolean> = {
  push: true,
  sounds: false,
  badge: true,
  email: true,
  digest: true,
  mentions: false,
};

export default function SettingsToggles({
  theme = "dark",
  accent = { h: 221, s: 0.69, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [master, setMaster] = useState(true);
  const [on, setOn] = useState<Record<string, boolean>>(INITIAL);

  const count = master ? ROWS.filter((r) => on[r.id]).length : 0;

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
        position: "relative",
        overflow: "hidden",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M6 9a6 6 0 0 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9" />
          <path d="M10 20a2 2 0 0 0 4 0" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Notifications</span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 6, marginTop: 12 }}>
        <span style={{ fontSize: 32, fontWeight: 640, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>{count}</span>
        <span style={{ fontSize: 13, color: t.ink2 }}>of 6 on</span>
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 12,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 12px",
          borderRadius: 12,
          background: master ? t.accentSoft : t.raised,
          border: `1px solid ${master ? t.accent : t.line}`,
        }}
      >
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 640 }}>Allow notifications</div>
          <div style={{ marginTop: 2, fontSize: 11, color: t.ink2 }}>You'll hear from us</div>
        </div>
        <Switch on={master} label="Allow notifications" t={t} onClick={() => setMaster((v) => !v)} />
      </div>

      <div style={{ position: "relative", marginTop: 6, opacity: master ? 1 : 0.45 }}>
        {ROWS.map((row) => {
          const checked = Boolean(on[row.id]) && master;
          return (
            <div key={row.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 4px" }}>
              <span
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  background: checked ? t.accentSoft : t.raised,
                  display: "grid",
                  placeItems: "center",
                  flex: "none",
                }}
              >
                <Glyph icon={row.icon} color={checked ? t.accent : t.muted} />
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 580 }}>{row.label}</div>
                {row.sub && <div style={{ marginTop: 1, fontSize: 11, color: t.muted }}>{row.sub}</div>}
              </div>
              <Switch
                on={checked}
                label={row.label}
                disabled={!master}
                t={t}
                onClick={() => master && setOn((prev) => ({ ...prev, [row.id]: !prev[row.id] }))}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Switch({
  on,
  label,
  disabled,
  t,
  onClick,
}: {
  on: boolean;
  label: string;
  disabled?: boolean;
  t: ReturnType<typeof kit>;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      style={{
        width: 38,
        height: 22,
        borderRadius: 999,
        border: 0,
        padding: 2,
        flex: "none",
        cursor: disabled ? "default" : "pointer",
        background: on ? t.accent : t.raised,
        boxShadow: on ? t.accentGlow : `inset 0 0 0 1px ${t.lineStrong}`,
      }}
    >
      <span
        style={{
          display: "block",
          width: 18,
          height: 18,
          borderRadius: "50%",
          background: on ? "#fff" : t.dark ? "#cfcfcd" : "#fff",
          transform: on ? "translateX(16px)" : "translateX(0)",
          transition: "transform .16s ease",
          boxShadow: "0 1px 2px rgba(0,0,0,0.3)",
        }}
      />
    </button>
  );
}

function Glyph({ icon, color }: { icon: Row["icon"]; color: string }) {
  const p = { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  if (icon === "bell") {
    return (
      <svg {...p}>
        <path d="M6 9a6 6 0 0 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9" />
        <path d="M10 20a2 2 0 0 0 4 0" />
      </svg>
    );
  }
  if (icon === "speaker") {
    return (
      <svg {...p}>
        <path d="M4 10v4h3l4 3V7L7 10H4Z" />
        <path d="M16 9a4 4 0 0 1 0 6" />
      </svg>
    );
  }
  if (icon === "badge") {
    return (
      <svg {...p}>
        <circle cx="12" cy="12" r="7" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    );
  }
  if (icon === "mail") {
    return (
      <svg {...p}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </svg>
    );
  }
  if (icon === "tray") {
    return (
      <svg {...p}>
        <path d="M4 13h4a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2h4" />
        <path d="M5 6h14l2 7v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6l2-7Z" />
      </svg>
    );
  }
  return (
    <svg {...p}>
      <circle cx="12" cy="12" r="3" />
      <path d="M16 8c2 1.2 3 3 3 4.5M8 8C6 9.2 5 11 5 12.5" />
      <path d="M12 2v2M12 20v2M4 12H2M22 12h-2" />
    </svg>
  );
}
