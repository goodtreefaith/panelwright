"use client";

// Diff Viewer — single file, no dependencies besides React 18+.
// Copy this file into your app as components/diff-viewer.tsx and render <DiffViewer />.

import { useState, type CSSProperties } from "react";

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

type Line = { kind: "ctx" | "del" | "add"; old?: number; next?: number; text: string };
type Hunk = { id: string; header: string; lines: Line[] };

const HUNKS: Hunk[] = [
  {
    id: "rank",
    header: "@@ -12 +12 @@ export function rankPlayers",
    lines: [
      { kind: "ctx", old: 12, next: 12, text: "export function rankPlayers(list: Player[]) {" },
      { kind: "del", old: 13, text: "  return list.sort((a, b) => b.score - a.score);" },
      { kind: "add", next: 13, text: "  // copy first: never mutate props" },
      { kind: "add", next: 14, text: "  return [...list].sort((a, b) => b.score - a.score);" },
      { kind: "ctx", old: 15, next: 15, text: "}" },
    ],
  },
  {
    id: "medal",
    header: "@@ -31 +32 @@ const podiumHeights",
    lines: [
      { kind: "ctx", old: 32, next: 32, text: "const podium = [top[1], top[0], top[2]];" },
      { kind: "del", old: 32, text: "const heights = [74, 104, 56];" },
      { kind: "add", next: 33, text: "const heights = [104, 76, 56]; // by rank" },
      { kind: "del", old: 34, text: "const MEDAL = ['gold', 'silver', 'bronze'];" },
      { kind: "add", next: 35, text: "const MEDAL = ['gold', 'silver', 'bronze'] as const;" },
    ],
  },
];

const HIDDEN = ["import type { Player } from './types';", "const TOP = 3;", "", "function scoreOf(p: Player) {"];

export default function DiffViewer({
  theme = "dark",
  accent = { h: 148, s: 0.78, v: 0.87 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [mode, setMode] = useState<"Unified" | "Split">("Unified");
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<Record<string, "open" | "accepted" | "rejected">>({ rank: "open", medal: "open" });
  const adds = HUNKS.flatMap((h) => h.lines).filter((l) => l.kind === "add").length;
  const dels = HUNKS.flatMap((h) => h.lines).filter((l) => l.kind === "del").length;
  const left = HUNKS.filter((h) => state[h.id] === "open").length;

  function setAll(next: "accepted" | "rejected") {
    setState({ rank: next, medal: next });
  }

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
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <path d="M8 6h12M8 12h12M8 18h12" />
          <path d="M4 6h.01M4 12h.01M4 18h.01" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em", fontFamily: MONO }}>src/podium.ts</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
          {(["Unified", "Split"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: mode === m ? t.raised : "transparent",
                color: mode === m ? t.ink : t.muted,
                boxShadow: mode === m ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 8, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontFamily: MONO, fontSize: 18, fontWeight: 700, color: t.accent }}>+{adds}</span>
        <span style={{ fontFamily: MONO, fontSize: 18, fontWeight: 700, color: t.bad }}>−{dels}</span>
        <span style={{ fontSize: 11.5, color: t.ink2 }}>{left} of {HUNKS.length} hunks to review</span>
      </div>

      <button type="button" onClick={() => setOpen((v) => !v)} style={{ marginTop: 8, border: 0, background: "transparent", color: t.muted, font: "inherit", fontSize: 11, cursor: "pointer", padding: 0 }}>
        {open ? "▾" : "▸"} {HIDDEN.length} unchanged lines
      </button>
      {open && (
        <pre style={{ margin: "4px 0 0", fontFamily: MONO, fontSize: 10.5, color: t.muted, lineHeight: 1.45 }}>{HIDDEN.join("\n")}</pre>
      )}

      {HUNKS.map((h) => {
        const st = state[h.id] ?? "open";
        return (
          <div key={h.id} style={{ marginTop: 8, opacity: st === "open" ? 1 : 0.55 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted, flex: 1 }}>{h.header}</span>
              <button type="button" onClick={() => setState((s) => ({ ...s, [h.id]: "rejected" }))} style={mini(t, false)}>Reject</button>
              <button type="button" onClick={() => setState((s) => ({ ...s, [h.id]: "accepted" }))} style={mini(t, true)}>
                ✓ {st === "accepted" ? "Accepted" : "Accept"}
              </button>
            </div>
            {mode === "Unified" ? (
              <div style={{ marginTop: 4, borderRadius: 8, overflow: "hidden", border: `1px solid ${t.line}` }}>
                {h.lines.map((l, i) => (
                  <div key={i} style={{ display: "grid", gridTemplateColumns: "28px 1fr", background: bg(t, l.kind), color: l.kind === "ctx" ? t.ink2 : t.dark ? (l.kind === "del" ? "#ffd0c8" : "#d8ffe9") : t.ink }}>
                    <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted, textAlign: "right", padding: "2px 6px" }}>{l.next ?? l.old}</span>
                    <span style={{ fontFamily: MONO, fontSize: 10.5, padding: "2px 6px", whiteSpace: "pre" }}>
                      {l.kind === "add" ? "+ " : l.kind === "del" ? "− " : "  "}
                      {l.text}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ marginTop: 4, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4 }}>
                <Pane t={t} lines={h.lines.filter((l) => l.kind !== "add")} side="old" />
                <Pane t={t} lines={h.lines.filter((l) => l.kind !== "del")} side="new" />
              </div>
            )}
          </div>
        );
      })}

      <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 11, color: t.ink2 }}>Review each hunk, or accept the rest at once.</span>
        <button
          type="button"
          onClick={() => setAll("accepted")}
          style={{
            marginLeft: "auto",
            height: 28,
            border: 0,
            borderRadius: 8,
            background: t.accent,
            color: t.dark ? "#062418" : "#fff",
            font: "inherit",
            fontSize: 11.5,
            fontWeight: 650,
            padding: "0 10px",
            cursor: "pointer",
            boxShadow: t.accentGlow,
          }}
        >
          ✓ Accept all
        </button>
      </div>
    </div>
  );
}

function bg(t: ReturnType<typeof kit>, kind: Line["kind"]) {
  if (kind === "add") return t.dark ? "#123528" : "#e5f7ee";
  if (kind === "del") return t.dark ? "#3a221c" : "#fde8e4";
  return "transparent";
}

function mini(t: ReturnType<typeof kit>, yes: boolean): CSSProperties {
  return {
    border: 0,
    borderRadius: 7,
    background: yes ? t.accent : t.raised,
    color: yes ? (t.dark ? "#062418" : "#fff") : t.ink2,
    font: "inherit",
    fontSize: 10.5,
    padding: "3px 7px",
    cursor: "pointer",
  };
}

function Pane({ t, lines, side }: { t: ReturnType<typeof kit>; lines: Line[]; side: "old" | "new" }) {
  return (
    <div style={{ borderRadius: 8, overflow: "hidden", border: `1px solid ${t.line}`, background: t.sunken }}>
      <div style={{ fontFamily: MONO, fontSize: 9, color: t.muted, padding: "3px 6px" }}>{side}</div>
      {lines.map((l, i) => (
        <div key={i} style={{ fontFamily: MONO, fontSize: 9.5, padding: "1px 6px", background: bg(t, l.kind), color: t.ink2, whiteSpace: "pre", overflow: "hidden" }}>
          {l.text}
        </div>
      ))}
    </div>
  );
}
