"use client";

// Upload Queue — single file, no dependencies besides React 18+.
// Copy this file into your app as components/upload-queue.tsx and render <UploadQueue />.

import { useEffect, useState } from "react";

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

type File = { name: string; size: string; ext: string; progress: number; speed: string };

const START: File[] = [
  { name: "brand-kit.zip", size: "48.2 MB", ext: "zip", progress: 100, speed: "done" },
  { name: "hero-shot.png", size: "6.1 MB", ext: "png", progress: 100, speed: "done" },
  { name: "q4-report.pdf", size: "2.4 MB", ext: "pdf", progress: 74, speed: "3.1 MB/s" },
  { name: "logo-anim.mp4", size: "22.8 MB", ext: "mp4", progress: 38, speed: "5.4 MB/s" },
  { name: "notes.md", size: "12 KB", ext: "md", progress: 0, speed: "queued" },
];

const EXT_COLOR: Record<string, string> = {
  zip: "#b8791a",
  png: "#1f8a5b",
  pdf: "#c0453a",
  mp4: "#7a6fd6",
  md: "#8a857c",
};

export default function UploadQueue({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [files, setFiles] = useState<File[]>(START);

  useEffect(() => {
    const id = setInterval(() => {
      setFiles((prev) =>
        prev.map((f) => {
          if (f.progress >= 100) return f;
          const next = Math.min(100, f.progress + 4 + Math.random() * 6);
          return {
            ...f,
            progress: next,
            speed: next >= 100 ? "done" : f.speed === "queued" ? "1.8 MB/s" : f.speed,
          };
        }),
      );
    }, 700);
    return () => clearInterval(id);
  }, []);

  const active = files.filter((f) => f.progress < 100).length;
  const done = files.length - active;

  return (
    <div
      style={{
        width: 350,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      <div style={{ padding: "12px 14px", borderBottom: `1px solid ${t.line}`, display: "flex", alignItems: "center", gap: 7 }}>
        <span style={{ fontSize: 12, fontWeight: 600 }}>Uploading</span>
        <span style={{ fontSize: 9.5, fontFamily: "ui-monospace, monospace", color: t.muted }}>
          {done}/{files.length} complete
        </span>
        <button
          style={{
            marginLeft: "auto",
            border: `1px solid ${t.line}`,
            background: "transparent",
            color: t.muted,
            fontSize: 9.5,
            fontFamily: "ui-monospace, monospace",
            borderRadius: 4,
            padding: "2px 6px",
            cursor: "pointer",
          }}
        >
          {active ? "pause all" : "clear"}
        </button>
      </div>

      <div style={{ padding: "6px 0" }}>
        {files.map((f) => {
          const finished = f.progress >= 100;
          return (
            <div
              key={f.name}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                padding: "8px 14px",
                borderTop: `1px solid ${t.line}`,
              }}
            >
              <span
                style={{
                  width: 26,
                  height: 30,
                  borderRadius: 5,
                  background: `${EXT_COLOR[f.ext] ?? t.muted}18`,
                  color: EXT_COLOR[f.ext] ?? t.muted,
                  display: "grid",
                  placeItems: "center",
                  fontFamily: "ui-monospace, monospace",
                  fontSize: 8,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  flexShrink: 0,
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {f.ext}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                  <span style={{ fontSize: 11, color: t.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {f.name}
                  </span>
                  <span style={{ marginLeft: "auto", fontSize: 9, color: t.muted, fontFamily: "ui-monospace, monospace", flexShrink: 0 }}>
                    {f.size}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                  <div style={{ flex: 1, height: 3, borderRadius: 999, background: t.panel, overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${f.progress}%`,
                        height: "100%",
                        background: finished ? t.ok : t.accent,
                        transition: "width 0.6s ease",
                      }}
                    />
                  </div>
                  <span style={{ fontSize: 8.5, color: finished ? t.ok : t.muted, fontFamily: "ui-monospace, monospace", width: 48, textAlign: "right" }}>
                    {finished ? "✓ done" : f.speed}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          padding: "9px 14px",
          borderTop: `1px solid ${t.line}`,
          background: t.panel,
          fontSize: 9.5,
          fontFamily: "ui-monospace, monospace",
          color: t.muted,
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <span>to /assets/2026</span>
        <span style={{ color: t.accent }}>+ add files</span>
      </div>
    </div>
  );
}
