"use client";

// Shared Album — single file, no dependencies besides React 18+.
// Copy this file into your app as components/shared-album.tsx and render <SharedAlbum />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = "ui-monospace, monospace";

type Tile = { id: number; hue: number; hue2: number; by: string; span: 1 | 2 };

const TILES: Tile[] = [
  { id: 1, hue: 204, hue2: 28, by: "Anya", span: 2 },
  { id: 2, hue: 150, hue2: 190, by: "Ravi", span: 1 },
  { id: 3, hue: 336, hue2: 20, by: "Anya", span: 1 },
  { id: 4, hue: 36, hue2: 12, by: "Sam", span: 1 },
  { id: 5, hue: 262, hue2: 214, by: "Ravi", span: 1 },
  { id: 6, hue: 188, hue2: 140, by: "Sam", span: 1 },
  { id: 7, hue: 14, hue2: 330, by: "Anya", span: 2 },
];

const PEOPLE: { name: string; hue: number; count: number }[] = [
  { name: "Anya", hue: 328, count: 74 },
  { name: "Ravi", hue: 212, count: 51 },
  { name: "Sam", hue: 36, count: 19 },
];

export default function SharedAlbum({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [open, setOpen] = useState<number | null>(null);
  const [filter, setFilter] = useState<string | null>(null);

  const shown = TILES.filter((x) => !filter || x.by === filter);
  const total = PEOPLE.reduce((n, p) => n + p.count, 0);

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
      <div style={{ display: "flex", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Lisbon, October</div>
          <div style={{ fontSize: 10, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums", marginTop: 1 }}>{total} photos · Oct 11–18</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex" }}>
          {PEOPLE.map((p, i) => (
            <span key={p.name} title={`${p.name} · ${p.count}`} style={{ width: 22, height: 22, borderRadius: 999, background: `hsl(${p.hue} 48% 52%)`, color: "#fff", fontSize: 9, fontWeight: 700, display: "grid", placeItems: "center", border: `2px solid ${t.bg}`, marginLeft: i ? -7 : 0, boxSizing: "content-box" }}>
              {p.name[0]}
            </span>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", gap: 5, marginTop: 11 }}>
        {[null, ...PEOPLE.map((p) => p.name)].map((n) => (
          <button
            key={n ?? "all"}
            aria-label={n ? `Show photos by ${n}` : "Show all photos"}
            onClick={() => setFilter(n)}
            style={{ border: `1px solid ${filter === n ? t.ink : t.line}`, background: filter === n ? t.ink : "transparent", color: filter === n ? t.bg : t.muted, borderRadius: 999, padding: "2px 9px", fontSize: 10, fontFamily: MONO, cursor: "pointer" }}
          >
            {n ?? "all"}
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gridAutoRows: 72, gap: 5, marginTop: 10 }}>
        {shown.map((x) => (
          <button
            key={x.id}
            aria-label={`Open photo ${x.id} by ${x.by}`}
            onClick={() => setOpen(open === x.id ? null : x.id)}
            style={{
              gridColumn: `span ${x.span}`,
              position: "relative",
              border: open === x.id ? `2px solid ${t.accent}` : `1px solid ${t.line}`,
              borderRadius: 8,
              padding: 0,
              overflow: "hidden",
              cursor: "pointer",
              background: `linear-gradient(145deg, hsl(${x.hue} 62% 70%), hsl(${x.hue2} 66% 62%))`,
              boxSizing: "border-box",
            }}
          >
            <span style={{ position: "absolute", left: 5, bottom: 5, width: 14, height: 14, borderRadius: 999, background: "rgba(0,0,0,.45)", color: "#fff", fontSize: 7.5, fontWeight: 700, display: "grid", placeItems: "center" }}>{x.by[0]}</span>
          </button>
        ))}
        <div style={{ gridColumn: "span 1", border: `1px dashed ${t.line}`, borderRadius: 8, display: "grid", placeItems: "center", color: t.muted, fontFamily: MONO, fontSize: 10, textAlign: "center", lineHeight: 1.3 }}>
          +{total - TILES.length}
          <br />
          more
        </div>
      </div>

      <div style={{ marginTop: 10, fontSize: 10.5, color: t.ink2, minHeight: 15 }}>
        {open !== null ? (
          <>
            Photo {open} · added by <b style={{ color: t.ink }}>{TILES.find((x) => x.id === open)?.by}</b>
          </>
        ) : (
          <span style={{ color: t.muted }}>Tap a photo to see who added it.</span>
        )}
      </div>

      <button style={{ marginTop: 10, width: "100%", height: 32, border: 0, borderRadius: 8, background: t.ink, color: t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer" }}>
        Add photos
      </button>
    </div>
  );
}
