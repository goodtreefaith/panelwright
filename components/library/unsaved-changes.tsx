"use client";

// Unsaved Changes — single file, no dependencies besides React 18+.
// Copy this file into your app as components/unsaved-changes.tsx and render <UnsavedChanges />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

type Tab = "profile" | "billing" | "security";
type Draft = { name: string; title: string; bio: string; digest: boolean; twofa: boolean };

const SAVED: Draft = {
  name: "Riley Brooks",
  title: "Product Designer",
  bio: "Designing calm software.",
  digest: true,
  twofa: false,
};

export default function UnsavedChanges({
  theme = "dark",
  accent = { h: 43, s: 0.86, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [tab, setTab] = useState<Tab>("profile");
  const [saved, setSaved] = useState<Draft>(SAVED);
  const [draft, setDraft] = useState<Draft>(SAVED);
  const dirty =
    draft.name !== saved.name ||
    draft.title !== saved.title ||
    draft.bio !== saved.bio ||
    draft.digest !== saved.digest ||
    draft.twofa !== saved.twofa;
  const onInk = t.dark ? "#141414" : "#ffffff";

  const field = (label: string, key: "name" | "title" | "bio") => (
    <label style={{ display: "block", marginTop: 10 }}>
      <span style={{ display: "block", fontSize: 11, color: t.ink2, marginBottom: 5 }}>{label}</span>
      <input
        value={draft[key]}
        onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
        style={{
          width: "100%",
          boxSizing: "border-box",
          background: t.raised,
          border: `1px solid ${t.line}`,
          borderRadius: 10,
          color: t.ink,
          font: "inherit",
          fontSize: 13,
          padding: "9px 10px",
          outline: "none",
        }}
      />
    </label>
  );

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
      <div style={{ display: "flex", gap: 2, padding: 3, borderRadius: 12, background: t.sunken, border: `1px solid ${t.line}` }}>
        {(["profile", "billing", "security"] as const).map((id) => {
          const on = tab === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              onClick={() => setTab(id)}
              style={{
                flex: 1,
                border: 0,
                borderRadius: 9,
                padding: "7px 8px",
                font: "inherit",
                fontSize: 12,
                fontWeight: 620,
                cursor: "pointer",
                background: on ? t.raised : "transparent",
                color: on ? t.ink : t.muted,
                boxShadow: on ? `0 1px 0 ${t.lineStrong}` : "none",
                textTransform: "capitalize",
              }}
            >
              {id}
            </button>
          );
        })}
      </div>

      {tab === "profile" && (
        <div>
          {field("Display name", "name")}
          {field("Job title", "title")}
          {field("Bio", "bio")}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 14 }}>
            <button
              type="button"
              aria-pressed={draft.digest}
              aria-label="Weekly email digest"
              onClick={() => setDraft((d) => ({ ...d, digest: !d.digest }))}
              style={{ width: 34, height: 20, borderRadius: 99, border: 0, padding: 2, background: draft.digest ? t.accent : t.raised, cursor: "pointer", boxShadow: draft.digest ? "none" : `inset 0 0 0 1px ${t.line}` }}
            >
              <span style={{ display: "block", width: 16, height: 16, borderRadius: 99, background: "#fff", transform: draft.digest ? "translateX(14px)" : "none" }} />
            </button>
            <span style={{ fontSize: 12.5 }}>Weekly email digest</span>
          </div>
        </div>
      )}

      {tab === "billing" && (
        <div style={{ marginTop: 12, display: "grid", gap: 8 }}>
          <Row label="Plan" value="Pro · yearly" t={t} />
          <Row label="Card" value="Visa ···· 4242" t={t} />
          <Row label="Next invoice" value="Dec 27 · $144" t={t} />
        </div>
      )}

      {tab === "security" && (
        <div style={{ marginTop: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              type="button"
              aria-pressed={draft.twofa}
              aria-label="Two-factor authentication"
              onClick={() => setDraft((d) => ({ ...d, twofa: !d.twofa }))}
              style={{ width: 34, height: 20, borderRadius: 99, border: 0, padding: 2, background: draft.twofa ? t.accent : t.raised, cursor: "pointer" }}
            >
              <span style={{ display: "block", width: 16, height: 16, borderRadius: 99, background: "#fff", transform: draft.twofa ? "translateX(14px)" : "none" }} />
            </button>
            <span style={{ fontSize: 12.5 }}>Two-factor authentication</span>
          </div>
          <div style={{ marginTop: 12, fontSize: 12, color: t.ink2 }}>Mac · Manila · active now</div>
        </div>
      )}

      <div style={{ marginTop: 16, minHeight: 36, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
        {dirty ? (
          <>
            <span style={{ fontSize: 11.5, color: t.warn, marginRight: "auto" }}>Unsaved changes</span>
            <button type="button" onClick={() => setDraft(saved)} style={{ borderRadius: 8, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, font: "inherit", fontSize: 11.5, padding: "6px 8px", cursor: "pointer" }}>Discard</button>
            <button type="button" onClick={() => setSaved(draft)} style={{ border: 0, borderRadius: 8, background: t.accent, color: onInk, font: "inherit", fontSize: 11.5, fontWeight: 700, padding: "6px 10px", cursor: "pointer" }}>Save</button>
          </>
        ) : (
          <span style={{ fontSize: 11, color: t.muted }}>All changes saved</span>
        )}
      </div>
    </div>
  );
}

function Row({ label, value, t }: { label: string; value: string; t: ReturnType<typeof kit> }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 8, padding: "10px 10px", borderRadius: 10, background: t.raised, border: `1px solid ${t.line}`, fontSize: 12.5 }}>
      <span style={{ color: t.ink2 }}>{label}</span>
      <span style={{ fontWeight: 620 }}>{value}</span>
    </div>
  );
}
