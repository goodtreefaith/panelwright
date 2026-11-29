"use client";

// Pull Request — single file, no dependencies besides React 18+.
// Copy this file into your app as components/pull-request.tsx and render <PullRequest />.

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

type State = "pass" | "run" | "fail";
type Check = { name: string; state: State; seconds: number; flaky?: boolean };
type Review = "approved" | "changes" | "pending";
type Strategy = "Squash and merge" | "Merge commit" | "Rebase and merge";

const START: Check[] = [
  { name: "lint", state: "pass", seconds: 0.9 },
  { name: "typecheck", state: "run", seconds: 0 },
  { name: "unit tests", state: "run", seconds: 0 },
  { name: "e2e (chromium)", state: "run", seconds: 0, flaky: true },
  { name: "preview deploy", state: "run", seconds: 0 },
];

export default function PullRequest({
  theme = "dark",
  accent = { h: 343, s: 0.71, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [checks, setChecks] = useState<Check[]>(START);
  const [leo, setLeo] = useState<Review>("changes");
  const [strategy, setStrategy] = useState<Strategy>("Squash and merge");
  const [open, setOpen] = useState(false);
  const [merged, setMerged] = useState(false);
  const [flakeUsed, setFlakeUsed] = useState(false);

  useEffect(() => {
    const running = checks.some((c) => c.state === "run");
    if (!running || merged) return;
    const id = window.setTimeout(() => {
      setChecks((prev) => {
        const idx = prev.findIndex((c) => c.state === "run");
        if (idx < 0) return prev;
        return prev.map((c, i) => {
          if (i !== idx) return c;
          if (c.flaky && !flakeUsed) return { ...c, state: "fail", seconds: 12.4 };
          return { ...c, state: "pass", seconds: c.name === "preview deploy" ? 18 : 1.2 + i * 0.4 };
        });
      });
      const current = checks.find((c) => c.state === "run");
      if (current?.flaky && !flakeUsed) setFlakeUsed(true);
    }, 1600);
    return () => window.clearTimeout(id);
  }, [checks, merged, flakeUsed]);

  const passed = checks.filter((c) => c.state === "pass").length;
  const running = checks.filter((c) => c.state === "run").length;
  const failed = checks.filter((c) => c.state === "fail").length;
  const blocked = running > 0 || failed > 0 || leo === "changes" || merged;
  const reason = merged
    ? "Merged"
    : leo === "changes"
      ? "Blocked: changes requested"
      : failed
        ? `Blocked: ${failed} check failed`
        : running
          ? `Blocked: ${running} checks still running`
          : "Ready";

  function rerun(name: string) {
    setChecks((prev) => prev.map((c) => (c.name === name ? { ...c, state: "run", seconds: 0 } : c)));
    setFlakeUsed(true);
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
      <style>{`@keyframes pw-spin { to { transform: rotate(360deg); } }`}</style>
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
            <circle cx="6" cy="6" r="2" />
            <circle cx="6" cy="18" r="2" />
            <circle cx="18" cy="12" r="2" />
            <path d="M6 8v8M8 7c4 0 8 2 8 5" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>#482</span>
          <span style={{ marginLeft: "auto", borderRadius: 8, border: `1px solid ${merged ? t.accent : t.ok}`, color: merged ? t.accent : t.ok, fontSize: 10, padding: "2px 8px" }}>{merged ? "Merged" : "Open"}</span>
        </div>
        <div style={{ marginTop: 10, fontSize: 14, fontWeight: 600, letterSpacing: "-0.02em" }}>Add streaming responses to chat widget</div>
        <div style={{ marginTop: 4, fontFamily: MONO, fontSize: 10.5, color: t.muted }}>
          feat/streaming → main <span style={{ color: t.ok }}>+412</span> <span style={{ color: t.bad }}>-88</span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
          <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em" }}>{passed}/5</span>
          <span style={{ fontSize: 12, color: t.ink2 }}>checks passed</span>
        </div>
        <div style={{ marginTop: 8 }}>
          {checks.map((c) => (
            <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 0", borderTop: `1px solid ${t.line}` }}>
              {c.state === "pass" && <span style={{ color: t.ok, width: 14 }}>✓</span>}
              {c.state === "fail" && <span style={{ color: t.bad, width: 14 }}>×</span>}
              {c.state === "run" && (
                <span style={{ width: 14, height: 14, borderRadius: 99, border: `1.5px solid ${t.warn}`, borderTopColor: "transparent", display: "inline-block", animation: "pw-spin .8s linear infinite" }} />
              )}
              <span style={{ fontSize: 12, flex: 1 }}>{c.name}</span>
              {c.state === "fail" && (
                <button type="button" onClick={() => rerun(c.name)} style={{ border: `1px solid ${t.line}`, background: "transparent", color: t.ink, borderRadius: 6, font: "inherit", fontSize: 10, padding: "2px 6px", cursor: "pointer" }}>
                  Re-run
                </button>
              )}
              {c.state === "pass" && <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>{c.seconds.toFixed(1)}s</span>}
            </div>
          ))}
        </div>

        <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 8 }}>
          <Reviewer t={t} initials="MK" name="Maya Kim" note="approved" tone={t.ok} />
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Reviewer t={t} initials="LP" name="Leo Park" note={leo === "changes" ? "asked for changes" : leo === "pending" ? "review requested" : "approved"} tone={leo === "changes" ? t.warn : leo === "approved" ? t.ok : t.muted} />
            {leo === "changes" && (
              <button type="button" onClick={() => setLeo("pending")} style={{ marginLeft: "auto", border: `1px solid ${t.line}`, background: t.raised, color: t.ink, borderRadius: 8, font: "inherit", fontSize: 10.5, padding: "4px 8px", cursor: "pointer" }}>
                Ask again
              </button>
            )}
          </div>
        </div>

        <div style={{ marginTop: 10, fontSize: 11, color: blocked && !merged ? t.warn : t.ok }}>{reason}</div>
        <div style={{ position: "relative", marginTop: 8 }}>
          <button
            type="button"
            disabled={blocked}
            onClick={() => {
              if (!blocked) setMerged(true);
            }}
            style={{
              width: "100%",
              display: "flex",
              border: `1px solid ${t.line}`,
              background: blocked ? t.sunken : t.accent,
              color: blocked ? t.muted : "#141414",
              borderRadius: 8,
              overflow: "hidden",
              padding: 0,
              font: "inherit",
              cursor: blocked ? "default" : "pointer",
            }}
          >
            <span style={{ flex: 1, padding: "8px 10px", fontSize: 12.5, fontWeight: 600 }}>{merged ? "Merged" : strategy}</span>
            <span
              role="presentation"
              onClick={(e) => {
                e.stopPropagation();
                if (!merged) setOpen((v) => !v);
              }}
              style={{ width: 32, display: "grid", placeItems: "center", borderLeft: `1px solid ${t.line}`, cursor: "pointer" }}
            >
              ▾
            </span>
          </button>
          {open && !merged && (
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 40, background: t.raised, border: `1px solid ${t.line}`, borderRadius: 8, overflow: "hidden", zIndex: 2 }}>
              {(["Squash and merge", "Merge commit", "Rebase and merge"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setStrategy(s);
                    setOpen(false);
                  }}
                  style={{ display: "block", width: "100%", textAlign: "left", border: 0, borderBottom: `1px solid ${t.line}`, background: strategy === s ? t.accentSoft : "transparent", color: t.ink, font: "inherit", fontSize: 12, padding: "7px 10px", cursor: "pointer" }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Reviewer({ t, initials, name, note, tone }: { t: ReturnType<typeof kit>; initials: string; name: string; note: string; tone: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span style={{ width: 22, height: 22, borderRadius: 99, background: t.accent, color: "#141414", display: "grid", placeItems: "center", fontSize: 9, fontWeight: 700 }}>{initials}</span>
      <span style={{ fontSize: 12 }}>{name}</span>
      <span style={{ fontSize: 11, color: tone }}>{note}</span>
    </div>
  );
}
