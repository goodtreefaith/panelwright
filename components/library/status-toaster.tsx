"use client";

// Status Toaster — single file, no dependencies besides React 18+.
// Copy this file into your app as components/status-toaster.tsx and render <StatusToaster />.

import { useEffect, useState } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f2f5f6", ink: "#0d1417", ink2: "#39474d",
    muted: "#5f6d73", line: "#dbe2e5", accent: "#0a6c86", ok: "#1b7f4c",
    warn: "#9a6200", bad: "#b8322a",
  },
  dark: {
    bg: "#111517", panel: "#182023", ink: "#ecf1f3", ink2: "#b6c3c8",
    muted: "#869399", line: "#263136", accent: "#56c3dc", ok: "#4fcf95",
    warn: "#e3ae4c", bad: "#f07a6c",
  },
};

type Flavor = "success" | "warning" | "error";

const FLAVORS: Record<Flavor, { title: string; body: string; icon: string }> = {
  success: { title: "Changes published", body: "Your site is live at acme.com", icon: "M5 12.5l4.5 4.5L19 7.5" },
  warning: { title: "Storage almost full", body: "184 GB of 200 GB used — upgrade soon", icon: "M12 6v8M12 18h.01" },
  error: { title: "Upload failed", body: "brand-kit.zip exceeded the 100 MB limit", icon: "M6 6l12 12M18 6L6 18" },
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
          border: `1px solid ${c}40`,
          borderRadius: 10,
          padding: "11px 12px",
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
            flexShrink: 0,
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={f.icon} />
          </svg>
        </span>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 11.5, fontWeight: 590, color: t.ink }}>{f.title}</div>
          <div style={{ fontSize: 10.5, color: t.muted, marginTop: 1, lineHeight: 1.45 }}>{f.body}</div>
          {flavor === "success" && (
            <div style={{ marginTop: 7, display: "flex", gap: 6 }}>
              <span style={{ fontSize: 10, color: c, fontWeight: 550, cursor: "pointer" }}>View site</span>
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
                  fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
                }}
              >
                retry
              </span>
            </div>
          )}
        </div>
        <button
          aria-label="Dismiss"
          style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 2, display: "grid", placeItems: "center" }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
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
              fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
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
            fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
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
