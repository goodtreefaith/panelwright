"use client";

// Job Queue — single file, no dependencies besides React 18+.
// Copy this file into your app as components/job-queue.tsx and render <JobQueue />.

import { useEffect, useRef, useState } from "react";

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

type Job = { name: string; pct: number; failed: boolean };
type Model = {
  workers: number;
  queued: number;
  done: number;
  jobs: Job[];
  failedName: string;
  failedCount: number;
  rate: number;
  bars: number[];
};

const SEED: Job[] = [
  { name: "email:1983", pct: 92, failed: false },
  { name: "transcribe:1901", pct: 76, failed: false },
  { name: "thumbnail:1902", pct: 59, failed: false },
  { name: "resize:1904", pct: 0, failed: false },
  { name: "ocr:1906", pct: 0, failed: false },
  { name: "export:1908", pct: 0, failed: false },
];

const NEXT = ["digest:1910", "raster:1912", "embed:1914", "purge:1916", "index:1918"];

const BARS = [40, 62, 48, 78, 55, 70, 44, 66, 58, 72, 50, 64, 46, 60, 42, 54, 36, 48, 28, 18];

function fresh(): Model {
  return {
    workers: 3,
    queued: 5,
    done: 1241,
    jobs: SEED.map((j) => ({ ...j })),
    failedName: "",
    failedCount: 0,
    rate: 0,
    bars: BARS.slice(),
  };
}

export default function JobQueue({
  theme = "dark",
  accent = { h: 40, s: 0.79, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [paused, setPaused] = useState(false);
  const [live, setLive] = useState(false);
  const [m, setM] = useState<Model>(fresh);
  const seq = useRef(0);

  useEffect(() => {
    if (paused || !live) return;
    const id = window.setInterval(() => {
      seq.current += 1;
      const tick = seq.current;
      setM((prev) => {
        const jobs = prev.jobs.map((j) => ({ ...j }));
        let queued = prev.queued;
        let done = prev.done;
        let failedName = prev.failedName;
        let failedCount = prev.failedCount;
        for (let i = 0; i < prev.workers; i++) {
          const job = jobs[i];
          if (!job || job.failed || job.pct === 0) continue;
          const pct = Math.min(100, job.pct + 4 + (i === 0 ? 2 : 0));
          if (pct >= 100) {
            done += 1;
            queued = Math.max(0, queued - 1);
            const blow = job.name.startsWith("thumbnail") && failedCount === 0;
            if (blow) {
              job.failed = true;
              job.pct = 59;
              failedName = job.name;
              failedCount += 1;
            } else {
              const name = NEXT[(tick + i) % NEXT.length] ?? "job:2000";
              job.name = name;
              job.pct = 8 + ((tick * 13 + i) % 20);
              job.failed = false;
              queued += 1;
            }
          } else {
            job.pct = pct;
          }
        }
        const rate = 12 + (tick % 5) * 3;
        const bars = prev.bars.slice(1).concat(rate);
        return { ...prev, jobs, queued, done, failedName, failedCount, rate, bars };
      });
    }, 900);
    return () => window.clearInterval(id);
  }, [paused, live]);

  const succeed = live ? ((m.done - m.failedCount) / (m.done || 1)) * 100 : 97.6;
  const shown = m.jobs.slice(0, m.workers);
  const maxBar = Math.max(...m.bars, 1);

  function retry(name: string) {
    setM((prev) => ({
      ...prev,
      failedName: prev.failedName === name ? "" : prev.failedName,
      failedCount: Math.max(0, prev.failedCount - 1),
      jobs: prev.jobs.map((j) => (j.name === name ? { ...j, failed: false, pct: 8 } : j)),
    }));
  }

  function scale(delta: number) {
    setM((prev) => ({ ...prev, workers: Math.min(6, Math.max(1, prev.workers + delta)) }));
  }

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
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 7h16M4 12h16M4 17h10" />
            <path d="M17 15v6M14 18h6" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>default queue</span>
          <button
            type="button"
            onClick={() => {
              setPaused((p) => !p);
              setLive(true);
            }}
            style={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              gap: 5,
              border: `1px solid ${paused ? t.accent : t.line}`,
              background: paused ? t.accent : "transparent",
              color: paused ? "#141414" : t.ink2,
              borderRadius: 8,
              padding: "4px 8px",
              font: "inherit",
              fontSize: 10,
              cursor: "pointer",
            }}
          >
            {paused ? (
              <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M8 5v14l11-7L8 5z" />
              </svg>
            ) : (
              <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            )}
            {paused ? "Resume intake" : "Pause intake"}
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 14 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{m.queued}</span>
          <span style={{ fontSize: 12, color: t.ink2 }}>queued</span>
        </div>
        <div style={{ marginTop: 2, fontFamily: MONO, fontSize: 10.5, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
          {m.done.toLocaleString()} done · {succeed.toFixed(1)}% succeed
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 12 }}>
          {Array.from({ length: 5 }, (_, i) => {
            const on = !paused && i === 0;
            return (
              <span
                key={i}
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 99,
                  boxSizing: "border-box",
                  background: on ? t.accent : "transparent",
                  border: `1.5px solid ${on ? t.accent : t.muted}`,
                  boxShadow: on ? t.accentGlow : "none",
                }}
              />
            );
          })}
          <div
            aria-hidden
            style={{
              flex: 1,
              height: 8,
              marginLeft: 4,
              backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 4px)`,
              opacity: 0.85,
            }}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", marginTop: 14 }}>
          <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>WORKERS</span>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
            <Step t={t} label="Fewer workers" onClick={() => scale(-1)} disabled={m.workers <= 1}>
              −
            </Step>
            <span style={{ fontFamily: MONO, fontSize: 12, fontVariantNumeric: "tabular-nums", minWidth: 10, textAlign: "center" }}>{m.workers}</span>
            <Step t={t} label="More workers" onClick={() => scale(1)} disabled={m.workers >= 6}>
              +
            </Step>
          </div>
        </div>

        <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 7 }}>
          {shown.map((job, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted, width: 16 }}>w{i + 1}</span>
              <span style={{ fontFamily: MONO, fontSize: 11, color: job.failed ? t.bad : t.ink, minWidth: 108 }}>
                {job.pct === 0 && !job.failed ? "idle" : job.name}
              </span>
              <div style={{ flex: 1, display: "flex", alignItems: "center", minWidth: 0 }}>
                <div
                  style={{
                    width: `${job.failed ? 18 : job.pct}%`,
                    height: 4,
                    borderRadius: 2,
                    background: job.failed ? t.bad : t.accent,
                    boxShadow: !job.failed && job.pct >= 90 ? t.accentGlow : "none",
                    opacity: job.pct === 0 ? 0 : 1,
                  }}
                />
                <div
                  aria-hidden
                  style={{
                    flex: 1,
                    height: 7,
                    marginLeft: 3,
                    backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 5px)`,
                    opacity: 0.7,
                  }}
                />
              </div>
              {job.failed ? (
                <button
                  type="button"
                  onClick={() => retry(job.name)}
                  style={{
                    border: 0,
                    background: "transparent",
                    color: t.bad,
                    font: "inherit",
                    fontFamily: MONO,
                    fontSize: 10,
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  Retry
                </button>
              ) : (
                <span style={{ fontFamily: MONO, fontSize: 10, color: t.ink2, fontVariantNumeric: "tabular-nums", width: 28, textAlign: "right" }}>
                  {job.pct}%
                </span>
              )}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 14, marginTop: 14, paddingTop: 10, borderTop: `1px solid ${t.line}` }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>THROUGHPUT</div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 36, marginTop: 6 }}>
              {m.bars.map((v, i) => {
                const last = i === m.bars.length - 1;
                return (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: Math.max(3, (v / maxBar) * 36),
                      borderRadius: 1.5,
                      background: t.accent,
                      opacity: last ? 1 : 0.45 + (i / (m.bars.length || 1)) * 0.4,
                      boxShadow: last ? t.accentGlow : "none",
                    }}
                  />
                );
              })}
            </div>
            <div style={{ marginTop: 4, fontFamily: MONO, fontSize: 9, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{m.rate}/s</div>
          </div>
          <div style={{ minWidth: 92 }}>
            <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
              FAILED {m.failedCount}
            </div>
            <div style={{ marginTop: 8, fontSize: 12, color: m.failedName ? t.bad : t.ink2 }}>{m.failedName || "None"}</div>
            {m.failedName && (
              <button
                type="button"
                onClick={() => retry(m.failedName)}
                style={{
                  marginTop: 8,
                  border: `1px solid ${t.bad}`,
                  background: "transparent",
                  color: t.bad,
                  borderRadius: 6,
                  padding: "3px 8px",
                  font: "inherit",
                  fontSize: 10,
                  cursor: "pointer",
                }}
              >
                Retry
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Step({
  t,
  label,
  onClick,
  disabled,
  children,
}: {
  t: ReturnType<typeof kit>;
  label: string;
  onClick: () => void;
  disabled: boolean;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      style={{
        width: 18,
        height: 18,
        borderRadius: 6,
        border: `1px solid ${t.line}`,
        background: t.raised,
        color: disabled ? t.muted : t.ink,
        font: "inherit",
        fontSize: 12,
        lineHeight: 1,
        cursor: disabled ? "default" : "pointer",
        padding: 0,
      }}
    >
      {children}
    </button>
  );
}
