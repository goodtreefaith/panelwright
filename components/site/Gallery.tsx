"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CATEGORIES,
  type Category,
  categoryLabel,
} from "@/lib/types";
import type { ComponentMeta } from "@/lib/types";
import { PREVIEWS } from "@/lib/generated/previews";
import { CopyButton } from "./CopyButton";

type Filter = "all" | Category;

const PAGE = 36;

const isCategory = (v: string | null): v is Category =>
  !!v && CATEGORIES.some((c) => c.id === v);

export function Gallery({ registry }: { registry: ComponentMeta[] }) {
  const params = useSearchParams();
  const initial = params.get("category");
  const [filter, setFilter] = useState<Filter>(isCategory(initial) ? initial : "all");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE);
  const searchRef = useRef<HTMLInputElement>(null);

  // Keep the filter in sync with ?category= (detail-page breadcrumbs link here).
  useEffect(() => {
    const c = params.get("category");
    setFilter(isCategory(c) ? c : "all");
  }, [params]);

  const choose = useCallback((f: Filter) => {
    setFilter(f);
    const url = new URL(window.location.href);
    if (f === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", f);
    window.history.replaceState(null, "", url);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement;
      const typing =
        el instanceof HTMLInputElement ||
        el instanceof HTMLTextAreaElement ||
        (el instanceof HTMLElement && el.isContentEditable);
      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape" && el === searchRef.current) {
        setQuery("");
        searchRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return registry.filter((c) => {
      if (filter !== "all" && c.category !== filter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.tags.some((t) => t.includes(q)) ||
        categoryLabel(c.category).toLowerCase().includes(q)
      );
    });
  }, [registry, filter, query]);

  const counts = useMemo(() => {
    const m: Record<string, number> = { all: registry.length };
    for (const c of registry) m[c.category] = (m[c.category] ?? 0) + 1;
    return m;
  }, [registry]);

  // Show results a page at a time. Every preview is inlined into the HTML, so
  // rendering 300 at once would make the first paint enormous.
  const visible = results.slice(0, shown);
  const remaining = results.length - visible.length;

  useEffect(() => {
    setShown(PAGE);
  }, [filter, query]);

  const current = filter === "all" ? null : CATEGORIES.find((c) => c.id === filter);

  return (
    <>
      <div className="toolbar" id="components">
        <div className="wrap toolbar-inner">
          <label className="search">
            <SearchIcon />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or tag"
              aria-label="Search components"
            />
            <kbd aria-hidden>/</kbd>
          </label>

          <div className="tabs" role="tablist" aria-label="Filter by category">
            <button
              className="tab"
              onClick={() => choose("all")}
              role="tab"
              aria-selected={filter === "all"}
            >
              All <span className="count">{counts.all}</span>
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                className="tab"
                onClick={() => choose(c.id)}
                role="tab"
                aria-selected={filter === c.id}
              >
                {c.label} <span className="count">{counts[c.id] ?? 0}</span>
              </button>
            ))}
          </div>

          <span className="sr-only" aria-live="polite">
            {results.length} {results.length === 1 ? "result" : "results"}
          </span>
        </div>
      </div>

      <div className="wrap">
        {current && (
          <div className="cat-intro">
            <h2>{current.label}</h2>
            <p>{current.blurb}</p>
          </div>
        )}

        <div className="grid">
          {visible.map((c, i) => (
            <ComponentCard key={c.slug} meta={c} index={i} />
          ))}
          {results.length === 0 && (
            <div className="empty">
              Nothing matches “{query}”{current ? ` in ${current.label}` : ""}.
              <br />
              <button
                className="btn"
                style={{ marginTop: 16 }}
                onClick={() => {
                  setQuery("");
                  choose("all");
                }}
              >
                Clear search and filters
              </button>
            </div>
          )}
        </div>

        {remaining > 0 && (
          <div className="load-more">
            <button className="btn" onClick={() => setShown((s) => s + PAGE)}>
              Show {Math.min(remaining, PAGE)} more
            </button>
            <span className="load-more-note">
              {visible.length} of {results.length}
            </span>
          </div>
        )}
      </div>
    </>
  );
}

/**
 * Scales a preview down (never up) so more of it fits the card stage. Taller
 * components still crop at the bottom, but the top — where the title and the
 * focal number live — is always visible.
 */
function FitStage({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = ref.current;
    const stage = el?.parentElement;
    if (!el || !stage) return;
    const measure = () => {
      const cs = getComputedStyle(stage);
      const availW = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const availH = stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const w = el.offsetWidth || 1;
      const h = el.offsetHeight || 1;
      setScale(Math.min(1, availW / w, Math.max(0.86, availH / h)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className="fit" style={{ transform: scale < 1 ? `scale(${scale})` : undefined }}>
      {children}
    </div>
  );
}

function ComponentCard({ meta, index }: { meta: ComponentMeta; index: number }) {
  const Preview = PREVIEWS[meta.slug];
  const [stageTheme, setStageTheme] = useState<"light" | "dark">(
    index % 5 === 1 || index % 5 === 3 ? "dark" : "light",
  );

  const toggleStage = useCallback(() => {
    setStageTheme((t) => (t === "dark" ? "light" : "dark"));
  }, []);

  const next = stageTheme === "dark" ? "light" : "dark";

  return (
    <article className="card">
      <div className={`card-stage ${stageTheme === "dark" ? "stage-dark" : ""}`}>
        {Preview ? (
          <FitStage>
            <Preview theme={stageTheme} />
          </FitStage>
        ) : (
          <div className="stage-missing">
            <span>Preview not wired up yet</span>
            <code>{meta.slug}.tsx</code>
          </div>
        )}
      </div>

      <div className="card-foot">
        <div style={{ minWidth: 0 }}>
          <div className="card-title">
            <Link href={`/components/${meta.slug}`}>{meta.title}</Link>
          </div>
          <div className="card-cat">{categoryLabel(meta.category)}</div>
        </div>
        <div className="card-actions">
          <button
            className="mini-btn square"
            onClick={toggleStage}
            title={`Preview in ${next} theme`}
            aria-label={`Preview ${meta.title} in ${next} theme`}
          >
            {stageTheme === "dark" ? <SunIcon /> : <MoonIcon />}
          </button>
          <CopyButton slug={meta.slug} label="Copy" className="mini-btn" />
          <Link
            href={`/components/${meta.slug}`}
            className="mini-btn"
            aria-label={`Open ${meta.title}`}
          >
            Open
          </Link>
        </div>
      </div>
    </article>
  );
}

function SearchIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    </svg>
  );
}
