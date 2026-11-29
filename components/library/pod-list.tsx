"use client";

// Pod List — single file, no dependencies besides React 18+.
// Copy this file into your app as components/pod-list.tsx and render <PodList />.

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

type Phase = "Running" | "CrashLoop" | "Pending" | "Terminating";
type Pod = { id: string; phase: Phase; restarts: number; age: string; cpu: number; mem: number; log: string };

const SEED: Pod[] = [
  { id: "x7k2p", phase: "Running", restarts: 0, age: "1d", cpu: 0.46, mem: 0.62, log: "10:14:02 GET /search 200 18ms\n10:14:03 GET /search 200 22ms\n10:14:04 GET /healthz 200 4ms" },
  { id: "m9q4t", phase: "Running", restarts: 2, age: "1d", cpu: 0.71, mem: 0.55, log: "10:14:01 GET /search 200 41ms\n10:14:06 GET /search 200 37ms" },
  { id: "c3v8n", phase: "CrashLoop", restarts: 7, age: "3h", cpu: 0.08, mem: 0.22, log: "Error: OOMKilled\nBack-off restarting failed container" },
];

const NAMES = ["k2p9a", "q8n1c", "b4w7e", "h6d2m", "r1t5k"];

export default function PodList({
  theme = "dark",
  accent = { h: 223, s: 0.65, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [desired, setDesired] = useState(3);
  const [pods, setPods] = useState<Pod[]>(SEED);
  const [open, setOpen] = useState<string | null>(null);
  const [swap, setSwap] = useState<string | null>(null);
  const seq = useRef(0);

  useEffect(() => {
    if (!swap) return;
    const id = window.setTimeout(() => {
      setPods((prev) => prev.map((p) => (p.id === swap ? { ...p, phase: "Running", restarts: 0, age: "1s", cpu: 0.12, mem: 0.2, log: "Container started\nGET /healthz 200 6ms" } : p)));
      setSwap(null);
    }, 700);
    return () => window.clearTimeout(id);
  }, [swap]);

  const ready = pods.filter((p) => p.phase === "Running").length;
  const degraded = ready < desired || pods.some((p) => p.phase === "CrashLoop" || p.phase === "Pending");

  function fresh(phase: Phase): Pod {
    seq.current += 1;
    const id = NAMES[seq.current % NAMES.length] ?? "a1b2c";
    return { id, phase, restarts: 0, age: "1s", cpu: 0.05, mem: 0.1, log: "Pulling image v2.14.1" };
  }

  function scale(delta: number) {
    const next = Math.min(6, Math.max(1, desired + delta));
    setDesired(next);
    if (next > pods.length) {
      const added: Pod[] = [];
      for (let i = pods.length; i < next; i++) added.push(fresh("Pending"));
      const id = added[0]?.id;
      if (id) setSwap(id);
      setPods([...pods, ...added]);
      return;
    }
    setPods(pods.slice(0, next));
  }

  function remove(id: string) {
    const rest = pods.filter((p) => p.id !== id);
    const replacement = fresh("Pending");
    setSwap(replacement.id);
    setPods([...rest, replacement].slice(0, desired));
    if (open === id) setOpen(null);
  }

  function restart() {
    setPods((prev) => prev.map((p) => ({ ...p, phase: "Terminating" as Phase })));
    window.setTimeout(() => {
      setPods((prev) =>
        prev.map((p, i) => ({
          ...p,
          id: NAMES[(seq.current + i + 3) % NAMES.length] ?? p.id,
          phase: "Running",
          restarts: 0,
          age: "1s",
          cpu: 0.15 + i * 0.1,
          mem: 0.3,
          log: "Rolling restart complete\nGET /healthz 200 5ms",
        })),
      );
    }, 600);
  }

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
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden style={{ marginTop: 2 }}>
            <path d="M12 3 4 7v10l8 4 8-4V7l-8-4z" />
            <path d="M12 12 4 7M12 12l8-5M12 12v9" />
          </svg>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>deploy/search-api1</div>
            <div style={{ fontFamily: MONO, fontSize: 10, color: t.muted, marginTop: 2 }}>production · image v2.14.1</div>
          </div>
          <span style={{ border: `1px solid ${degraded ? t.bad : t.ok}`, color: degraded ? t.bad : t.ok, borderRadius: 8, padding: "3px 8px", fontSize: 10 }}>
            {degraded ? "Degraded" : "Healthy"}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
          <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
            {ready}/{desired}
          </span>
          <span style={{ fontSize: 12, color: t.ink2 }}>pods ready</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", marginTop: 8 }}>
          <span style={{ fontSize: 11, color: t.ink2 }}>Replicas</span>
          <button type="button" aria-label="Fewer replicas" onClick={() => scale(-1)} style={step(t)}>−</button>
          <span style={{ fontFamily: MONO, fontSize: 12, minWidth: 12, textAlign: "center" }}>{desired}</span>
          <button type="button" aria-label="More replicas" onClick={() => scale(1)} style={step(t)}>+</button>
          <button
            type="button"
            onClick={restart}
            style={{
              marginLeft: "auto",
              border: `1px solid ${t.line}`,
              background: "transparent",
              color: t.ink2,
              borderRadius: 8,
              padding: "4px 8px",
              font: "inherit",
              fontSize: 10.5,
              cursor: "pointer",
            }}
          >
            ↻ Rollout restart
          </button>
        </div>

        <div style={{ marginTop: 10, border: `1px solid ${t.line}`, borderRadius: 10, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "64px 72px 28px 28px 1fr 1fr 18px", gap: 4, padding: "6px 8px", fontFamily: MONO, fontSize: 8, letterSpacing: "0.08em", color: t.muted }}>
            <span>POD</span><span>STATUS</span><span>RST</span><span>AGE</span><span>CPU</span><span>MEM</span><span />
          </div>
          {pods.map((pod) => {
            const bad = pod.phase === "CrashLoop";
            const color = pod.phase === "Running" ? t.ok : bad ? t.bad : t.warn;
            return (
              <div key={pod.id}>
                <div
                  onClick={() => setOpen(open === pod.id ? null : pod.id)}
                  style={{ display: "grid", gridTemplateColumns: "64px 72px 28px 28px 1fr 1fr 18px", gap: 4, padding: "6px 8px", alignItems: "center", borderTop: `1px solid ${t.line}`, cursor: "pointer", background: open === pod.id ? t.raised : "transparent" }}
                >
                  <span style={{ fontFamily: MONO, fontSize: 10 }}>…{pod.id}</span>
                  <span style={{ fontSize: 10, color }}>{pod.phase === "CrashLoop" ? "CrashLoop" : pod.phase}</span>
                  <span style={{ fontFamily: MONO, fontSize: 10, color: bad ? t.bad : t.ink2 }}>{pod.restarts}</span>
                  <span style={{ fontFamily: MONO, fontSize: 10, color: t.ink2 }}>{pod.age}</span>
                  <Meter t={t} value={pod.cpu} bad={bad} />
                  <Meter t={t} value={pod.mem} bad={bad} />
                  <button
                    type="button"
                    aria-label={`Delete ${pod.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      remove(pod.id);
                    }}
                    style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 0, fontSize: 11 }}
                  >
                    ⌫
                  </button>
                </div>
                {open === pod.id && (
                  <pre style={{ margin: 0, padding: "6px 8px 8px", background: t.sunken, color: t.ink2, fontFamily: MONO, fontSize: 10, whiteSpace: "pre-wrap" }}>{pod.log}</pre>
                )}
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 8, fontSize: 10, color: t.muted }}>Click a pod for its logs. A deleted pod is replaced by the deployment.</div>
      </div>
    </div>
  );
}

function step(t: ReturnType<typeof kit>) {
  return {
    width: 18,
    height: 18,
    marginLeft: 6,
    borderRadius: 6,
    border: `1px solid ${t.line}`,
    background: t.raised,
    color: t.ink,
    font: "inherit",
    cursor: "pointer",
    padding: 0,
  };
}

function Meter({ t, value, bad }: { t: ReturnType<typeof kit>; value: number; bad: boolean }) {
  return (
    <div style={{ height: 4, borderRadius: 2, background: t.raised, overflow: "hidden" }}>
      <div style={{ width: `${Math.round(value * 100)}%`, height: "100%", background: bad ? t.bad : t.accent, opacity: bad ? 0.8 : 0.95, boxShadow: !bad && value > 0.6 ? t.accentGlow : "none" }} />
    </div>
  );
}
