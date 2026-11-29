"use client";

// Upload Queue — single file, no dependencies besides React 18+.
// Copy this file into your app as components/upload-queue.tsx and render <UploadQueue />.

import { useEffect, useState } from "react";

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

type File = { name: string; size: string; ext: string; progress: number; speed: string };

const START: File[] = [
  { name: "brand-kit.zip", size: "48.2 MB", ext: "zip", progress: 100, speed: "done" },
  { name: "hero-shot.png", size: "6.1 MB", ext: "png", progress: 100, speed: "done" },
  { name: "q4-report.pdf", size: "2.4 MB", ext: "pdf", progress: 74, speed: "3.1 MB/s" },
  { name: "logo-anim.mp4", size: "22.8 MB", ext: "mp4", progress: 38, speed: "5.4 MB/s" },
  { name: "notes.md", size: "12 KB", ext: "md", progress: 0, speed: "queued" },
];

const extColor = (t: (typeof THEME)["light"], ext: string): string =>
  ({ zip: t.warn, png: t.ok, pdf: t.bad, mp4: "#c2611f", md: t.muted } as Record<string, string>)[ext] ?? t.muted;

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
        <span style={{ fontSize: 9.5, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.muted }}>
          {done}/{files.length} complete
        </span>
        <button
          style={{
            marginLeft: "auto",
            border: `1px solid ${t.line}`,
            background: "transparent",
            color: t.muted,
            fontSize: 9.5,
            fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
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
                  background: `${extColor(t, f.ext)}18`,
                  color: extColor(t, f.ext),
                  display: "grid",
                  placeItems: "center",
                  fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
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
                  <span style={{ marginLeft: "auto", fontSize: 9, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', flexShrink: 0 }}>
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
                  <span style={{ fontSize: 8.5, color: finished ? t.ok : t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', width: 48, textAlign: "right" }}>
                    {f.speed}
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
          fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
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
