"use client";

import { useEffect, useMemo, useState } from "react";
import { PREVIEWS } from "@/lib/generated/previews";
import { sourceUrl } from "@/lib/paths";
import { CATEGORY_TONE, categoryLabel, type Category } from "@/lib/types";
import { CopyButton, DownloadButton } from "./CopyButton";
import { FitStage } from "./FitStage";

type Mode = "preview" | "code";

export function DetailView({
  slug,
  meta,
}: {
  slug: string;
  meta: { category: Category; description: string };
}) {
  const [mode, setMode] = useState<Mode>("preview");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [code, setCode] = useState<string | null>(null);
  const [codeError, setCodeError] = useState(false);

  const Preview = PREVIEWS[slug];
  const tone = CATEGORY_TONE[meta.category];

  // Fetch the source once on load: the side panel shows the first lines, and
  // the Code tab shows all of it. It is a small static file.
  useEffect(() => {
    if (code !== null) return;
    let alive = true;
    fetch(sourceUrl(slug))
      .then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
      .then((t) => {
        if (alive) setCode(t);
      })
      .catch(() => {
        if (alive) setCodeError(true);
      });
    return () => {
      alive = false;
    };
  }, [code, slug]);

  const lines = useMemo(() => (code ?? "").split("\n"), [code]);

  return (
    <div className="detail-body">
      <div className="panel">
        <div className="panel-head">
          <span className="panel-label">
            {mode === "preview" ? "Live preview" : "Source"}
          </span>
          <div className="spacer" />
          <div className="seg" role="tablist">
            <button
              data-active={mode === "preview"}
              onClick={() => setMode("preview")}
              role="tab"
              aria-selected={mode === "preview"}
            >
              Preview
            </button>
            <button
              data-active={mode === "code"}
              onClick={() => setMode("code")}
              role="tab"
              aria-selected={mode === "code"}
            >
              Code
            </button>
          </div>
          {mode === "preview" && (
            <div className="seg" style={{ marginLeft: 6 }} role="group" aria-label="Preview theme">
              <button data-active={theme === "light"} onClick={() => setTheme("light")}>
                Light
              </button>
              <button data-active={theme === "dark"} onClick={() => setTheme("dark")}>
                Dark
              </button>
            </div>
          )}
        </div>

        {mode === "preview" ? (
          <div className="live-stage" data-theme={theme}>
            {Preview ? (
              <FitStage fitHeight={false}>
                <Preview theme={theme} />
              </FitStage>
            ) : (
              <span style={{ color: "var(--muted)", fontSize: 13 }}>
                No preview wired up for this one yet.
              </span>
            )}
          </div>
        ) : (
          <div className="code-wrap">
            {codeError ? (
              <div style={{ padding: 20, fontSize: 13, color: "var(--muted)" }}>
                Couldn&apos;t load the source. The file is at{" "}
                <code>components/library/{slug}.tsx</code>.
              </div>
            ) : code === null ? (
              <div className="code-skeleton" aria-hidden>
                {Array.from({ length: 14 }, (_, i) => (
                  <span key={i} style={{ width: `${45 + ((i * 37) % 45)}%` }} />
                ))}
              </div>
            ) : (
              <pre className="code">
                {lines.map((l, i) => (
                  <span key={i}>
                    <span className="ln">{i + 1}</span>
                    {l || " "}
                    {"\n"}
                  </span>
                ))}
              </pre>
            )}
          </div>
        )}
      </div>

      <div style={{ display: "grid", gap: 14 }}>
        <div className="panel">
          <div className="panel-head">
            <span className="panel-label">components/{slug}.tsx</span>
            <div className="spacer" />
            <CopyButton slug={slug} label="Copy .tsx" className="mini-btn" />
            <DownloadButton slug={slug} className="mini-btn" />
          </div>
          <div className="code-wrap" style={{ maxHeight: 300 }}>
            {code === null && !codeError ? (
              <CodePeek slug={slug} />
            ) : (
              <pre className="code">
                {lines.slice(0, 22).map((l, i) => (
                  <span key={i}>
                    <span className="ln">{i + 1}</span>
                    {l || " "}
                    {"\n"}
                  </span>
                ))}
                {lines.length > 22 ? (
                  <span style={{ color: "var(--muted)" }}>
                    {"  "}… {lines.length - 22} more lines
                  </span>
                ) : null}
              </pre>
            )}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <span className="panel-label">Details</span>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
            <tbody style={{ fontFamily: "var(--mono)", fontSize: 11.5 }}>
              <Row k="theme" v={'"light" | "dark"'} d={'"light"'} />
              <Row k="category" v={categoryLabel(meta.category)} d="—" />
              <Row k="deps" v="react >=18" d="—" />
            </tbody>
          </table>
          <div style={{ padding: "0 14px 14px", fontSize: 12, color: "var(--muted)", lineHeight: 1.55 }}>
            <span className="cat-dot" style={{ background: tone, marginRight: 8 }} />
            {meta.description}
          </div>
        </div>
      </div>
    </div>
  );
}

function CodePeek({ slug }: { slug: string }) {
  return (
    <div className="code-skeleton" aria-hidden>
      {Array.from({ length: 12 }, (_, i) => (
        <span key={i} style={{ width: `${40 + ((i * 41) % 48)}%` }} />
      ))}
      <span className="sr-only">{slug}</span>
    </div>
  );
}

function Row({ k, v, d }: { k: string; v: string; d: string }) {
  return (
    <tr style={{ borderTop: "1px solid var(--line)" }}>
      <td style={{ padding: "9px 14px", color: "var(--ink)" }}>{k}</td>
      <td style={{ padding: "9px 14px", color: "var(--ink-2)" }}>{v}</td>
      <td style={{ padding: "9px 14px", color: "var(--muted)" }}>{d}</td>
    </tr>
  );
}
