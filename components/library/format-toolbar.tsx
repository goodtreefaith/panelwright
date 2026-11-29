"use client";

// Format Toolbar — single file, no dependencies besides React 18+.
// Copy this file into your app as components/format-toolbar.tsx and render <FormatToolbar />.

import { useState } from "react";
import type { ReactNode } from "react";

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

type Fmt = "bold" | "italic" | "underline" | "ul" | "ol" | "link";
type Align = "left" | "center" | "right";

const stroke = (d: string): ReactNode => (
  <svg width="14" height="14" viewBox="0 0 14 14">
    <path d={d} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ICONS: Record<Fmt | Align, ReactNode> = {
  bold: stroke("M4 2.5 H7.5 A2.2 2.2 0 0 1 7.5 7 H4 Z M4 7 H8.2 A2.2 2.2 0 0 1 8.2 11.5 H4 Z"),
  italic: stroke("M9 2.5 H6 M8 11.5 H5 M8.4 2.5 L5.6 11.5"),
  underline: stroke("M4 2.5 V6.5 A3 3 0 0 0 10 6.5 V2.5 M3 12 H11"),
  ul: stroke("M5.5 4 H12 M5.5 7 H12 M5.5 10 H12 M2.5 4 H2.6 M2.5 7 H2.6 M2.5 10 H2.6"),
  ol: stroke("M6 4 H12 M6 7 H12 M6 10 H12 M2 3.2 L3 2.7 V5.3 M2 8.2 H3.6 L2 10.2 H3.7"),
  link: stroke("M6 8 L8 6 M5.2 6.6 L4 7.8 A2 2 0 0 0 6.8 10.6 L8 9.4 M8.8 7.4 L10 6.2 A2 2 0 0 0 7.2 3.4 L6 4.6"),
  left: stroke("M2.5 3.5 H11.5 M2.5 6 H8 M2.5 8.5 H11.5 M2.5 11 H8"),
  center: stroke("M2.5 3.5 H11.5 M4.3 6 H9.7 M2.5 8.5 H11.5 M4.3 11 H9.7"),
  right: stroke("M2.5 3.5 H11.5 M6 6 H11.5 M2.5 8.5 H11.5 M6 11 H11.5"),
};

const FORMATS: { id: Fmt; label: string }[] = [
  { id: "bold", label: "Bold" },
  { id: "italic", label: "Italic" },
  { id: "underline", label: "Underline" },
];
const LISTS: { id: Fmt; label: string }[] = [
  { id: "ul", label: "Bulleted list" },
  { id: "ol", label: "Numbered list" },
  { id: "link", label: "Link" },
];
const ALIGNS: { id: Align; label: string }[] = [
  { id: "left", label: "Align left" },
  { id: "center", label: "Align center" },
  { id: "right", label: "Align right" },
];

export default function FormatToolbar({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [on, setOn] = useState<Set<Fmt>>(new Set<Fmt>(["bold"]));
  const [align, setAlign] = useState<Align>("left");

  const toggle = (f: Fmt) =>
    setOn((p) => {
      const n = new Set(p);
      if (f === "ul") n.delete("ol");
      if (f === "ol") n.delete("ul");
      if (n.has(f)) n.delete(f);
      else n.add(f);
      return n;
    });

  const btn = (active: boolean) => ({
    width: 28,
    height: 28,
    borderRadius: 7,
    border: "none",
    background: active ? `${t.accent}22` : "transparent",
    color: active ? t.accent : t.ink2,
    display: "grid",
    placeItems: "center",
    cursor: "pointer",
    padding: 0,
    transition: "background 0.12s ease, color 0.12s ease",
  });
  const sep = <div style={{ width: 1, height: 16, background: t.line, margin: "0 3px" }} />;

  const words = ["Welcome", "to", "the", "Q4", "planning", "doc."];
  const isList = on.has("ul") || on.has("ol");

  return (
    <div
      style={{
        width: 344,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Editor toolbar</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          {on.size} active
        </span>
      </div>

      <div
        role="toolbar"
        aria-label="Text formatting"
        style={{ display: "flex", alignItems: "center", gap: 1, marginTop: 12, padding: 4, borderRadius: 10, background: t.panel, border: `1px solid ${t.line}` }}
      >
        {FORMATS.map((f) => (
          <button key={f.id} aria-label={f.label} aria-pressed={on.has(f.id)} onClick={() => toggle(f.id)} style={btn(on.has(f.id))}>
            {ICONS[f.id]}
          </button>
        ))}
        {sep}
        {LISTS.map((f) => (
          <button key={f.id} aria-label={f.label} aria-pressed={on.has(f.id)} onClick={() => toggle(f.id)} style={btn(on.has(f.id))}>
            {ICONS[f.id]}
          </button>
        ))}
        {sep}
        {ALIGNS.map((a) => (
          <button key={a.id} aria-label={a.label} aria-pressed={align === a.id} onClick={() => setAlign(a.id)} style={btn(align === a.id)}>
            {ICONS[a.id]}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 12, minHeight: 92, padding: 14, borderRadius: 10, border: `1px solid ${t.line}`, textAlign: align }}>
        <div
          style={{
            fontSize: 14,
            lineHeight: 1.55,
            color: t.ink,
            fontWeight: on.has("bold") ? 700 : 400,
            fontStyle: on.has("italic") ? "italic" : "normal",
            textDecoration: on.has("underline") ? "underline" : "none",
          }}
        >
          {isList ? (
            <ul style={{ margin: 0, padding: align === "left" ? "0 0 0 18px" : 0, listStylePosition: "inside", listStyleType: on.has("ol") ? "decimal" : "disc" }}>
              {["Review roadmap", "Confirm budgets", "Assign owners"].map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          ) : (
            words.map((w, i) => (
              <span key={i} style={{ color: on.has("link") && i >= 3 ? t.accent : t.ink, textDecoration: on.has("link") && i >= 3 ? "underline" : undefined }}>
                {w}{" "}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
