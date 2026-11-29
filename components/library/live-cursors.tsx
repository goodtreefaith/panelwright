"use client";

// Live Cursors — single file, no dependencies besides React 18+.
// Copy this file into your app as components/live-cursors.tsx and render <LiveCursors />.

import { useEffect, useRef, useState } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = "ui-monospace, monospace";

type Cursor = { name: string; hue: number; x: number; y: number };
const W = 308;
const H = 190;

const WAYPOINTS: [number, number][][] = [
  [[40, 36], [150, 60], [210, 40], [96, 110]],
  [[220, 120], [170, 150], [250, 90], [200, 60]],
  [[80, 150], [60, 90], [130, 130], [180, 160]],
];

export default function LiveCursors({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [step, setStep] = useState(0);
  const [me, setMe] = useState<{ x: number; y: number } | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = setInterval(() => setStep((s) => s + 1), 1700);
    return () => clearInterval(id);
  }, []);

  const people: Cursor[] = [
    { name: "Mara", hue: 226 },
    { name: "Ken", hue: 152 },
    { name: "Ada", hue: 38 },
  ].map((p, i) => {
    const wp = WAYPOINTS[i][step % WAYPOINTS[i].length];
    return { ...p, x: wp[0], y: wp[1] };
  });

  const arrow = (c: string) => (
    <svg width="16" height="18" viewBox="0 0 16 18" style={{ display: "block", filter: "drop-shadow(0 1px 1px rgba(0,0,0,.25))" }}>
      <path d="M2 1l11 7.5-4.8 1.1L6.200 15z" fill={c} stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );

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
      <div style={{ display: "flex", alignItems: "center" }}>
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Wireframe · Home v4</div>
        <div style={{ marginLeft: "auto", display: "flex" }}>
          {people.map((p, i) => (
            <span key={p.name} style={{ marginLeft: i ? -6 : 0, width: 20, height: 20, borderRadius: 999, background: `hsl(${p.hue} 55% 52%)`, color: "#fff", display: "grid", placeItems: "center", fontSize: 8, fontWeight: 700, border: `2px solid ${t.bg}`, boxSizing: "border-box" }}>
              {p.name[0]}
            </span>
          ))}
        </div>
      </div>

      <div
        ref={boxRef}
        onMouseMove={(e) => {
          const r = boxRef.current?.getBoundingClientRect();
          if (r) setMe({ x: e.clientX - r.left, y: e.clientY - r.top });
        }}
        onMouseLeave={() => setMe(null)}
        style={{
          position: "relative",
          width: "100%",
          maxWidth: W,
          height: H,
          marginTop: 12,
          borderRadius: 10,
          background: t.panel,
          border: `1px solid ${t.line}`,
          overflow: "hidden",
          backgroundImage: `radial-gradient(circle at 1px 1px, ${t.line} 1px, transparent 0)`,
          backgroundSize: "16px 16px",
          cursor: "none",
        }}
      >
        <div style={{ position: "absolute", left: 22, top: 22, width: 120, height: 46, borderRadius: 8, background: t.bg, border: `1px solid ${t.line}` }} />
        <div style={{ position: "absolute", left: 160, top: 22, width: 110, height: 70, borderRadius: 8, background: `${t.accent}1c`, border: `1.5px solid ${t.accent}` }} />
        <div style={{ position: "absolute", left: 22, top: 84, width: 120, height: 14, borderRadius: 4, background: t.line }} />
        <div style={{ position: "absolute", left: 22, top: 106, width: 84, height: 14, borderRadius: 4, background: t.line }} />
        <div style={{ position: "absolute", left: 160, top: 112, width: 110, height: 40, borderRadius: 8, background: t.bg, border: `1px dashed ${t.muted}` }} />

        {people.map((p) => {
          const c = `hsl(${p.hue} 55% 52%)`;
          return (
            <div key={p.name} style={{ position: "absolute", left: 0, top: 0, transform: `translate(${p.x}px, ${p.y}px)`, transition: "transform 1.5s cubic-bezier(.4,.1,.2,1)", pointerEvents: "none" }}>
              {arrow(c)}
              <span style={{ position: "absolute", left: 12, top: 14, background: c, color: "#fff", fontSize: 9.5, fontWeight: 600, borderRadius: "3px 8px 8px 8px", padding: "2px 7px", whiteSpace: "nowrap" }}>{p.name}</span>
            </div>
          );
        })}

        {me && (
          <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${me.x}px, ${me.y}px)`, pointerEvents: "none" }}>
            {arrow(t.ink)}
            <span style={{ position: "absolute", left: 12, top: 14, background: t.ink, color: t.bg, fontSize: 9.5, fontWeight: 600, borderRadius: "3px 8px 8px 8px", padding: "2px 7px" }}>You</span>
          </div>
        )}
      </div>

      <div style={{ display: "flex", marginTop: 10, fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
        <span>{people.length + 1} collaborators</span>
        <span style={{ marginLeft: "auto" }}>{me ? `x ${Math.round(me.x)} · y ${Math.round(me.y)}` : "hover the canvas"}</span>
      </div>
    </div>
  );
}
