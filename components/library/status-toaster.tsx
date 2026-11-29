"use client";

// Status Toaster — single file, no dependencies besides React 18+.
// Copy this file into your app as components/status-toaster.tsx and render <StatusToaster />.

import { useEffect, useState } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f7f6f3", ink: "#141312", ink2: "#4a4741",
    muted: "#8a857c", line: "#e4e0d8", accent: "#4b5bd6", ok: "#1f8a5b",
    warn: "#b8791a", bad: "#c0453a",
  },
  dark: {
    bg: "#171716", panel: "#201f1e", ink: "#f4f2ed", ink2: "#c4c0b8",
    muted: "#8a857c", line: "#2e2c29", accent: "#8b95ff", ok: "#4ecf9a",
    warn: "#e0ac54", bad: "#f07d70",
  },
};

type Flavor = "success" | "warning" | "error";

const FLAVORS: Record<Flavor, { title: string; body: string; icon: string }> = {
  success: { title: "Changes published", body: "Your site is live at acme.com", icon: "✓" },
  warning: { title: "Storage almost full", body: "184 GB of 200 GB used — upgrade soon", icon: "!" },
  error: { title: "Upload failed", body: "brand-kit.zip exceeded the 100 MB limit", icon: "×" },
};

export default function StatusToaster({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [flavor, setFlavor] = useState<Flavor>("success");
  const [cycle, setCycle] = useState(true);
  const [key, setKey] = useState(0);

  useEffect(() => {
    if (!cycle) return;
    const id = setInterval(() => {
      const order: Flavor[] = ["success", "warning", "error"];
      setFlavor((f) => order[(order.indexOf(f) + 1) % 3]);
      setKey((k) => k + 1);
    }, 2600);
    return () => clearInterval(id);
  }, [cycle]);

  const f = FLAVORS[flavor];
  const c = flavor === "success" ? t.ok : flavor === "warning" ? t.warn : t.bad;

  return (
    <div style={{ width: 330, fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif', boxSizing: "border-box" }}>
      <div
        key={key}
        style={{
          display: "flex",
          gap: 10,
          background: t.bg,
          border: `1px solid ${t.line}`,
          borderLeft: `3px solid ${c}`,
          borderRadius: 10,
          padding: "11px 12px",
          boxShadow: "0 10px 28px -18px rgba(0,0,0,.4)",
          animation: "stin 0.34s cubic-bezier(.2,.9,.25,1)",
          alignItems: "flex-start",
        }}
      >
        <span
          style={{
            width: 21,
            height: 21,
            borderRadius: 6,
            background: `${c}1c`,
            color: c,
            display: "grid",
            placeItems: "center",
            fontSize: 12,
            fontWeight: 700,
            flexShrink: 0,
          }}
        >
          {f.icon}
        </span>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 11.5, fontWeight: 590, color: t.ink }}>{f.title}</div>
          <div style={{ fontSize: 10.5, color: t.muted, marginTop: 1, lineHeight: 1.45 }}>{f.body}</div>
          {flavor === "success" && (
            <div style={{ marginTop: 7, display: "flex", gap: 6 }}>
              <span style={{ fontSize: 10, color: c, fontWeight: 550, cursor: "pointer" }}>View site →</span>
              <span style={{ fontSize: 10, color: t.muted, cursor: "pointer" }}>Undo</span>
            </div>
          )}
          {flavor === "warning" && (
            <div style={{ marginTop: 7, height: 3, borderRadius: 999, background: t.panel, overflow: "hidden" }}>
              <div style={{ width: "92%", height: "100%", background: c }} />
            </div>
          )}
          {flavor === "error" && (
            <div style={{ marginTop: 7 }}>
              <span
                style={{
                  fontSize: 9.5,
                  border: `1px solid ${c}55`,
                  color: c,
                  borderRadius: 4,
                  padding: "1px 6px",
                  fontFamily: "ui-monospace, monospace",
                }}
              >
                retry
              </span>
            </div>
          )}
        </div>
        <button
          aria-label="Dismiss"
          style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", fontSize: 13, lineHeight: 1 }}
        >
          ×
        </button>
      </div>

      <div style={{ display: "flex", gap: 4, marginTop: 9, alignItems: "center" }}>
        {(["success", "warning", "error"] as Flavor[]).map((x) => (
          <button
            key={x}
            onClick={() => {
              setFlavor(x);
              setKey((k) => k + 1);
            }}
            style={{
              border: `1px solid ${flavor === x ? t.ink : t.line}`,
              background: flavor === x ? t.ink : "transparent",
              color: flavor === x ? t.bg : t.muted,
              borderRadius: 5,
              padding: "2px 7px",
              fontSize: 9.5,
              fontFamily: "ui-monospace, monospace",
              cursor: "pointer",
            }}
          >
            {x}
          </button>
        ))}
        <button
          onClick={() => setCycle((c2) => !c2)}
          style={{
            marginLeft: "auto",
            border: 0,
            background: "transparent",
            color: t.muted,
            fontSize: 9.5,
            fontFamily: "ui-monospace, monospace",
            cursor: "pointer",
          }}
        >
          {cycle ? "stop cycle" : "auto cycle"}
        </button>
      </div>

      <style>{`@keyframes stin{from{opacity:0;transform:translateY(-6px) scale(.98)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
