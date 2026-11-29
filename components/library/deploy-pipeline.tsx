"use client";

// Deploy Pipeline — single file, no dependencies besides React 18+.
// Copy this file into your app as components/deploy-pipeline.tsx and render <DeployPipeline />.

import { useEffect, useState } from "react";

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

const STEPS = [
  { name: "Install", secs: 0.9 },
  { name: "Lint", secs: 0.7 },
  { name: "Test", secs: 1.6 },
  { name: "Build", secs: 1.3 },
  { name: "Deploy", secs: 1.1 },
];
const HASHES = ["a3f956e", "7c21d0b", "e94b3a1", "05d8f72"];

type Status = "done" | "running" | "failed" | "idle";

export default function DeployPipeline({
  theme = "dark",
  accent = { h: 221, s: 0.68, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [live, setLive] = useState(41);
  const [run, setRun] = useState<{ n: number; step: number } | null>(null);
  const [failAt, setFailAt] = useState(-1);
  const [failed, setFailed] = useState<number | null>(null);

  // Advance one step at a time while a run is active.
  useEffect(() => {
    if (!run) return;
    const id = setTimeout(() => {
      if (run.step === failAt) {
        setFailed(run.step);
        setRun(null);
      } else if (run.step >= STEPS.length - 1) {
        setLive(run.n);
        setRun(null);
      } else {
        setRun({ n: run.n, step: run.step + 1 });
      }
    }, STEPS[run.step].secs * 450);
    return () => clearTimeout(id);
  }, [run, failAt]);

  const next = live + 1;
  const viewing = run ? run.n : failed !== null ? next : live;
  const status = (i: number): Status => {
    if (run) return i < run.step ? "done" : i === run.step ? "running" : "idle";
    if (failed !== null) return i < failed ? "done" : i === failed ? "failed" : "idle";
    return "done";
  };
  const doneCount = STEPS.filter((_, i) => status(i) === "done").length;
  const elapsed = STEPS.slice(0, doneCount).reduce((a, s) => a + s.secs, 0);
  const total = STEPS.reduce((a, s) => a + s.secs, 0);
  const busy = run !== null;
  const badge = busy ? "Building" : failed !== null ? "Failed" : "Live";
  const badgeColor = busy ? t.accent : failed !== null ? t.bad : t.ok;

  const start = () => {
    if (busy) return;
    setFailed(null);
    setRun({ n: next, step: 0 });
  };

  return (
    <div
      style={{
        width: 352,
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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2" />
          <path d="M12 15 9 12c.5-4 4-8 11-8 0 7-4 10.5-8 11Z" />
          <circle cx="15.5" cy="8.5" r="1" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Deploy #{viewing}</span>
        <span
          style={{
            marginLeft: "auto",
            padding: "3px 8px",
            borderRadius: 7,
            fontSize: 9.5,
            fontWeight: 600,
            color: badgeColor,
            background: `${badgeColor}1f`,
            border: `1px solid ${badgeColor}44`,
          }}
        >
          {badge}
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 6, marginTop: 14 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {elapsed.toFixed(1)}
        </span>
        <span style={{ fontSize: 13, fontWeight: 600, color: t.ink2 }}>s</span>
        <span style={{ marginLeft: 4, fontFamily: MONO, fontSize: 10, color: t.muted }}>
          main · {HASHES[(viewing - 1) % HASHES.length]}
        </span>
      </div>

      <div style={{ position: "relative", height: 5, marginTop: 10, borderRadius: 3, background: t.raised, overflow: "hidden" }}>
        <div
          style={{
            width: `${(elapsed / (total || 1)) * 100}%`,
            height: "100%",
            borderRadius: 3,
            background: failed !== null ? t.bad : t.ok,
            boxShadow: `0 0 10px ${failed !== null ? t.bad : t.ok}88`,
            transition: "width .35s ease",
          }}
        />
      </div>

      <div style={{ position: "relative", marginTop: 10 }}>
        {STEPS.map((s, i) => {
          const st = status(i);
          const c = st === "failed" ? t.bad : st === "idle" ? t.muted : t.ok;
          return (
            <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 10, height: 30 }}>
              <span
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 9,
                  display: "grid",
                  placeItems: "center",
                  background: st === "done" ? t.ok : "transparent",
                  border: st === "done" ? "none" : `1.5px ${st === "idle" ? "dashed" : "solid"} ${c}`,
                  boxShadow: st === "done" ? `0 0 10px ${t.ok}55` : "none",
                }}
              >
                {st === "done" && (
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke={t.dark ? "#0a0a0a" : "#fff"} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </svg>
                )}
                {st === "failed" && (
                  <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke={t.bad} strokeWidth="3.4" strokeLinecap="round">
                    <path d="m6 6 12 12M18 6 6 18" />
                  </svg>
                )}
                {st === "running" && <span style={{ width: 6, height: 6, borderRadius: 3, background: t.accent, boxShadow: t.accentGlow }} />}
              </span>
              <span style={{ fontSize: 11, fontWeight: 600, color: st === "idle" ? t.muted : t.ink }}>{s.name}</span>
              <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                {st === "idle" ? "—" : st === "running" ? "…" : `${s.secs.toFixed(1)} s`}
              </span>
            </div>
          );
        })}
      </div>

      <div style={{ position: "relative", display: "flex", gap: 8, marginTop: 12 }}>
        <button
          onClick={start}
          disabled={busy}
          style={{
            flex: 1.5,
            height: 34,
            borderRadius: 8,
            border: 0,
            background: t.accent,
            color: t.dark ? "#0a0a0a" : "#fff",
            fontFamily: SANS,
            fontSize: 11,
            fontWeight: 600,
            cursor: busy ? "default" : "pointer",
            opacity: busy ? 0.55 : 1,
            boxShadow: busy ? "none" : t.accentGlow,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
          }}
        >
          <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M6 4v16l14-8Z" />
          </svg>
          Deploy #{next}
        </button>
        <button
          onClick={() => {
            if (busy) return;
            setLive((v) => Math.max(1, v - 1));
            setFailed(null);
          }}
          style={{
            flex: 1,
            height: 34,
            borderRadius: 8,
            border: `1px solid ${t.line}`,
            background: t.raised,
            color: t.ink,
            fontFamily: SANS,
            fontSize: 11,
            fontWeight: 600,
            cursor: "pointer",
            boxShadow: `0 1px 0 ${t.lineStrong}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
          }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
          Rollback
        </button>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", marginTop: 12, fontSize: 9.5, color: t.muted }}>
        <span>
          Production serves <b style={{ color: t.ink, fontWeight: 600 }}>#{live}</b>
        </span>
        <label style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
          Fail at
          <select
            value={failAt}
            onChange={(e) => setFailAt(Number(e.target.value))}
            style={{
              height: 22,
              padding: "0 6px",
              borderRadius: 6,
              border: `1px solid ${t.line}`,
              background: t.raised,
              color: t.ink2,
              fontFamily: MONO,
              fontSize: 9.5,
            }}
          >
            <option value={-1}>none</option>
            {STEPS.map((s, i) => (
              <option key={s.name} value={i}>
                {s.name.toLowerCase()}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
