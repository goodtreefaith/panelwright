"use client";

// Prompt Versions — single file, no dependencies besides React 18+.
// Copy this file into your app as components/prompt-versions.tsx and render <PromptVersions />.

import { useState } from "react";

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

type Ver = { id: string; date: string; score: number; latency: number; cost: number; author: string; prompt: string };

const VERSIONS: Ver[] = [
  { id: "v11", date: "Oct 28", score: 0.78, latency: 1400, cost: 0.9, author: "Mina Cho", prompt: "You are a support assistant. Answer the user." },
  { id: "v12", date: "Nov 9", score: 0.84, latency: 1200, cost: 0.75, author: "Sam Ortiz", prompt: "You are a friendly support assistant. Answer using the docs." },
  { id: "v13", date: "Live", score: 0.91, latency: 1180, cost: 0.75, author: "Ana Lima", prompt: "You are a friendly support assistant. Answer using only the provided docs and cite the section." },
  { id: "v14", date: "Nov 23", score: 0.88, latency: 980, cost: 0.6, author: "Ana Lima", prompt: "You are a support assistant. Answer using only the provided docs and cite the section. Be concise and never guess. Reply in under 80 words." },
];

type Part = { kind: "same" | "add" | "del"; text: string };

function diffWords(a: string, b: string): Part[] {
  const aw = a.split(/(\s+)/);
  const bw = b.split(/(\s+)/);
  const n = aw.length;
  const m = bw.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      const row = dp[i];
      const below = dp[i + 1];
      if (!row || !below) continue;
      row[j] = aw[i] === bw[j] ? (below[j + 1] ?? 0) + 1 : Math.max(below[j] ?? 0, row[j + 1] ?? 0);
    }
  }
  const out: Part[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (aw[i] === bw[j]) {
      out.push({ kind: "same", text: aw[i] ?? "" });
      i += 1;
      j += 1;
    } else if ((dp[i + 1]?.[j] ?? 0) >= (dp[i]?.[j + 1] ?? 0)) {
      out.push({ kind: "del", text: aw[i] ?? "" });
      i += 1;
    } else {
      out.push({ kind: "add", text: bw[j] ?? "" });
      j += 1;
    }
  }
  while (i < n) {
    out.push({ kind: "del", text: aw[i] ?? "" });
    i += 1;
  }
  while (j < m) {
    out.push({ kind: "add", text: bw[j] ?? "" });
    j += 1;
  }
  return out;
}

export default function PromptVersions({
  theme = "dark",
  accent = { h: 257, s: 0.61, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [live, setLive] = useState("v13");
  const [pick, setPick] = useState("v14");
  const liveVer = VERSIONS.find((v) => v.id === live) ?? VERSIONS[2];
  const cand = VERSIONS.find((v) => v.id === pick) ?? VERSIONS[3];
  const liveIdx = VERSIONS.findIndex((v) => v.id === live);
  const candIdx = VERSIONS.findIndex((v) => v.id === pick);
  const newer = candIdx > liveIdx;
  const dScore = (cand?.score ?? 0) - (liveVer?.score ?? 0);
  const dLat = (cand?.latency ?? 0) - (liveVer?.latency ?? 0);
  const dCost = (cand?.cost ?? 0) - (liveVer?.cost ?? 0);
  const parts = diffWords(liveVer?.prompt ?? "", cand?.prompt ?? "");
  const maxScore = Math.max(...VERSIONS.map((v) => v.score), 0.01);

  function promote() {
    if (!cand || cand.id === live) return;
    setLive(cand.id);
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
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
            <circle cx="12" cy="12" r="3" />
            <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>support-answer</span>
          <span style={{ marginLeft: "auto", borderRadius: 8, background: t.accentSoft, color: t.accent, fontFamily: MONO, fontSize: 10, padding: "3px 7px" }}>{live} live</span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{cand?.score.toFixed(2)}</span>
          <span style={{ fontSize: 11, color: t.ink2 }}>eval score · {cand?.id}</span>
          <span style={{ fontFamily: MONO, fontSize: 11, color: dScore < 0 ? t.bad : t.ok }}>{dScore > 0 ? "+" : ""}{dScore.toFixed(2)}</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginTop: 12 }}>
          {VERSIONS.map((v) => {
            const on = v.id === pick;
            const isLive = v.id === live;
            return (
              <button key={v.id} type="button" onClick={() => setPick(v.id)} style={{ border: 0, background: "transparent", color: t.ink, font: "inherit", cursor: "pointer", padding: 0 }}>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    margin: "0 auto",
                    borderRadius: 99,
                    display: "grid",
                    placeItems: "center",
                    border: `2px solid ${isLive ? t.accent : on ? t.ink2 : "transparent"}`,
                    boxShadow: isLive ? t.accentGlow : "none",
                    fontSize: 10,
                    fontWeight: 600,
                  }}
                >
                  {v.id}
                </div>
                <div style={{ marginTop: 4, fontFamily: MONO, fontSize: 9, color: t.muted }}>{isLive ? "Live" : v.date}</div>
                <div style={{ margin: "6px auto 0", width: "70%", height: 28, display: "flex", alignItems: "flex-end" }}>
                  <div style={{ width: "100%", height: `${(v.score / maxScore) * 100}%`, borderRadius: 3, background: t.accent, opacity: isLive ? 1 : 0.4, boxShadow: isLive ? t.accentGlow : "none" }} />
                </div>
                <div style={{ marginTop: 4, fontFamily: MONO, fontSize: 10 }}>{v.score.toFixed(2)}</div>
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: 12, background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 12, padding: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11 }}>
            <span style={{ width: 18, height: 18, borderRadius: 99, background: t.accent, color: "#141414", display: "grid", placeItems: "center", fontSize: 10, fontWeight: 700 }}>{cand?.author.slice(0, 1)}</span>
            <span>{cand?.author}</span>
            <span style={{ color: t.muted, fontFamily: MONO, fontSize: 10 }}>{liveVer?.id} → {cand?.id}</span>
          </div>
          <p style={{ margin: "8px 0 0", fontSize: 12, lineHeight: 1.45 }}>
            {parts.map((p, i) => (
              <span
                key={i}
                style={{
                  background: p.kind === "del" ? `${t.bad}33` : p.kind === "add" ? `${t.ok}33` : "transparent",
                  color: p.kind === "del" ? t.bad : p.kind === "add" ? t.ok : t.ink,
                  textDecoration: p.kind === "del" ? "line-through" : "none",
                  borderRadius: 3,
                }}
              >
                {p.text}
              </span>
            ))}
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 10 }}>
          <Metric t={t} k="SCORE" v={cand?.score.toFixed(2) ?? ""} d={dScore} good={dScore >= 0} money={false} ms={false} />
          <Metric t={t} k="P50 LATENCY" v={`${cand?.latency} ms`} d={dLat} good={dLat <= 0} money={false} ms />
          <Metric t={t} k="COST / 1K" v={`$${(cand?.cost ?? 0).toFixed(2)}`} d={dCost} good={dCost <= 0} money ms={false} />
        </div>

        <button
          type="button"
          onClick={promote}
          disabled={cand?.id === live}
          style={{
            marginTop: 12,
            width: "100%",
            border: 0,
            borderRadius: 8,
            background: cand?.id === live ? t.raised : t.accent,
            color: cand?.id === live ? t.muted : "#141414",
            font: "inherit",
            fontSize: 12.5,
            fontWeight: 650,
            padding: "8px 10px",
            cursor: cand?.id === live ? "default" : "pointer",
            boxShadow: cand?.id === live ? "none" : t.accentGlow,
          }}
        >
          {cand?.id === live ? `${cand.id} is live` : newer ? `Promote ${cand?.id}` : `Roll back to ${cand?.id}`}
        </button>
      </div>
    </div>
  );
}

function Metric({
  t,
  k,
  v,
  d,
  good,
  money,
  ms,
}: {
  t: ReturnType<typeof kit>;
  k: string;
  v: string;
  d: number;
  good: boolean;
  money: boolean;
  ms: boolean;
}) {
  const sign = d > 0 ? "+" : "";
  const shown = money ? `${sign}$${Math.abs(d).toFixed(2)}` : ms ? `${sign}${Math.round(d)} ms` : `${sign}${d.toFixed(2)}`;
  return (
    <div style={{ background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 8, padding: "6px 8px" }}>
      <div style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.08em", color: t.muted }}>{k}</div>
      <div style={{ fontSize: 13, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{v}</div>
      <div style={{ fontFamily: MONO, fontSize: 10, color: good ? t.ok : t.bad }}>{d === 0 ? "—" : shown}</div>
    </div>
  );
}
