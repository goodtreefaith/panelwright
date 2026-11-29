"use client";

// Load Test — single file, no dependencies besides React 18+.
// Copy this file into your app as components/load-test.tsx and render <LoadTest />.

import { useEffect, useMemo, useState } from "react";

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

type Profile = "smoke" | "ramp" | "spike";

const N = 48;

function series(fn: (t: number) => number): number[] {
  return Array.from({ length: N }, (_, i) => fn(i / (N - 1 || 1)));
}

const PROFILES: Record<
  Profile,
  { blurb: string; users: number[]; rps: number[]; lat: number[]; errors: number; userCap: number; rpsTarget: number; latLimit: number }
> = {
  smoke: {
    blurb: "Smoke at 20 users",
    users: series((t) => 12 + t * 8),
    rps: series((t) => 80 + t * 100 + Math.sin(t * 20) * 8),
    lat: series((t) => 54 + Math.sin(t * 16) * 8),
    errors: 0,
    userCap: 20,
    rpsTarget: 100,
    latLimit: 200,
  },
  ramp: {
    blurb: "Ramp to 250 users",
    users: series((t) => (t < 0.18 ? 32 : t < 0.52 ? 32 + ((t - 0.18) / 0.34) * 218 : 250)),
    rps: series((t) => (t < 0.16 ? 140 + t * 500 : t < 0.55 ? 220 + ((t - 0.16) / 0.39) * 2160 : 2320 + Math.sin(t * 30) * 50)),
    lat: series((t) => 188 + Math.sin(t * 13) * 16 + (t > 0.4 && t < 0.68 ? 36 : 6)),
    errors: 0,
    userCap: 250,
    rpsTarget: 1900,
    latLimit: 500,
  },
  spike: {
    blurb: "Spike to 300 users",
    users: series((t) => (t < 0.35 ? 40 + t * 80 : t < 0.55 ? 300 : t < 0.75 ? 300 - (t - 0.55) * 700 : 80)),
    rps: series((t) => (t < 0.4 ? 400 + t * 2000 : t < 0.6 ? 3100 : 900 + (1 - t) * 800)),
    lat: series((t) => (t < 0.38 ? 180 : t < 0.62 ? 640 : 260)),
    errors: 1.4,
    userCap: 300,
    rpsTarget: 1900,
    latLimit: 500,
  },
};

export default function LoadTest({
  theme = "dark",
  accent = { h: 195, s: 0.78, v: 0.96 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [profile, setProfile] = useState<Profile>("ramp");
  const [cursor, setCursor] = useState(N);
  const [playing, setPlaying] = useState(false);
  const spec = PROFILES[profile];

  useEffect(() => {
    if (!playing) return;
    if (cursor >= N) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => setCursor((c) => c + 1), 45);
    return () => window.clearTimeout(id);
  }, [playing, cursor]);

  const view = useMemo(() => {
    const end = Math.max(2, Math.min(N, cursor));
    const users = spec.users.slice(0, end);
    const rps = spec.rps.slice(0, end);
    const lat = spec.lat.slice(0, end);
    const peakLat = Math.max(...lat, 1);
    const peakRps = Math.max(...rps, 1);
    const lastUsers = Math.round(users[users.length - 1] ?? 0);
    const lastRps = Math.round(rps[rps.length - 1] ?? 0);
    const lastLat = Math.round(lat[lat.length - 1] ?? 0);
    const degradeAt = lat.findIndex((v) => v > spec.latLimit);
    return { users, rps, lat, peakLat, peakRps, lastUsers, lastRps, lastLat, degradeAt };
  }, [spec, cursor]);

  const done = cursor >= N && !playing;
  const checks = [
    { ok: view.peakLat < spec.latLimit, label: `p95 < ${spec.latLimit} ms`, value: `${Math.round(view.peakLat)} ms` },
    { ok: spec.errors < 1, label: "errors < 1%", value: `${spec.errors.toFixed(2)}%` },
    { ok: view.peakRps >= spec.rpsTarget, label: `rps ≥ ${spec.rpsTarget.toLocaleString()}`, value: Math.round(view.peakRps).toLocaleString() },
  ];
  const passed = checks.every((c) => c.ok);

  function run() {
    setCursor(2);
    setPlaying(true);
  }

  const label = profile === "smoke" ? "Smoke" : profile === "ramp" ? "Ramp" : "Spike";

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
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M4 14a8 8 0 0 1 16 0" />
            <path d="M8 14v4M12 10v8M16 12v6" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>POST /v1/checkout</span>
          <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
            {(["smoke", "ramp", "spike"] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={profile === k}
                onClick={() => {
                  setProfile(k);
                  setPlaying(false);
                  setCursor(N);
                }}
                style={{
                  border: 0,
                  borderRadius: 5,
                  padding: "3px 7px",
                  font: "inherit",
                  fontSize: 9.5,
                  cursor: "pointer",
                  background: profile === k ? t.raised : "transparent",
                  color: profile === k ? t.ink : t.muted,
                  boxShadow: profile === k ? `0 1px 0 ${t.lineStrong}` : "none",
                  textTransform: "capitalize",
                }}
              >
                {k}
              </button>
            ))}
          </div>
        </div>
        <div style={{ marginTop: 6, fontSize: 11, color: t.ink2 }}>{done ? `Run complete · ${spec.blurb}` : `Running · ${spec.blurb}`}</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 8 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{view.lastLat}</span>
          <span style={{ fontSize: 12, color: t.ink2 }}>ms p95 latency</span>
        </div>

        <Chart t={t} title="Virtual users" max={Math.max(spec.userCap, ...view.users, 1)} note="" values={view.users} kind="bars" />
        <Chart t={t} title="Requests / s" max={3000} note={`target ${spec.rpsTarget.toLocaleString()}`} mark={spec.rpsTarget / 3000} values={view.rps} kind="line" degrade={-1} />
        <Chart
          t={t}
          title="p95 latency"
          max={800}
          note={`limit ${spec.latLimit} ms`}
          mark={spec.latLimit / 800}
          values={view.lat}
          kind="line"
          degrade={view.degradeAt}
        />
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 9, color: t.muted }}>
          <span>0s</span>
          <span>60s</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 10 }}>
          <Stat k="USERS" v={view.lastUsers.toLocaleString()} t={t} />
          <Stat k="REQ / S" v={view.lastRps.toLocaleString()} t={t} />
          <Stat k="ERRORS" v={`${spec.errors.toFixed(2)}%`} t={t} />
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
          {checks.map((c) => (
            <span key={c.label} style={{ display: "flex", alignItems: "center", gap: 4, fontFamily: MONO, fontSize: 9, color: c.ok ? t.ok : t.bad }}>
              {c.ok ? "✓" : "×"} {c.label} {c.value}
            </span>
          ))}
        </div>
        <div
          style={{
            marginTop: 10,
            border: `1px solid ${passed ? t.ok : t.bad}`,
            borderRadius: 10,
            padding: "8px 10px",
            fontSize: 11,
            color: t.ink,
            background: t.sunken,
          }}
        >
          <b style={{ color: passed ? t.ok : t.bad }}>{passed ? "Passed." : "Failed."}</b>{" "}
          {passed
            ? `Held ${view.lastUsers} users at up to ${view.peakRps.toLocaleString()} requests a second, with p95 peaking at ${Math.round(view.peakLat)} ms.`
            : `Broke the ${spec.latLimit} ms p95 limit or the error budget under ${spec.blurb.toLowerCase()}.`}
        </div>
        <button
          type="button"
          onClick={run}
          style={{
            marginTop: 10,
            width: "100%",
            border: 0,
            borderRadius: 8,
            background: t.accent,
            color: "#141414",
            font: "inherit",
            fontSize: 12.5,
            fontWeight: 600,
            padding: "8px 10px",
            cursor: "pointer",
            boxShadow: t.accentGlow,
          }}
        >
          ▶ Run {label} again
        </button>
        <div style={{ marginTop: 6, textAlign: "right", fontFamily: MONO, fontSize: 9, color: t.muted }}>
          Up to {spec.userCap} users · capacity 300
        </div>
      </div>
    </div>
  );
}

function Stat({ k, v, t }: { k: string; v: string; t: ReturnType<typeof kit> }) {
  return (
    <div>
      <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted }}>{k}</div>
      <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{v}</div>
    </div>
  );
}

function Chart({
  t,
  title,
  max,
  note,
  mark,
  values,
  kind,
  degrade,
}: {
  t: ReturnType<typeof kit>;
  title: string;
  max: number;
  note: string;
  mark?: number;
  values: number[];
  kind: "bars" | "line";
  degrade?: number;
}) {
  const h = 36;
  const w = 300;
  const denom = Math.max(values.length - 1, 1);
  const line = values
    .map((v, i) => `${i === 0 ? "M" : "L"}${(i / denom) * w},${h - (v / (max || 1)) * (h - 4)}`)
    .join(" ");
  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 8.5, color: t.muted, letterSpacing: "0.04em" }}>
        <span>{title}</span>
        <span>{note}</span>
      </div>
      <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block", marginTop: 2 }}>
        {mark !== undefined && (
          <line x1={0} x2={w} y1={h - mark * (h - 4)} y2={h - mark * (h - 4)} stroke={t.lineStrong} strokeDasharray="3 3" />
        )}
        {kind === "bars"
          ? values.map((v, i) => {
              const bh = Math.max(1, (v / (max || 1)) * (h - 4));
              const bw = w / (N || 1) - 1;
              return <rect key={i} x={(i / N) * w} y={h - bh} width={Math.max(1.5, bw)} height={bh} rx={1} fill={t.accent} opacity={0.9} />;
            })
          : <path d={line} fill="none" stroke={t.accent} strokeWidth="1.6" />}
        {degrade !== undefined && degrade >= 0 && (
          <line x1={(degrade / denom) * w} x2={(degrade / denom) * w} y1={0} y2={h} stroke={t.bad} strokeDasharray="2 2" />
        )}
      </svg>
    </div>
  );
}
