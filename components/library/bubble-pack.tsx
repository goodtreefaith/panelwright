"use client";

// Bubble Pack — single file, no dependencies besides React 18+.
// Copy this file into your app as components/bubble-pack.tsx and render <BubblePack />.

import { useMemo, useState } from "react";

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

type Cat = "Media" | "Games" | "Apps" | "Tools";

const APPS: { name: string; cat: Cat; revenue: number; users: number }[] = [
  { name: "Music", cat: "Media", revenue: 56, users: 120 },
  { name: "Video", cat: "Media", revenue: 44, users: 210 },
  { name: "Photos", cat: "Media", revenue: 28, users: 180 },
  { name: "Podcast", cat: "Media", revenue: 12, users: 40 },
  { name: "Puzzle", cat: "Games", revenue: 64, users: 90 },
  { name: "Racer", cat: "Games", revenue: 38, users: 70 },
  { name: "Arcade", cat: "Games", revenue: 16, users: 30 },
  { name: "Notes", cat: "Apps", revenue: 42, users: 260 },
  { name: "Mail", cat: "Apps", revenue: 30, users: 240 },
  { name: "Calendar", cat: "Apps", revenue: 18, users: 80 },
  { name: "Cards", cat: "Apps", revenue: 12, users: 55 },
  { name: "VPN", cat: "Tools", revenue: 48, users: 140 },
  { name: "Backup", cat: "Tools", revenue: 22, users: 45 },
  { name: "Scanner", cat: "Tools", revenue: 17, users: 35 },
  { name: "Sync", cat: "Tools", revenue: 12, users: 25 },
];

const CATS: Cat[] = ["Media", "Games", "Apps", "Tools"];
const CAT_L: Record<Cat, number> = { Games: 62, Media: 54, Apps: 46, Tools: 38 };

const W = 328;
const H = 248;

function pack(items: { name: string; r: number }[]) {
  const nodes = items.map((it, i) => {
    const ang = (i / items.length) * Math.PI * 2 - Math.PI / 2;
    const rad = 18 + (i % 5) * 8;
    return { ...it, x: W / 2 + Math.cos(ang) * rad, y: H / 2 + Math.sin(ang) * rad * 0.82 };
  });
  for (let k = 0; k < 260; k++) {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        if (!a || !b) continue;
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.01;
        const min = a.r + b.r + 3;
        if (d < min) {
          const push = (min - d) / 2;
          dx /= d;
          dy /= d;
          a.x -= dx * push;
          a.y -= dy * push;
          b.x += dx * push;
          b.y += dy * push;
        }
      }
    }
    for (const n of nodes) {
      n.x += (W / 2 - n.x) * 0.015;
      n.y += (H / 2 - n.y) * 0.015;
      n.x = Math.max(n.r + 1, Math.min(W - n.r - 1, n.x));
      n.y = Math.max(n.r + 1, Math.min(H - n.r - 1, n.y));
    }
  }
  return nodes;
}

export default function BubblePack({
  theme = "dark",
  accent = { h: 149, s: 0.77, v: 0.88 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100) => `hsl(${accent.h} ${s}% ${l}%)`;
  const [metric, setMetric] = useState<"revenue" | "users">("revenue");
  const [cat, setCat] = useState<Cat | null>(null);
  const [hover, setHover] = useState<string | null>(null);

  const visible = APPS.filter((a) => !cat || a.cat === cat);
  const values = visible.map((a) => (metric === "revenue" ? a.revenue : a.users));
  const max = Math.max(...values, 1);
  const laid = useMemo(() => {
    const sized = visible.map((a) => {
      const v = metric === "revenue" ? a.revenue : a.users;
      return { name: a.name, r: 13 + Math.sqrt(v / max) * 26 };
    });
    return pack(sized);
  }, [metric, cat, visible, max]);

  const total = visible.reduce((s, a) => s + (metric === "revenue" ? a.revenue : a.users), 0);
  const biggest = visible.reduce((b, a) => {
    const v = metric === "revenue" ? a.revenue : a.users;
    return v > b.v ? { name: a.name, v } : b;
  }, { name: "", v: 0 });
  const hovered = APPS.find((a) => a.name === hover);
  const hv = hovered ? (metric === "revenue" ? hovered.revenue : hovered.users) : 0;

  const money = (n: number) => (metric === "revenue" ? `$${n}k` : `${n}k`);
  const headline = metric === "revenue" ? `$${total}k` : total >= 1000 ? `${(total / 1000).toFixed(2)}M` : `${total}k`;

  const catTotal = (c: Cat) => APPS.filter((a) => a.cat === c).reduce((s, a) => s + (metric === "revenue" ? a.revenue : a.users), 0);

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(80% 50% at 50% 80%, ${t.accent}18, transparent 70%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <circle cx="6" cy="6" r="2.2" />
          <circle cx="14" cy="7" r="3" />
          <circle cx="8" cy="15" r="3.2" />
          <circle cx="17" cy="16" r="2.4" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>App portfolio</span>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            gap: 1,
            padding: 2,
            borderRadius: 7,
            background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
            border: `1px solid ${t.line}`,
          }}
        >
          {(["revenue", "users"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMetric(m)}
              aria-pressed={metric === m}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 8px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: metric === m ? t.raised : "transparent",
                color: metric === m ? t.ink : t.muted,
                boxShadow: metric === m ? `0 1px 0 ${t.lineStrong}` : "none",
                textTransform: "capitalize",
              }}
            >
              {m === "revenue" ? "Revenue" : "Users"}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em" }}>{headline}</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>
          {metric === "revenue" ? "revenue" : "users"} · {visible.length} apps
        </span>
      </div>
      <div style={{ position: "relative", marginTop: 2, fontSize: 11, color: t.muted, minHeight: 16 }}>
        {hovered ? `${hovered.name} · ${Math.round((hv / (total || 1)) * 100)}% of ${metric}` : "Hover a bubble for its share"}
      </div>

      <div style={{ position: "relative", height: H, marginTop: 4 }} onMouseLeave={() => setHover(null)}>
        {laid.map((n) => {
          const app = APPS.find((a) => a.name === n.name);
          if (!app) return null;
          const v = metric === "revenue" ? app.revenue : app.users;
          const hot = n.name === biggest.name;
          const dim = hover !== null && hover !== n.name;
          return (
            <div
              key={n.name}
              onMouseEnter={() => setHover(n.name)}
              style={{
                position: "absolute",
                left: n.x - n.r,
                top: n.y - n.r,
                width: n.r * 2,
                height: n.r * 2,
                borderRadius: n.r,
                background: A(t.dark ? CAT_L[app.cat] : 100 - CAT_L[app.cat] * 0.45),
                opacity: dim ? 0.28 : hot ? 1 : 0.82,
                boxShadow: hot ? t.accentGlow : "none",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                color: t.dark ? "#062116" : "#083222",
                cursor: "default",
              }}
            >
              {n.r > 18 && <span style={{ fontSize: n.r > 28 ? 12 : 10, fontWeight: 650, lineHeight: 1.1 }}>{app.name}</span>}
              {n.r > 24 && <span style={{ fontFamily: MONO, fontSize: 9, opacity: 0.8 }}>{money(v)}</span>}
            </div>
          );
        })}
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
        {CATS.map((c) => {
          const on = cat === c;
          return (
            <button
              key={c}
              onClick={() => setCat((cur) => (cur === c ? null : c))}
              aria-pressed={on}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                border: `1px solid ${on ? t.accent : t.line}`,
                background: t.sunken,
                color: t.ink,
                borderRadius: 20,
                padding: "5px 10px",
                font: "inherit",
                fontSize: 11,
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span style={{ width: 7, height: 7, borderRadius: 4, background: A(t.dark ? CAT_L[c] : 42) }} />
              <span>{c}</span>
              <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.ink2 }}>{money(catTotal(c))}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
