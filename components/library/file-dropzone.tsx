"use client";

// File Dropzone — single file, no dependencies besides React 18+.
// Copy this file into your app as components/file-dropzone.tsx and render <FileDropzone />.

import { useRef, useState } from "react";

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
const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPT = ".pdf,.png,.jpg,.jpeg,.docx";

type Entry = { id: number; name: string; size: number; error: string | null };

const fmtSize = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const ext = (n: string) => (n.split(".").pop() ?? "").toUpperCase().slice(0, 4);

export default function FileDropzone({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [over, setOver] = useState(false);
  const [files, setFiles] = useState<Entry[]>([
    { id: 1, name: "Q4-board-report.pdf", size: 2516582, error: null },
  ]);
  const nextId = useRef(2);
  const input = useRef<HTMLInputElement>(null);

  const add = (list: FileList | null) => {
    if (!list) return;
    const entries: Entry[] = Array.from(list).map((f) => {
      const okType = ACCEPT.split(",").some((e) => f.name.toLowerCase().endsWith(e));
      const error = !okType ? "Unsupported type" : f.size > MAX_BYTES ? "Over 10 MB" : null;
      return { id: nextId.current++, name: f.name, size: f.size, error };
    });
    setFiles((p) => [...entries, ...p].slice(0, 5));
  };

  return (
    <div
      style={{
        width: 330,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Attachments</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{files.length}/5 files</span>
      </div>

      <div
        role="button"
        tabIndex={0}
        aria-label="Drop files here or press Enter to browse"
        onClick={() => input.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            input.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          add(e.dataTransfer.files);
        }}
        style={{
          marginTop: 12,
          padding: "22px 16px",
          textAlign: "center",
          borderRadius: 12,
          border: `1.5px dashed ${over ? t.accent : t.muted}`,
          background: over ? t.panel : "transparent",
          cursor: "pointer",
          outline: "none",
          transition: "background 0.15s ease, border-color 0.15s ease",
        }}
      >
        <div
          style={{
            width: 42,
            height: 42,
            margin: "0 auto",
            borderRadius: 999,
            background: over ? t.accent : t.panel,
            color: over ? t.bg : t.accent,
            display: "grid",
            placeItems: "center",
            transition: "background 0.15s ease, color 0.15s ease",
          }}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10 13V4M6.5 7.5 10 4l3.5 3.5M4 12.5v2.2a1.3 1.3 0 0 0 1.3 1.3h9.4a1.3 1.3 0 0 0 1.3-1.3v-2.2" />
          </svg>
        </div>
        <div style={{ fontSize: 13, fontWeight: 600, marginTop: 10 }}>{over ? "Release to upload" : "Drag files here"}</div>
        <div style={{ fontSize: 11.5, color: t.muted, marginTop: 2 }}>
          or <span style={{ color: t.accent, textDecoration: "underline" }}>browse your computer</span>
        </div>
        <div style={{ fontSize: 10, fontFamily: MONO, color: t.muted, marginTop: 10, letterSpacing: "0.04em" }}>
          PDF · PNG · JPG · DOCX — max 10 MB each
        </div>
        <input
          ref={input}
          type="file"
          multiple
          accept={ACCEPT}
          aria-label="Choose files"
          onChange={(e) => {
            add(e.target.files);
            e.target.value = "";
          }}
          style={{ display: "none" }}
        />
      </div>

      {files.length > 0 && (
        <div style={{ display: "grid", gap: 6, marginTop: 12 }}>
          {files.map((f) => (
            <div
              key={f.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "7px 10px",
                borderRadius: 9,
                background: t.panel,
                border: `1px solid ${f.error ? t.bad : t.line}`,
              }}
            >
              <span
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 6,
                  background: t.bg,
                  border: `1px solid ${t.line}`,
                  display: "grid",
                  placeItems: "center",
                  fontSize: 8.5,
                  fontFamily: MONO,
                  color: f.error ? t.bad : t.accent,
                  flexShrink: 0,
                }}
              >
                {ext(f.name)}
              </span>
              <span style={{ minWidth: 0, flex: 1 }}>
                <span style={{ display: "block", fontSize: 11.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f.name}</span>
                <span style={{ display: "block", fontSize: 10, color: f.error ? t.bad : t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
                  {f.error ?? fmtSize(f.size)}
                </span>
              </span>
              <button
                aria-label={`Remove ${f.name}`}
                onClick={() => setFiles((p) => p.filter((x) => x.id !== f.id))}
                style={{ border: "none", background: "transparent", color: t.muted, cursor: "pointer", lineHeight: 0, padding: 4, borderRadius: 6 }}
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 4 L12 12 M12 4 L4 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
