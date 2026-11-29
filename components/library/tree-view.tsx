"use client";

// Tree View — single file, no dependencies besides React 18+.
// Copy this file into your app as components/tree-view.tsx and render <TreeView />.

import { useEffect, useRef, useState, type ReactNode } from "react";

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
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type FileN = { kind: "file"; id: string; name: string; kb: number };
type DirN = { kind: "dir"; id: string; name: string; children: Node[] };
type Node = FileN | DirN;

const TREE: Node[] = [
  {
    kind: "dir",
    id: "src",
    name: "src",
    children: [
      {
        kind: "dir",
        id: "widgets",
        name: "widgets",
        children: [
          { kind: "file", id: "podium", name: "Podium.tsx", kb: 12 },
          { kind: "file", id: "kanban", name: "Kanban.tsx", kb: 18 },
          { kind: "file", id: "mixer", name: "Mixer.tsx", kb: 15 },
        ],
      },
      { kind: "file", id: "main", name: "main.tsx", kb: 2 },
      { kind: "file", id: "styles", name: "styles.css", kb: 6 },
    ],
  },
  {
    kind: "dir",
    id: "public",
    name: "public",
    children: [
      { kind: "file", id: "favicon", name: "favicon.svg", kb: 2 },
      { kind: "file", id: "og", name: "og.png", kb: 18 },
    ],
  },
  { kind: "file", id: "readme", name: "README.md", kb: 4 },
  { kind: "file", id: "pkg", name: "package.json", kb: 1 },
];

function filesOf(nodes: Node[], out: FileN[] = []) {
  for (const n of nodes) {
    if (n.kind === "file") out.push(n);
    else filesOf(n.children, out);
  }
  return out;
}

function tally(node: Node, checked: Record<string, boolean>): { on: number; all: number } {
  if (node.kind === "file") return { on: checked[node.id] ? 1 : 0, all: 1 };
  return node.children.reduce(
    (a, c) => {
      const t = tally(c, checked);
      return { on: a.on + t.on, all: a.all + t.all };
    },
    { on: 0, all: 0 },
  );
}

export default function TreeView({
  theme = "dark",
  accent = { h: 40, s: 0.85, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const onInk = t.dark ? "#141414" : "#ffffff";
  const [open, setOpen] = useState<Record<string, boolean>>({ src: true, widgets: true, public: false });
  const [checked, setChecked] = useState<Record<string, boolean>>({ podium: true, mixer: true, readme: true });
  const [done, setDone] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  const selected = filesOf(TREE).filter((f) => checked[f.id]);
  const kb = selected.reduce((a, f) => a + f.kb, 0);
  const anyOpen = Object.values(open).some(Boolean);

  const toggleDir = (id: string) => setOpen((p) => ({ ...p, [id]: !p[id] }));
  const toggleFile = (id: string) => setChecked((p) => ({ ...p, [id]: !p[id] }));

  const branch = (nodes: Node[]): ReactNode =>
    nodes.map((n) => {
      const isDir = n.kind === "dir";
      const isOpen = isDir && !!open[n.id];
      const count = isDir ? tally(n, checked) : null;
      return (
        <div key={n.id}>
          <button
            aria-expanded={isDir ? isOpen : undefined}
            aria-pressed={!isDir ? !!checked[n.id] : undefined}
            onClick={() => (isDir ? toggleDir(n.id) : toggleFile(n.id))}
            style={{
              width: "100%",
              height: 28,
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "0 2px 0 2px",
              border: 0,
              borderRadius: 6,
              background: "transparent",
              color: t.ink,
              font: "inherit",
              fontSize: 12.5,
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            {isDir ? (
              <svg width="10" height="10" viewBox="0 0 10 10" style={{ transform: isOpen ? "rotate(90deg)" : "none", flexShrink: 0 }} aria-hidden>
                <path d="M3 2 L7 5 L3 8" fill="none" stroke={t.muted} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <Box on={!!checked[n.id]} accent={t.accent} ink={onInk} line={t.lineStrong} />
            )}
            {isDir && (
              <svg width="14" height="12" viewBox="0 0 14 12" aria-hidden>
                <path d="M1 2.2h4l1.2 1.3H13v7.2H1z" fill={t.accent} />
              </svg>
            )}
            <span style={{ flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{n.name}</span>
            <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
              {n.kind === "file" ? `${n.kb} KB` : `${count?.on ?? 0}/${count?.all ?? 0}`}
            </span>
          </button>
          {n.kind === "dir" && isOpen && (
            <div style={{ marginLeft: 12, paddingLeft: 8, borderLeft: `1px solid ${t.line}` }}>{branch(n.children)}</div>
          )}
        </div>
      );
    });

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
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 80, background: `radial-gradient(80% 100% at 50% 120%, ${t.accent}24, transparent 70%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="14" height="12" viewBox="0 0 14 12" aria-hidden>
          <path d="M1 2.2h4l1.2 1.3H13v7.2H1z" fill={t.accent} />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Export files</span>
        <button
          onClick={() =>
            setOpen(anyOpen ? { src: false, widgets: false, public: false } : { src: true, widgets: true, public: true })
          }
          style={{
            marginLeft: "auto",
            border: `1px solid ${t.line}`,
            background: t.raised,
            color: t.ink2,
            borderRadius: 999,
            padding: "4px 8px",
            font: "inherit",
            fontSize: 10.5,
            cursor: "pointer",
          }}
        >
          {anyOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>

      <div role="tree" style={{ position: "relative", marginTop: 10 }}>
        {branch(TREE)}
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 12, marginTop: 12 }}>
        <div>
          <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{kb} KB</div>
          <div style={{ marginTop: 3, fontSize: 11.5, color: t.muted }}>
            {selected.length} file{selected.length === 1 ? "" : "s"} selected
          </div>
        </div>
        <button
          disabled={selected.length === 0}
          onClick={() => {
            setDone(true);
            if (timer.current) window.clearTimeout(timer.current);
            timer.current = window.setTimeout(() => setDone(false), 1400);
          }}
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 6,
            height: 36,
            padding: "0 14px",
            border: 0,
            borderRadius: 12,
            background: t.accent,
            color: onInk,
            font: "inherit",
            fontSize: 13,
            fontWeight: 650,
            cursor: selected.length === 0 ? "default" : "pointer",
            opacity: selected.length === 0 ? 0.4 : 1,
            boxShadow: selected.length === 0 ? "none" : t.accentGlow,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={onInk} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M7 2v7M4.5 6.5 7 9l2.5-2.5M3 12h8" />
          </svg>
          {done ? "Exported" : "Export .zip"}
        </button>
      </div>
    </div>
  );
}

function Box({ on, accent, ink, line }: { on: boolean; accent: string; ink: string; line: string }) {
  return (
    <span
      aria-hidden
      style={{
        width: 14,
        height: 14,
        borderRadius: 4,
        flexShrink: 0,
        boxSizing: "border-box",
        background: on ? accent : "transparent",
        border: `1.5px solid ${on ? accent : line}`,
        display: "grid",
        placeItems: "center",
      }}
    >
      {on && (
        <svg width="10" height="10" viewBox="0 0 10 10">
          <path d="M2 5.2 L4.1 7.2 L8 2.8" fill="none" stroke={ink} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}
