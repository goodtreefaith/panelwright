"use client";

// Treemap — single file, no dependencies besides React 18+.
// Copy this file into your app as components/treemap.tsx and render <Treemap />.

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

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

type Node = { name: string; value: number; children?: Node[] };

const GROUPS: Node[] = [
  { name: "Media", value: 309, children: [{ name: "Video", value: 140 }, { name: "Audio", value: 92 }, { name: "Images", value: 77 }] },
  { name: "Datasets", value: 212, children: [{ name: "Events", value: 110 }, { name: "Users", value: 62 }, { name: "Product", value: 40 }] },
  { name: "Backups", value: 104, children: [{ name: "Daily", value: 64 }, { name: "Weekly", value: 40 }] },
  { name: "Builds", value: 68, children: [{ name: "iOS", value: 30 }, { name: "Android", value: 22 }, { name: "Web", value: 16 }] },
  { name: "Logs", value: 21, children: [{ name: "API", value: 12 }, { name: "Jobs", value: 9 }] },
];

const TOTAL = GROUPS.reduce((s, g) => s + g.value, 0);

export default function Treemap({
  theme = "dark",
  accent = { h: 222, s: 0.68, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100) => `hsl(${accent.h} ${s}% ${l}%)`;
  const [open, setOpen] = useState<string | null>(null);
  const group = GROUPS.find((g) => g.name === open) ?? null;
  const headline = group ? group.value : TOTAL;
  const shades = [66, 50, 42, 34, 28];

  const tile = (node: Node, shade: number, glow: boolean, canOpen: boolean) => (
    <button
      key={node.name}
      type="button"
      onClick={() => { if (canOpen) setOpen(node.name); }}
      style={{
        flex: node.value,
        position: "relative",
        minWidth: 0,
        border: 0,
        borderRadius: 8,
        padding: 0,
        cursor: canOpen ? "pointer" : "default",
        background: shade >= 64 ? t.accent : A(t.dark ? shade : Math.max(36, shade - 8)),
        color: "#f5f5f4",
        textAlign: "left",
        boxShadow: glow ? t.accentGlow : "none",
      }}
    >
      <span style={{ position: "absolute", left: 10, right: 8, bottom: 10 }}>
        <span style={{ display: "block", fontSize: node.value < 30 ? 11 : 13, fontWeight: 650 }}>{node.name}</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 2, fontSize: 12, fontVariantNumeric: "tabular-nums", opacity: 0.92 }}>
          {node.value} GB
          {canOpen && (
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
              <path d="M3 2h5v5M8 2 2.5 7.5" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          )}
        </span>
      </span>
    </button>
  );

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
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <rect x="3" y="3" width="8" height="18" rx="1.4" />
          <rect x="13" y="3" width="8" height="8" rx="1.4" />
          <rect x="13" y="13" width="8" height="8" rx="1.4" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Workspace</span>
        <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace', fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
          {group ? `${group.children?.length ?? 0} ITEMS` : `${GROUPS.length} GROUPS`}
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{headline}</span>
        <span style={{ fontSize: 13, color: t.ink2 }}>GB {group ? `in ${group.name}` : "in total"}</span>
      </div>
      <div style={{ position: "relative", marginTop: 4, display: "flex", alignItems: "center", gap: 8 }}>
        {group ? (
          <button type="button" onClick={() => setOpen(null)} style={{ border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 12, cursor: "pointer", padding: 0 }}>
            ← All groups
          </button>
        ) : (
          <span style={{ fontSize: 12, color: t.muted }}>Click a group to open it</span>
        )}
      </div>

      <div style={{ position: "relative", marginTop: 12, height: 220 }}>
        {group ? (
          <div style={{ display: "flex", gap: 4, height: "100%" }}>
            {(group.children ?? []).map((child, i) => tile(child, Math.max(30, 62 - i * 10), i === 0, false))}
          </div>
        ) : (
          <div style={{ display: "flex", gap: 4, height: "100%" }}>
            {tile(GROUPS[0], shades[0], true, true)}
            {tile(GROUPS[1], shades[1], false, true)}
            <div style={{ flex: GROUPS[2].value + GROUPS[3].value + GROUPS[4].value, display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ flex: GROUPS[2].value, display: "flex" }}>{tile(GROUPS[2], shades[2], false, true)}</div>
              <div style={{ flex: GROUPS[3].value + GROUPS[4].value, display: "flex", gap: 4 }}>
                {tile(GROUPS[3], shades[3], false, true)}
                {tile(GROUPS[4], shades[4], false, true)}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
