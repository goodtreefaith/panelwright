"use client";

// Diff Viewer — single file, no dependencies besides React 18+.
// Copy this file into your app as components/diff-viewer.tsx and render <DiffViewer />.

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
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

type Row =
  | { kind: "ctx" | "add" | "del"; a?: number; b?: number; text: string }
  | { kind: "fold"; count: number; id: string };

const ROWS: Row[] = [
  { kind: "fold", count: 14, id: "f1" },
  { kind: "ctx", a: 15, b: 15, text: "export async function getUser(id: string) {" },
  { kind: "del", a: 16, text: "  const res = await fetch(`/api/users/${id}`);" },
  { kind: "del", a: 17, text: "  return res.json();" },
  { kind: "add", b: 16, text: "  const res = await fetch(`/api/users/${id}`, {" },
  { kind: "add", b: 17, text: "    headers: { authorization: `Bearer ${token}` }," },
  { kind: "add", b: 18, text: "  });" },
  { kind: "add", b: 19, text: "  if (!res.ok) throw new HttpError(res.status);" },
  { kind: "add", b: 20, text: "  return (await res.json()) as User;" },
  { kind: "ctx", a: 18, b: 21, text: "}" },
  { kind: "fold", count: 32, id: "f2" },
];

export default function DiffViewer({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [open, setOpen] = useState<Record<string, boolean>>({});

  const adds = ROWS.filter((r) => r.kind === "add").length;
  const dels = ROWS.filter((r) => r.kind === "del").length;

  const tint = (k: string) => (k === "add" ? `${t.ok}1c` : k === "del" ? `${t.bad}1c` : "transparent");
  const sign = (k: string) => (k === "add" ? "+" : k === "del" ? "−" : " ");
  const signColor = (k: string) => (k === "add" ? t.ok : k === "del" ? t.bad : t.muted);

  return (
    <div
      style={{
        width: 380,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", background: t.panel, borderBottom: `1px solid ${t.line}` }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
          <path d="M14 3v5h5" />
        </svg>
        <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 600 }}>lib/api/users.ts</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10.5, fontVariantNumeric: "tabular-nums" }}>
          <span style={{ color: t.ok }}>+{adds}</span> <span style={{ color: t.bad }}>−{dels}</span>
        </span>
      </div>

      <div style={{ fontFamily: MONO, fontSize: 10.5, lineHeight: 1.8, padding: "6px 0", background: theme === "dark" ? "#0e1214" : t.bg }}>
        {ROWS.map((r, i) => {
          if (r.kind === "fold") {
            const expanded = open[r.id];
            return (
              <button
                key={i}
                aria-label={`${expanded ? "Collapse" : "Expand"} ${r.count} unchanged lines`}
                onClick={() => setOpen((s) => ({ ...s, [r.id]: !s[r.id] }))}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  width: "100%",
                  border: "none",
                  borderTop: `1px solid ${t.line}`,
                  borderBottom: `1px solid ${t.line}`,
                  background: `${t.accent}10`,
                  color: t.accent,
                  fontFamily: MONO,
                  fontSize: 10,
                  padding: "1px 14px",
                  cursor: "pointer",
                  textAlign: "left",
                  margin: "3px 0",
                }}
              >
                <span>⋯</span>
                <span>{expanded ? "hide" : "show"} {r.count} unchanged lines</span>
              </button>
            );
          }
          return (
            <div key={i} style={{ display: "flex", background: tint(r.kind), whiteSpace: "pre" }}>
              <span style={{ width: 30, textAlign: "right", color: t.muted, opacity: 0.75, fontVariantNumeric: "tabular-nums", flexShrink: 0 }}>{r.a ?? ""}</span>
              <span style={{ width: 30, textAlign: "right", color: t.muted, opacity: 0.75, fontVariantNumeric: "tabular-nums", flexShrink: 0 }}>{r.b ?? ""}</span>
              <span style={{ width: 18, textAlign: "center", color: signColor(r.kind), flexShrink: 0 }}>{sign(r.kind)}</span>
              <span style={{ color: r.kind === "ctx" ? t.ink2 : t.ink, overflow: "hidden", textOverflow: "ellipsis" }}>{r.text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
