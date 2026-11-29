"use client";

// Format Toolbar — single file, no dependencies besides React 18+.
// Copy this file into your app as components/format-toolbar.tsx and render <FormatToolbar />.

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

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

const INITIAL_HTML = "<h3>Launch notes</h3><p>We shipped faster dashboards and a calmer dark mode. Select any text to see the bubble.</p><ul><li>Charts load twice as fast</li><li>New keyboard shortcuts</li></ul>";

type Marks = { bold: boolean; italic: boolean; under: boolean; strike: boolean; bullets: boolean; nums: boolean; block: string };
type Bubble = { x: number; y: number; below: boolean };

function countWords(s: string) {
  const m = s.match(/[A-Za-z0-9'’+-]+/g);
  return m ? m.length : 0;
}
function blockLabel(v: string) {
  const s = v.toLowerCase();
  if (s.includes("h")) return "Heading";
  if (s.includes("quote")) return "Quote";
  return "Paragraph";
}

const EMPTY: Marks = { bold: false, italic: false, under: false, strike: false, bullets: false, nums: false, block: "" };

export default function FormatToolbar({
  theme = "dark",
  accent = { h: 37, s: 0.63, v: 0.97 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const card = useRef<HTMLDivElement>(null);
  const editor = useRef<HTMLDivElement>(null);
  const saved = useRef<Range | null>(null);
  const [words, setWords] = useState(26);
  const [marks, setMarks] = useState<Marks>(EMPTY);
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const [menu, setMenu] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [url, setUrl] = useState("https://");
  const [note, setNote] = useState("");

  const sync = () => {
    const el = editor.current;
    if (!el || el.dataset.ready !== "1") return;
    const n = countWords(el.innerText || "");
    setWords((w) => (w === n ? w : n));
    const sel = window.getSelection();
    const inside = !!sel && !!sel.anchorNode && el.contains(sel.anchorNode);
    if (!inside || !sel) {
      setBubble(null);
      return;
    }
    setMarks({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      under: document.queryCommandState("underline"),
      strike: document.queryCommandState("strikeThrough"),
      bullets: document.queryCommandState("insertUnorderedList"),
      nums: document.queryCommandState("insertOrderedList"),
      block: String(document.queryCommandValue("formatBlock") || ""),
    });
    if (sel.isCollapsed || sel.rangeCount === 0) {
      setBubble(null);
      return;
    }
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    const host = card.current?.getBoundingClientRect();
    if (!host || (rect.width === 0 && rect.height === 0)) {
      setBubble(null);
      return;
    }
    const below = rect.top - host.top < 70;
    const next = {
      x: rect.left - host.left + rect.width / 2,
      y: below ? rect.bottom - host.top + 8 : rect.top - host.top - 8,
      below,
    };
    setBubble((prev) => {
      if (prev && Math.abs(prev.x - next.x) < 2 && Math.abs(prev.y - next.y) < 2 && prev.below === next.below) return prev;
      return next;
    });
  };

  const syncRef = useRef(sync);
  syncRef.current = sync;

  useEffect(() => {
    const el = editor.current;
    if (!el) return;
    el.innerHTML = INITIAL_HTML;
    el.dataset.ready = "1";
    setWords(countWords(el.innerText || ""));
  }, []);

  useEffect(() => {
    const onSel = () => syncRef.current();
    document.addEventListener("selectionchange", onSel);
    return () => document.removeEventListener("selectionchange", onSel);
  }, []);

  const focusEditor = () => editor.current?.focus();

  const cmd = (command: string, value?: string) => {
    focusEditor();
    document.execCommand(command, false, value);
    setMenu(false);
    sync();
  };

  const openLink = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) {
      setNote("Select text first");
      return;
    }
    saved.current = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
    setLinkOpen(true);
    setNote("");
  };

  const applyLink = () => {
    const sel = window.getSelection();
    const range = saved.current;
    if (range && sel) {
      sel.removeAllRanges();
      sel.addRange(range);
    }
    focusEditor();
    document.execCommand("createLink", false, url.trim() || "https://");
    setLinkOpen(false);
    setNote("Link added");
    sync();
  };

  const onEditorKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const meta = e.metaKey || e.ctrlKey;
    if (!meta) return;
    const k = e.key.toLowerCase();
    if (k === "b") {
      e.preventDefault();
      cmd("bold");
    } else if (k === "i") {
      e.preventDefault();
      cmd("italic");
    } else if (k === "u") {
      e.preventDefault();
      cmd("underline");
    } else if (k === "z") {
      e.preventDefault();
      cmd(e.shiftKey ? "redo" : "undo");
    }
  };

  const blockName = blockLabel(marks.block);

  return (
    <div
      ref={card}
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 14,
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
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3z" />
          <path d="m13.5 6.5 3 3" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Launch notes</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
          {words} {words === 1 ? "WORD" : "WORDS"}
        </span>
      </div>

      <div
        style={{
          marginTop: 10,
          display: "flex",
          alignItems: "center",
          gap: 2,
          padding: 3,
          borderRadius: 8,
          border: `1px solid ${t.line}`,
          background: t.sunken,
          position: "relative",
          overflow: "visible",
        }}
      >
        <div style={{ position: "relative" }}>
          <button
            type="button"
            aria-expanded={menu}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setMenu((v) => !v)}
            style={toolBtn(t, menu)}
          >
            {blockName}
            <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden><path d="M1.5 3 L4 5.5 L6.5 3" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
          </button>
          {menu && (
            <div
              style={{
                position: "absolute",
                top: 28,
                left: 0,
                zIndex: 5,
                minWidth: 120,
                padding: 4,
                borderRadius: 8,
                background: t.bg,
                border: `1px solid ${t.lineStrong}`,
                boxShadow: "0 12px 28px -16px rgba(0,0,0,0.7)",
              }}
            >
              {([
                ["Paragraph", "<p>"],
                ["Heading", "<h3>"],
                ["Quote", "<blockquote>"],
              ] as const).map(([label, tag]) => (
                <button
                  key={tag}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => cmd("formatBlock", tag)}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    border: 0,
                    borderRadius: 6,
                    background: blockName === label ? t.accentSoft : "transparent",
                    color: blockName === label ? t.accent : t.ink,
                    font: "inherit",
                    fontSize: 12,
                    padding: "6px 8px",
                    cursor: "pointer",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
        <Bar t={t} />
        <Mark t={t} on={marks.bold} label="Bold" onPress={() => cmd("bold")}>B</Mark>
        <Mark t={t} on={marks.italic} label="Italic" onPress={() => cmd("italic")}><span style={{ fontStyle: "italic" }}>I</span></Mark>
        <Mark t={t} on={marks.under} label="Underline" onPress={() => cmd("underline")}><span style={{ textDecoration: "underline" }}>U</span></Mark>
        <Mark t={t} on={marks.strike} label="Strikethrough" onPress={() => cmd("strikeThrough")}><span style={{ textDecoration: "line-through" }}>S</span></Mark>
        <Bar t={t} />
        <Mark t={t} on={marks.bullets} label="Bulleted list" onPress={() => cmd("insertUnorderedList")}>
          <ListIcon ordered={false} />
        </Mark>
        <Mark t={t} on={marks.nums} label="Numbered list" onPress={() => cmd("insertOrderedList")}>
          <ListIcon ordered />
        </Mark>
        <Bar t={t} />
        <Mark t={t} on={linkOpen} label="Link" onPress={openLink}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M10 13a5 5 0 0 0 7.1.1l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1" />
            <path d="M14 11a5 5 0 0 0-7.1-.1l-2 2a5 5 0 0 0 7.1 7.1l1.1-1.1" />
          </svg>
        </Mark>
        <Bar t={t} />
        <Mark t={t} on={false} label="Undo" onPress={() => cmd("undo")}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 1 1 0 12h-3" /></svg>
        </Mark>
        <Mark t={t} on={false} label="Redo" onPress={() => cmd("redo")}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="m15 14 5-5-5-5" /><path d="M20 9H10a6 6 0 1 0 0 12h3" /></svg>
        </Mark>
      </div>

      {linkOpen && (
        <div style={{ marginTop: 8, display: "flex", gap: 6, position: "relative" }}>
          <input
            autoFocus
            value={url}
            aria-label="Link URL"
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") applyLink();
              if (e.key === "Escape") setLinkOpen(false);
            }}
            style={{
              flex: 1,
              borderRadius: 7,
              border: `1px solid ${t.line}`,
              background: t.sunken,
              color: t.ink,
              font: "inherit",
              fontSize: 12,
              padding: "6px 8px",
              outline: "none",
            }}
          />
          <button type="button" onClick={applyLink} style={{ border: 0, borderRadius: 7, background: t.accent, color: t.dark ? "#141414" : "#fff", font: "inherit", fontSize: 12, fontWeight: 700, padding: "0 10px", cursor: "pointer" }}>
            Add
          </button>
        </div>
      )}

      <div
        ref={editor}
        contentEditable
        role="textbox"
        aria-multiline="true"
        aria-label="Launch notes"
        suppressContentEditableWarning
        onInput={sync}
        onKeyUp={sync}
        onMouseUp={sync}
        onKeyDown={onEditorKey}
        onMouseDown={() => setMenu(false)}
        style={{
          marginTop: 10,
          minHeight: 132,
          maxHeight: 180,
          overflow: "auto",
          borderRadius: 12,
          border: `1px solid ${t.line}`,
          background: t.sunken,
          padding: "10px 12px",
          fontSize: 12.5,
          lineHeight: 1.45,
          color: t.ink2,
          outline: "none",
          caretColor: t.accent,
          position: "relative",
        }}
      />

      {bubble && (
        <div
          style={{
            position: "absolute",
            left: bubble.x,
            top: bubble.y,
            transform: bubble.below ? "translate(-50%, 0)" : "translate(-50%, -100%)",
            display: "flex",
            gap: 2,
            padding: 3,
            borderRadius: 8,
            background: t.bg,
            border: `1px solid ${t.lineStrong}`,
            boxShadow: t.dark ? "0 10px 24px -14px rgba(0,0,0,0.9)" : "0 8px 18px -12px rgba(0,0,0,0.4)",
            zIndex: 6,
          }}
        >
          <Mark t={t} on={marks.bold} label="Bold" onPress={() => cmd("bold")}>B</Mark>
          <Mark t={t} on={marks.italic} label="Italic" onPress={() => cmd("italic")}><span style={{ fontStyle: "italic" }}>I</span></Mark>
          <Mark t={t} on={marks.under} label="Underline" onPress={() => cmd("underline")}><span style={{ textDecoration: "underline" }}>U</span></Mark>
        </div>
      )}

      <div style={{ marginTop: 8, fontFamily: MONO, fontSize: 10, color: note ? t.ink2 : t.muted, position: "relative" }}>
        {note || "⌘B, ⌘I, ⌘U · select text for quick formatting"}
      </div>
    </div>
  );
}

function toolBtn(t: ReturnType<typeof kit>, on: boolean) {
  return {
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    border: 0,
    borderRadius: 6,
    padding: "4px 7px",
    font: "inherit",
    fontSize: 11,
    fontWeight: 600,
    cursor: "pointer",
    background: on ? t.raised : "transparent",
    color: t.ink,
  } as const;
}

function Bar({ t }: { t: ReturnType<typeof kit> }) {
  return <span style={{ width: 1, height: 14, background: t.line, margin: "0 2px", flex: "0 0 auto" }} />;
}

function Mark({
  t,
  on,
  label,
  onPress,
  children,
}: {
  t: ReturnType<typeof kit>;
  on: boolean;
  label: string;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={on}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onPress}
      style={{
        width: 24,
        height: 24,
        border: 0,
        borderRadius: 5,
        padding: 0,
        display: "grid",
        placeItems: "center",
        cursor: "pointer",
        font: "inherit",
        fontSize: 12,
        fontWeight: 700,
        background: on ? t.accentSoft : "transparent",
        color: on ? t.accent : t.ink2,
        flex: "0 0 auto",
      }}
    >
      {children}
    </button>
  );
}

function ListIcon({ ordered }: { ordered: boolean }) {
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
      {ordered ? <path d="M2 3h1.2M2.2 3v3M2 6h1.4M2 8.2h1.6L2 11h2" /> : <path d="M3 3h.1M3 7h.1M3 11h.1" strokeLinecap="round" />}
      <path d="M6 3h6M6 7h6M6 11h6" strokeLinecap="round" />
    </svg>
  );
}
