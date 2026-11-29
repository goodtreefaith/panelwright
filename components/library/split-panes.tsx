"use client";

// Split Panes — single file, no dependencies besides React 18+.
// Copy this file into your app as components/split-panes.tsx and render <SplitPanes />.

import { useRef, useState, type PointerEvent } from "react";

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
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

type Mode = "default" | "focus" | "review" | "debug";
const SNIPPETS: Record<string, string> = {
  "App.tsx": "export default function App() {\n  const [n, setN] = useState(0)\n  return <Chart value={n} />;\n}",
  "Chart.tsx": "export function Chart({ value }) {\n  const h = 40 + value\n  return <div style={{ height: h }} />;\n}",
  "package.json": '{\n  "name": "workspace",\n  "private": true\n}',
};

const PRESETS: Record<Mode, { files: number; preview: number; editor: number }> = {
  default: { files: 0.26, preview: 0.3, editor: 0.62 },
  focus: { files: 0, preview: 0, editor: 1 },
  review: { files: 0.34, preview: 0, editor: 1 },
  debug: { files: 0, preview: 0, editor: 0.55 },
};

export default function SplitPanes({
  theme = "dark",
  accent = { h: 225, s: 0.66, v: 0.97 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const shade = (l: number) => `hsl(${accent.h} ${accent.s * 100}% ${l}%)`;
  const box = useRef<HTMLDivElement>(null);
  const center = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode | "custom">("default");
  const [files, setFiles] = useState(PRESETS.default.files);
  const [preview, setPreview] = useState(PRESETS.default.preview);
  const [editor, setEditor] = useState(PRESETS.default.editor);
  const [file, setFile] = useState("App.tsx");

  const apply = (m: Mode) => {
    setMode(m);
    setFiles(PRESETS[m].files);
    setPreview(PRESETS[m].preview);
    setEditor(PRESETS[m].editor);
  };
  const dragFiles = (e: PointerEvent<HTMLDivElement>) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const dragPreview = (e: PointerEvent<HTMLDivElement>) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPreviewMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    let right = (r.right - e.clientX) / (r.width || 1);
    if (right < 0.08) right = 0;
    setPreview(clamp(right, 0, 0.5));
    setMode("custom");
  };
  const onEditorMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const r = center.current?.getBoundingClientRect();
    if (!r) return;
    let f = (e.clientY - r.top) / (r.height || 1);
    if (f > 0.9) f = 1;
    if (f < 0.18) f = 0.18;
    setEditor(clamp(f, 0.18, 1));
    setMode("custom");
  };

  const code = SNIPPETS[file] ?? "";
  const mid = Math.max(0.2, 1 - files - preview);

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 14,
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

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 9h18" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Workspace</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
          {(["default", "focus", "review", "debug"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-label={`${m} layout`}
              aria-pressed={mode === m}
              onClick={() => apply(m)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 6px",
                font: "inherit",
                fontSize: 9,
                textTransform: "capitalize",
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

      <div ref={box} style={{ position: "relative", display: "flex", height: 214, marginTop: 10, gap: 0 }}>
        {files > 0 && (
          <div style={{ width: `${files * 100}%`, minWidth: 0, borderRadius: 10, border: `1px solid ${t.line}`, background: t.sunken, padding: 8, boxSizing: "border-box", overflow: "hidden" }}>
            <div style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.12em", color: t.muted }}>FILES</div>
            <Folder label="src" t={t} />
            {["App.tsx", "Chart.tsx"].map((name) => (
              <FileButton key={name} name={name} active={file === name} nested accent={t.accent} ink={t.ink2} onClick={() => setFile(name)} />
            ))}
            <Folder label="public" t={t} />
            <FileButton name="package.json" active={file === "package.json"} nested={false} accent={t.accent} ink={t.ink2} onClick={() => setFile("package.json")} />
          </div>
        )}

        <Divider
          axis="col"
          label="Resize files"
          t={t}
          onPointerDown={dragFiles}
          onPointerMove={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const r = box.current?.getBoundingClientRect();
            if (!r) return;
            let f = (e.clientX - r.left) / (r.width || 1);
            if (f < 0.08) f = 0;
            setFiles(clamp(f, 0, 0.55));
            setMode("custom");
          }}
          onDoubleClick={() => {
            setFiles(files < 0.05 ? 0.26 : 0);
            setMode("custom");
          }}
        />

        <div ref={center} style={{ flex: mid, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <div style={{ flex: editor, minHeight: 0, borderRadius: 10, border: `1px solid ${t.line}`, background: t.sunken, padding: 8, boxSizing: "border-box", overflow: "hidden" }}>
            <div style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.12em", color: t.muted }}>{file.toUpperCase()}</div>
            <div style={{ marginTop: 6 }}>
              {code.split("\n").map((line, i) => (
                <div key={i} style={{ fontFamily: MONO, fontSize: 8.5, lineHeight: 1.45, whiteSpace: "pre", color: t.ink2 }}>
                  {colorize(line, t.accent, t.ok, t.ink2)}
                </div>
              ))}
            </div>
          </div>
          {editor < 0.98 && (
            <>
              <Divider
                axis="row"
                label="Resize terminal"
                t={t}
                onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
                onPointerMove={onEditorMove}
                onDoubleClick={() => {
                  setEditor(1);
                  setMode("custom");
                }}
              />
              <div style={{ flex: 1, minHeight: 0, borderRadius: 10, border: `1px solid ${t.line}`, background: t.sunken, padding: 8, boxSizing: "border-box", overflow: "hidden" }}>
                <div style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.12em", color: t.muted }}>TERMINAL</div>
                <div style={{ marginTop: 6, fontFamily: MONO, fontSize: 9.5, color: t.ink2 }}>
                  <span style={{ color: t.accent }}>›</span> npm run dev
                </div>
                <div style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted }}>ready in 312 ms ·</div>
              </div>
            </>
          )}
        </div>

        <Divider
          axis="col"
          label="Resize preview"
          t={t}
          onPointerDown={(e) => {
            dragPreview(e);
          }}
          onPointerMove={onPreviewMove}
          onDoubleClick={() => {
            setPreview(preview < 0.05 ? 0.3 : 0);
            setMode("custom");
          }}
        />

        {preview > 0 && (
          <div style={{ width: `${preview * 100}%`, minWidth: 0, borderRadius: 10, border: `1px solid ${t.line}`, background: t.sunken, padding: 8, boxSizing: "border-box", overflow: "hidden" }}>
            <div style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.12em", color: t.muted }}>PREVIEW</div>
            <div style={{ marginTop: 8, height: 36, borderRadius: 8, background: `linear-gradient(100deg, ${shade(42)}, ${shade(66)})` }} />
            <div style={{ marginTop: 8, height: 4, width: "78%", borderRadius: 2, background: t.lineStrong }} />
            <div style={{ marginTop: 5, height: 4, width: "54%", borderRadius: 2, background: t.lineStrong }} />
            <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 36, marginTop: 10 }}>
              {[40, 70, 52, 88, 60].map((h, i) => (
                <div key={i} style={{ flex: 1, height: `${h}%`, borderRadius: 2, background: t.accent, opacity: i === 3 ? 1 : 0.45 }} />
              ))}
            </div>
          </div>
        )}
      </div>

      <div style={{ position: "relative", marginTop: 8, fontSize: 10, color: t.muted }}>
        Drag a divider · drag to the edge to collapse · double-click to restore
      </div>
    </div>
  );
}

function Divider({
  axis,
  label,
  t,
  onPointerDown,
  onPointerMove,
  onDoubleClick,
}: {
  axis: "col" | "row";
  label: string;
  t: ReturnType<typeof kit>;
  onPointerDown: (e: PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (e: PointerEvent<HTMLDivElement>) => void;
  onDoubleClick: () => void;
}) {
  const col = axis === "col";
  return (
    <div
      role="separator"
      aria-orientation={col ? "vertical" : "horizontal"}
      aria-label={label}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onDoubleClick={onDoubleClick}
      onKeyDown={(e) => {
        if (e.key === "Enter") onDoubleClick();
      }}
      style={{
        flex: col ? "none" : undefined,
        width: col ? 10 : "100%",
        height: col ? "100%" : 10,
        cursor: col ? "col-resize" : "row-resize",
        display: "grid",
        placeItems: "center",
        touchAction: "none",
        outline: "none",
      }}
    >
      <span style={{ width: col ? 3 : 22, height: col ? 22 : 3, borderRadius: 2, background: t.lineStrong }} />
    </div>
  );
}

function Folder({ label, t }: { label: string; t: ReturnType<typeof kit> }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 6, fontSize: 10, color: t.ink2 }}>
      <svg width="10" height="10" viewBox="0 0 24 24" fill={t.muted} aria-hidden>
        <path d="M3 7h6l2 2h10v10H3V7Z" />
      </svg>
      {label}
    </div>
  );
}

function FileButton({
  name,
  active,
  nested,
  accent,
  ink,
  onClick,
}: {
  name: string;
  active: boolean;
  nested: boolean;
  accent: string;
  ink: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={name}
      aria-pressed={active}
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 4,
        width: "100%",
        marginTop: 3,
        marginLeft: nested ? 10 : 0,
        padding: "2px 0",
        border: 0,
        background: "transparent",
        color: active ? accent : ink,
        font: "inherit",
        fontSize: 10,
        cursor: "pointer",
        textAlign: "left",
      }}
    >
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M6 3h8l4 4v14H6V3Z" />
      </svg>
      {name}
    </button>
  );
}

function colorize(line: string, accent: string, ok: string, ink: string) {
  const parts = line.split(/(\s+|[(){}<>=;,])/);
  return parts.map((part, i) => {
    const kw = /^(export|default|function|const|return)$/.test(part);
    const num = /^\d+$/.test(part);
    return (
      <span key={i} style={{ color: kw ? accent : num ? ok : ink }}>
        {part}
      </span>
    );
  });
}
