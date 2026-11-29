"use client";

// Button States — single file, no dependencies besides React 18+.
// Copy this file into your app as components/button-states.tsx and render <ButtonStates />.

import { useRef, useState, type ReactNode } from "react";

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

type Phase = "idle" | "busy" | "ok" | "bad";

function Ico({ c, size = 14, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

export default function ButtonStates({
  theme = "dark",
  accent = { h: 221, s: 0.69, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [fail, setFail] = useState(false);
  const [save, setSave] = useState<Phase>("idle");
  const [pay, setPay] = useState<Phase>("idle");
  const [payPct, setPayPct] = useState(0);
  const [hold, setHold] = useState(0);
  const [holdPhase, setHoldPhase] = useState<Phase>("idle");
  const holdRaf = useRef<number | null>(null);
  const payRaf = useRef<number | null>(null);
  const saveTimer = useRef<number | null>(null);

  const clearHold = () => {
    if (holdRaf.current != null) cancelAnimationFrame(holdRaf.current);
    holdRaf.current = null;
  };

  const runSave = () => {
    if (save === "busy") return;
    if (save === "ok" || save === "bad") { setSave("idle"); return; }
    setSave("busy");
    if (saveTimer.current != null) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => setSave(fail ? "bad" : "ok"), 900);
  };

  const runPay = () => {
    if (pay === "busy") return;
    if (pay === "ok" || pay === "bad") { setPay("idle"); setPayPct(0); return; }
    setPay("busy");
    setPayPct(0);
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 1200);
      setPayPct(p);
      if (p < 1) payRaf.current = requestAnimationFrame(step);
      else setPay(fail ? "bad" : "ok");
    };
    payRaf.current = requestAnimationFrame(step);
  };

  const startHold = () => {
    if (holdPhase === "ok" || holdPhase === "bad") { setHoldPhase("idle"); setHold(0); return; }
    setHoldPhase("busy");
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 850);
      setHold(p);
      if (p < 1) holdRaf.current = requestAnimationFrame(step);
      else setHoldPhase(fail ? "bad" : "ok");
    };
    clearHold();
    holdRaf.current = requestAnimationFrame(step);
  };

  const endHold = () => {
    if (holdPhase !== "busy") return;
    clearHold();
    setHold(0);
    setHoldPhase("idle");
  };

  const saveLabel = save === "ok" ? "Saved" : save === "bad" ? "Couldn't save" : "Save changes";
  const payLabel = pay === "ok" ? "Paid" : pay === "bad" ? "Payment failed" : "Pay $49.00";
  const holdLabel = holdPhase === "ok" ? "Project deleted" : holdPhase === "bad" ? "Couldn't delete" : "Hold to delete project";
  const saveBg = save === "bad" ? t.bad : t.accent;
  const payBg = t.dark ? "#f5f5f4" : "#101010";
  const payFg = t.dark ? "#141414" : "#f5f5f4";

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
          ? "inset 0 1px 0 rgba(255,255,255,0.05), 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "inset 0 1px 0 rgba(255,255,255,0.9), 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <style>{`@keyframes bs-spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Ico c={t.accent} size={14}>
            <path d="m4 4 7.5 16 2.2-6.3L20 11.5 4 4z" />
          </Ico>
          <span style={{ fontSize: 13, fontWeight: 650 }}>Button states</span>
          <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: t.ink2 }}>
            Fail
            <button
              role="switch"
              aria-checked={fail}
              aria-label="Fail"
              onClick={() => {
                if (saveTimer.current != null) window.clearTimeout(saveTimer.current);
                if (payRaf.current != null) cancelAnimationFrame(payRaf.current);
                clearHold();
                setFail((v) => !v);
                setSave("idle");
                setPay("idle");
                setPayPct(0);
                setHold(0);
                setHoldPhase("idle");
              }}
              style={{ width: 36, height: 20, borderRadius: 99, border: 0, padding: 2, cursor: "pointer", background: fail ? t.bad : t.sunken, boxShadow: `inset 0 0 0 1px ${fail ? t.bad : t.lineStrong}`, display: "flex", justifyContent: fail ? "flex-end" : "flex-start" }}
            >
              <span style={{ width: 16, height: 16, borderRadius: 99, background: "#f5f5f4" }} />
            </button>
          </span>
        </div>

        <div style={{ marginTop: 16, fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>MORPH TO SPINNER</div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 8 }}>
          <button
            onClick={runSave}
            style={{
              width: save === "busy" ? 42 : "100%",
              height: 42,
              border: 0,
              borderRadius: save === "busy" ? 21 : 999,
              background: saveBg,
              color: "#fff",
              font: "inherit",
              fontSize: 13.5,
              fontWeight: 650,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              boxShadow: save === "bad" ? "none" : t.accentGlow,
              transition: "width .28s ease, border-radius .28s ease, background .2s",
              overflow: "hidden",
            }}
          >
            {save === "busy" ? (
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden style={{ animation: "bs-spin .7s linear infinite" }}>
                <circle cx="12" cy="12" r="8" stroke="#fff" strokeWidth="2.5" fill="none" opacity="0.25" />
                <path d="M12 4a8 8 0 0 1 8 8" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              </svg>
            ) : (
              saveLabel
            )}
          </button>
        </div>

        <div style={{ marginTop: 16, fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>INLINE PROGRESS</div>
        <button
          onClick={runPay}
          style={{
            marginTop: 8,
            width: "100%",
            height: 42,
            border: 0,
            borderRadius: 999,
            background: pay === "bad" ? t.bad : payBg,
            color: pay === "bad" ? "#fff" : payFg,
            font: "inherit",
            fontSize: 13.5,
            fontWeight: 650,
            cursor: "pointer",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${payPct * 100}%`, background: pay === "bad" ? "rgba(255,255,255,0.25)" : t.ink, opacity: pay === "bad" ? 1 : 0.14 }} />
          <span style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 8 }}>
            {pay === "idle" || pay === "busy" ? (
              <Ico c={payFg} size={13}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></Ico>
            ) : null}
            {payLabel}
          </span>
        </button>

        <div style={{ marginTop: 16, fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>HOLD TO CONFIRM</div>
        <button
          onPointerDown={startHold}
          onPointerUp={endHold}
          onPointerLeave={endHold}
          style={{
            marginTop: 8,
            width: "100%",
            height: 42,
            borderRadius: 999,
            border: `1px solid ${t.bad}`,
            background: t.dark ? "#2a1614" : "#fff4f2",
            color: holdPhase === "ok" ? "#fff" : t.bad,
            font: "inherit",
            fontSize: 13.5,
            fontWeight: 650,
            cursor: "pointer",
            position: "relative",
            overflow: "hidden",
            boxShadow: `0 0 18px ${t.bad}33`,
          }}
        >
          <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(holdPhase === "ok" ? 1 : hold) * 100}%`, background: t.bad, opacity: holdPhase === "ok" ? 1 : 0.35 }} />
          <span style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 8 }}>
            <Ico c="currentColor" size={13}><path d="M4 7h16" /><path d="M9 7V5h6v2" /><path d="M7 7l1 13h8l1-13" /></Ico>
            {holdLabel}
          </span>
        </button>

        <div style={{ marginTop: 14, textAlign: "center", fontSize: 11, color: t.muted }}>
          {fail ? "These actions will fail." : "Flip Fail to preview the error states."}
        </div>
      </div>
    </div>
  );
}
