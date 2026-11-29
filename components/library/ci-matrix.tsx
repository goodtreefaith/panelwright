"use client";

// CI Matrix — single file, no dependencies besides React 18+.
// Copy this file into your app as components/ci-matrix.tsx and render <CiMatrix />.

import { useState, type ReactNode } from "react";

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

const OS = ["ubuntu", "macos", "windows"] as const;
const NODES = ["node 18", "node 20", "node 22"] as const;

const DETAIL: Record<string, { passed: number; sec: string; cov: string }> = {
  "ubuntu-node 18": { passed: 215, sec: "3.1 s", cov: "91.4%" },
  "ubuntu-node 20": { passed: 215, sec: "2.9 s", cov: "91.4%" },
  "ubuntu-node 22": { passed: 214, sec: "3.0 s", cov: "91.2%" },
  "macos-node 18": { passed: 215, sec: "4.1 s", cov: "91.4%" },
  "macos-node 20": { passed: 215, sec: "3.4 s", cov: "91.4%" },
  "macos-node 22": { passed: 215, sec: "3.8 s", cov: "91.4%" },
  "windows-node 18": { passed: 213, sec: "4.6 s", cov: "90.8%" },
  "windows-node 20": { passed: 215, sec: "4.2 s", cov: "91.1%" },
  "windows-node 22": { passed: 215, sec: "4.4 s", cov: "91.1%" },
};

export default function CiMatrix({
  theme = "dark",
  accent = { h: 149, s: 0.76, v: 0.85 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [os, setOs] = useState<(typeof OS)[number]>("macos");
  const [node, setNode] = useState<(typeof NODES)[number]>("node 20");
  const [failFast, setFailFast] = useState(false);
  const [attempt, setAttempt] = useState(1);
  const [failed, setFailed] = useState(false);
  const cell = DETAIL[`${os}-${node}`] ?? { passed: 215, sec: "3.4 s", cov: "91.4%" };
  const passedCells = failed ? 8 : 9;

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 15,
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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% 110%, ${t.accent}18, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <rect x="3" y="3" width="8" height="8" rx="1.5" />
          <rect x="13" y="3" width="8" height="8" rx="1.5" opacity="0.45" />
          <rect x="3" y="13" width="8" height="8" rx="1.5" opacity="0.45" />
          <rect x="13" y="13" width="8" height="8" rx="1.5" opacity="0.7" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em", fontFamily: MONO }}>test</span>
        <span
          style={{
            marginLeft: "auto",
            fontSize: 10.5,
            fontWeight: 650,
            color: failed ? t.bad : t.dark ? "#06281a" : "#fff",
            background: failed ? t.accentSoft : t.accent,
            borderRadius: 999,
            padding: "3px 8px",
          }}
        >
          {failed ? "Failed" : "Passed"}
        </span>
      </div>
      <div style={{ position: "relative", marginTop: 3, fontSize: 11, color: t.muted }}>feat/streaming · #482</div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {passedCells}/9
        </span>
        <span style={{ fontSize: 12, color: t.ink2 }}>passed · attempt {attempt}</span>
      </div>

      <div style={{ position: "relative", marginTop: 8, display: "grid", gridTemplateColumns: "64px 1fr 1fr 1fr", gap: 6, alignItems: "center" }}>
        <span />
        {NODES.map((n) => (
          <span key={n} style={{ textAlign: "center", fontSize: 10, color: t.muted }}>{n}</span>
        ))}
        {OS.map((row) => (
          <Row key={row} label={row}>
            {NODES.map((n) => {
              const selected = row === os && n === node;
              const bad = failed && row === "windows" && n === "node 18";
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setOs(row);
                    setNode(n);
                  }}
                  aria-pressed={selected}
                  style={{
                    height: 62,
                    borderRadius: 12,
                    border: selected ? `1.5px solid ${t.ink}` : `1px solid ${t.line}`,
                    background: "transparent",
                    cursor: "pointer",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <Ring color={bad ? t.bad : t.accent} glow={selected && !bad} bad={bad} />
                </button>
              );
            })}
          </Row>
        ))}
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 10,
          background: t.sunken,
          border: `1px solid ${t.line}`,
          borderRadius: 12,
          padding: "10px 12px",
          boxShadow: `inset 0 1px 0 ${t.accent}55`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5 }}>
          <span>
            {os} · {node}
          </span>
          <span style={{ fontFamily: MONO, color: t.muted }}>{cell.sec}</span>
        </div>
        <div style={{ marginTop: 4, fontFamily: MONO, fontSize: 12 }}>
          <b style={{ color: t.accent }}>{cell.passed} passed</b>
          <span style={{ color: t.muted }}> · </span>
          <b style={{ color: failed && os === "windows" && node === "node 18" ? t.bad : t.ink2 }}>
            {failed && os === "windows" && node === "node 18" ? "1 failed" : "0 failed"}
          </b>
        </div>
        <div style={{ marginTop: 2, fontSize: 11, color: t.ink2 }}>
          coverage {cell.cov} · cache hit
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "center", gap: 8 }}>
        <button
          type="button"
          onClick={() => setFailFast((v) => !v)}
          aria-pressed={failFast}
          style={{ display: "flex", alignItems: "center", gap: 6, border: 0, background: "transparent", color: t.ink2, font: "inherit", fontSize: 11.5, cursor: "pointer", padding: 0 }}
        >
          <span style={{ width: 28, height: 16, borderRadius: 99, background: failFast ? t.accent : t.raised, border: `1px solid ${t.line}`, position: "relative" }}>
            <span style={{ position: "absolute", top: 1, left: failFast ? 13 : 1, width: 12, height: 12, borderRadius: 99, background: t.ink, transition: "left .15s" }} />
          </span>
          Fail fast
        </button>
        <button
          type="button"
          onClick={() => {
            setFailed(false);
            setAttempt((n) => n + 1);
          }}
          style={{
            marginLeft: "auto",
            height: 28,
            borderRadius: 8,
            border: `1px solid ${t.line}`,
            background: "transparent",
            color: t.muted,
            font: "inherit",
            fontSize: 11,
            padding: "0 8px",
            cursor: failed ? "pointer" : "default",
            opacity: failed ? 1 : 0.45,
          }}
        >
          Re-run failed
        </button>
        <button
          type="button"
          onClick={() => {
            setFailed((v) => (failFast ? !v : false));
            setAttempt((n) => n + 1);
          }}
          style={{
            height: 28,
            borderRadius: 8,
            border: 0,
            background: t.accent,
            color: t.dark ? "#06281a" : "#fff",
            font: "inherit",
            fontSize: 11.5,
            fontWeight: 650,
            padding: "0 10px",
            cursor: "pointer",
            boxShadow: t.accentGlow,
          }}
        >
          ↺ Re-run all
        </button>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <span style={{ fontSize: 12, color: "inherit" }}>{label}</span>
      {children}
    </>
  );
}

function Ring({ color, glow, bad }: { color: string; glow: boolean; bad: boolean }) {
  const r = 16;
  const c = 2 * Math.PI * r;
  return (
    <svg width="46" height="46" viewBox="0 0 46 46" aria-hidden>
      <circle cx="23" cy="23" r={r} fill="none" stroke={color} strokeWidth="3" opacity="0.25" />
      <circle
        cx="23"
        cy="23"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeDasharray={`${bad ? c * 0.72 : c} ${c}`}
        strokeLinecap="round"
        transform="rotate(-90 23 23)"
        style={{ filter: glow ? `drop-shadow(0 0 5px ${color})` : undefined }}
      />
      {bad ? (
        <path d="M18 18l10 10M28 18L18 28" stroke={color} strokeWidth="2" />
      ) : (
        <path d="M16 23.5 20.5 28 30 17.5" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}
