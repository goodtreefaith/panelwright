"use client";

// Build Layers — single file, no dependencies besides React 18+.
// Copy this file into your app as components/build-layers.tsx and render <BuildLayers />.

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
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Layer = { n: number; cmd: string; size: string; mb: number; sec: string };
const LAYERS: Layer[] = [
  { n: 1, cmd: "FROM node:22-alp…", size: "52.0 MB", mb: 52, sec: "cached" },
  { n: 2, cmd: "WORKDIR /app", size: "0 B", mb: 0, sec: "cached" },
  { n: 3, cmd: "COPY package*.js…", size: "400 KB", mb: 0.4, sec: "cached" },
  { n: 4, cmd: "RUN npm ci —omit…", size: "118 MB", mb: 118, sec: "cached" },
  { n: 5, cmd: "COPY src/ ./src", size: "3.1 MB", mb: 3.1, sec: "0.3s" },
  { n: 6, cmd: "RUN npm run build", size: "6.8 MB", mb: 6.8, sec: "8.2s" },
  { n: 7, cmd: 'CMD ["node", "di…', size: "0 B", mb: 0, sec: "0.1s" },
];

const CHANGES = ["src/", "package.json", "Nothing"] as const;
type Change = (typeof CHANGES)[number];

function rebuildFrom(change: Change) {
  if (change === "src/") return 5;
  if (change === "package.json") return 3;
  return 8;
}

export default function BuildLayers({
  theme = "dark",
  accent = { h: 223, s: 0.68, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [picked, setPicked] = useState(4);
  const [change, setChange] = useState<Change>("src/");
  const [built, setBuilt] = useState(false);
  const from = rebuildFrom(change);
  const cached = built ? 7 : LAYERS.filter((l) => l.n < from).length;
  const layer = LAYERS[picked - 1] ?? LAYERS[0];
  const share = Math.round((layer.mb / 180) * 100);
  const time = built ? "0.4s" : change === "Nothing" ? "0.4s" : "8.8s";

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
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinejoin="round" aria-hidden>
          <path d="M12 3 3 8l9 5 9-5-9-5Z" />
          <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em", fontFamily: MONO }}>api:1.8.3</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: t.ink2 }}>180 MB</span>
      </div>
      <div style={{ position: "relative", marginTop: 2, fontSize: 11, color: t.muted }}>{cached} of 7 layers from cache</div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{time}</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>build time</span>
      </div>

      <div style={{ position: "relative", marginTop: 8 }}>
        {LAYERS.map((l) => {
          const isCached = built || l.n < from;
          const on = picked === l.n;
          return (
            <button
              key={l.n}
              type="button"
              onClick={() => setPicked(l.n)}
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "16px 16px 1fr auto auto",
                gap: 6,
                alignItems: "center",
                padding: "4px 2px",
                border: 0,
                borderRadius: 6,
                background: on ? t.raised : "transparent",
                color: t.ink,
                font: "inherit",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 999,
                  border: `1.5px solid ${isCached ? t.muted : t.accent}`,
                  background: isCached ? "transparent" : t.accent,
                  boxShadow: !isCached && on ? t.accentGlow : "none",
                  display: "grid",
                  placeItems: "center",
                  color: isCached ? t.muted : t.dark ? "#0e1524" : "#fff",
                  fontSize: 8,
                }}
              >
                ✓
              </span>
              <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>{l.n}</span>
              <span style={{ fontFamily: MONO, fontSize: 11, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{l.cmd}</span>
              <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>{l.size}</span>
              <span style={{ fontFamily: MONO, fontSize: 10, color: isCached ? t.muted : t.accent, width: 42, textAlign: "right" }}>
                {isCached ? "cached" : l.sec}
              </span>
            </button>
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 10 }}>
        <div style={{ height: 6, borderRadius: 3, background: t.raised, overflow: "hidden" }}>
          <div style={{ width: `${Math.max(4, share)}%`, height: "100%", background: t.accent, boxShadow: t.accentGlow }} />
        </div>
        <div style={{ marginTop: 6, fontSize: 10.5, color: t.ink2 }}>
          Image 180 MB · <span style={{ color: t.ink }}>{layer.cmd.split(" ").slice(0, 3).join(" ")}</span> is {share}% of it. Pick a layer for details.
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
        <span style={{ fontSize: 11, color: t.muted }}>What changed</span>
        {CHANGES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => {
              setChange(c);
              setBuilt(false);
            }}
            style={{
              border: `1px solid ${change === c ? t.accent : t.line}`,
              background: change === c ? t.accentSoft : "transparent",
              color: change === c ? t.accent : t.ink2,
              borderRadius: 7,
              padding: "3px 8px",
              font: "inherit",
              fontFamily: MONO,
              fontSize: 10.5,
              cursor: "pointer",
            }}
          >
            {c}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setBuilt(true)}
        style={{
          position: "relative",
          marginTop: 12,
          width: "100%",
          height: 34,
          border: 0,
          borderRadius: 10,
          background: t.accent,
          color: t.dark ? "#0e1524" : "#fff",
          font: "inherit",
          fontSize: 12.5,
          fontWeight: 640,
          cursor: "pointer",
          boxShadow: t.accentGlow,
        }}
      >
        {built ? "Built · image up to date" : from > 7 ? "Build · all layers cached" : `Build · rebuild steps ${from}–7`}
      </button>
    </div>
  );
}
