"use client";

// File Dropzone — single file, no dependencies besides React 18+.
// Copy this file into your app as components/file-dropzone.tsx and render <FileDropzone />.

import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";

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
const MAX = 10 * 1024 * 1024;

type Row = { id: string; name: string; size: number; progress: number; error?: string };

const SAMPLES: Row[] = [
  { id: "s1", name: "brand-mark.png", size: 184 * 1024, progress: 0 },
  { id: "s2", name: "campus-map.jpg", size: Math.round(2.4 * 1024 * 1024), progress: 0 },
  { id: "s3", name: "orientation.gif", size: 860 * 1024, progress: 0 },
];

function allowed(file: File) {
  const name = file.name.toLowerCase();
  return file.type === "image/png" || file.type === "image/jpeg" || file.type === "image/gif" || /\.(png|jpe?g|gif)$/.test(name);
}
function formatSize(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FileDropzone({
  theme = "dark",
  accent = { h: 191, s: 0.74, v: 0.89 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const deep = `hsl(${accent.h} ${accent.s * 100}% ${t.dark ? 32 : 36}%)`;
  const input = useRef<HTMLInputElement>(null);
  const depth = useRef(0);
  const seq = useRef(1);
  const [hot, setHot] = useState(false);
  const [files, setFiles] = useState<Row[]>([]);

  const pending = files.some((f) => !f.error && f.progress < 100);
  useEffect(() => {
    if (!pending) return;
    const id = window.setInterval(() => {
      setFiles((prev) =>
        prev.map((f) => {
          if (f.error || f.progress >= 100) return f;
          return { ...f, progress: Math.min(100, f.progress + 7 + (f.size % 5)) };
        }),
      );
    }, 160);
    return () => window.clearInterval(id);
  }, [pending]);

  const take = (list: FileList | File[]) => {
    const next: Row[] = [];
    Array.from(list).forEach((file) => {
      const id = `f${seq.current++}`;
      if (!allowed(file)) {
        next.push({ id, name: file.name, size: file.size, progress: 0, error: "Use PNG, JPG, or GIF" });
        return;
      }
      if (file.size > MAX) {
        next.push({ id, name: file.name, size: file.size, progress: 0, error: "Over 10 MB" });
        return;
      }
      next.push({ id, name: file.name, size: file.size, progress: 4 });
    });
    if (next.length) setFiles((prev) => [...prev, ...next]);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    depth.current = 0;
    setHot(false);
    if (e.dataTransfer.files.length) take(e.dataTransfer.files);
  };

  const addSamples = () => {
    const stamp = seq.current++;
    setFiles((prev) => [
      ...prev,
      ...SAMPLES.map((s, i) => ({ ...s, id: `${s.id}-${stamp}-${i}`, progress: 0 })),
    ]);
  };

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
          <path d="M7 16a4 4 0 0 1 .4-8 5 5 0 0 1 9.6 1.5A3.5 3.5 0 0 1 18 16" />
          <path d="M12 12v7M9 15l3-3 3 3" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Upload files</span>
      </div>

      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/gif,.png,.jpg,.jpeg,.gif"
        multiple
        style={{ display: "none" }}
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          if (e.target.files) take(e.target.files);
          e.target.value = "";
        }}
      />

      <div
        onDragEnter={(e) => {
          e.preventDefault();
          depth.current += 1;
          setHot(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setHot(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          depth.current -= 1;
          if (depth.current <= 0) {
            depth.current = 0;
            setHot(false);
          }
        }}
        onDrop={onDrop}
        style={{
          marginTop: 12,
          borderRadius: 14,
          border: `1.5px dashed ${hot ? t.accent : t.lineStrong}`,
          background: hot ? t.accentSoft : t.sunken,
          boxShadow: hot ? t.accentGlow : "none",
          padding: files.length ? 10 : "22px 16px 18px",
          position: "relative",
          textAlign: files.length ? "left" : "center",
        }}
      >
        {files.length === 0 ? (
          <>
            <div
              style={{
                width: 46,
                height: 46,
                margin: "0 auto",
                borderRadius: 23,
                background: deep,
                display: "grid",
                placeItems: "center",
                boxShadow: t.accentGlow,
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M7 16a4 4 0 0 1 .4-8 5 5 0 0 1 9.6 1.5A3.5 3.5 0 0 1 18 16" />
                <path d="M12 11v7M9.5 13.5 12 11l2.5 2.5" />
              </svg>
            </div>
            <div style={{ marginTop: 12, fontSize: 13.5, fontWeight: 650, letterSpacing: "-0.01em" }}>
              Drag files here or{" "}
              <button
                type="button"
                onClick={() => input.current?.click()}
                style={{ border: 0, background: "transparent", color: t.accent, font: "inherit", fontWeight: 700, cursor: "pointer", padding: 0 }}
              >
                browse
              </button>
            </div>
            <div style={{ marginTop: 4, fontSize: 11, color: t.muted }}>PNG, JPG, JPEG, GIF · up to 10 MB</div>
          </>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {files.map((f) => (
              <div key={f.id} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 4, alignItems: "center" }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
                    <span style={{ fontSize: 12, fontWeight: 620, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</span>
                    <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted, flex: "0 0 auto" }}>{formatSize(f.size)}</span>
                  </div>
                  {f.error ? (
                    <div style={{ marginTop: 3, fontSize: 10.5, color: t.bad }}>{f.error}</div>
                  ) : (
                    <div style={{ marginTop: 5, height: 3, borderRadius: 2, background: t.raised, overflow: "hidden" }}>
                      <div style={{ width: `${f.progress}%`, height: "100%", background: f.progress >= 100 ? t.ok : t.accent, boxShadow: f.progress >= 100 ? "none" : t.accentGlow }} />
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${f.name}`}
                  onClick={() => setFiles((prev) => prev.filter((row) => row.id !== f.id))}
                  style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", font: "inherit", fontSize: 14 }}
                >
                  ×
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => input.current?.click()}
              style={{ border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 12, fontWeight: 650, cursor: "pointer", padding: "2px 0", textAlign: "left" }}
            >
              Browse for more
            </button>
          </div>
        )}
      </div>

      <div style={{ marginTop: 10, textAlign: "center", position: "relative" }}>
        <button
          type="button"
          onClick={addSamples}
          style={{ border: 0, background: "transparent", color: t.ink2, font: "inherit", fontSize: 11.5, cursor: "pointer", padding: "4px 8px" }}
        >
          Try sample files
        </button>
      </div>
    </div>
  );
}
