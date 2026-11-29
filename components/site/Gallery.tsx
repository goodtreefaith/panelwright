"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  CATEGORIES,
  CATEGORY_TONE,
  type Category,
  categoryLabel,
} from "@/lib/types";
import type { ComponentMeta, Tier } from "@/lib/types";
import { PREVIEWS } from "@/lib/generated/previews";
import { CopyButton } from "./CopyButton";

type Filter = "all" | Category;
type TierFilter = "all" | Tier;

const PAGE = 36;

export function Gallery({ registry }: { registry: ComponentMeta[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [tier, setTier] = useState<TierFilter>("all");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE);
  const searchRef = useRef<HTMLInputElement>(null);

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
      if (tier !== "all" && c.tier !== tier) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.tags.some((t) => t.includes(q)) ||
        categoryLabel(c.category).toLowerCase().includes(q)
      );
    });
  }, [registry, filter, tier, query]);

  const counts = useMemo(() => {
    const m: Record<string, number> = { all: registry.length };
    for (const c of registry) m[c.category] = (m[c.category] ?? 0) + 1;
    return m;
  }, [registry]);

  const freeCount = useMemo(() => registry.filter((c) => c.tier === "free").length, [registry]);

  // Show results a page at a time. Every preview is inlined into the HTML, so
  // rendering 300 at once would make the first paint enormous.
  const visible = results.slice(0, shown);
  const remaining = results.length - visible.length;

  useEffect(() => {
    setShown(PAGE);
  }, [filter, tier, query]);

  return (
    <>
      <div className="toolbar">
        <div className="wrap toolbar-inner">
          <label className="search">
            <SearchIcon />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search components, tags…"
              aria-label="Search components"
            />
            <kbd>/</kbd>
          </label>

          <div className="pills" role="tablist" aria-label="Filter by category">
            <button
              className="pill"
              data-active={filter === "all"}
              onClick={() => setFilter("all")}
              role="tab"
              aria-selected={filter === "all"}
            >
              All <span className="count">{counts.all}</span>
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                className="pill"
                data-active={filter === c.id}
                onClick={() => setFilter(c.id)}
                role="tab"
                aria-selected={filter === c.id}
              >
                <span className="pill-dot" style={{ background: CATEGORY_TONE[c.id] }} />
                {c.label} <span className="count">{counts[c.id] ?? 0}</span>
              </button>
            ))}
          </div>

          <div className="seg tier-seg" role="group" aria-label="Filter by tier">
            <button data-active={tier === "all"} onClick={() => setTier("all")}>
              All
            </button>
            <button data-active={tier === "free"} onClick={() => setTier("free")}>
              Free {freeCount}
            </button>
            <button data-active={tier === "pro"} onClick={() => setTier("pro")}>
              Pro
            </button>
          </div>

          <span className="result-count">{results.length} shown</span>
        </div>
      </div>

      <div className="wrap">
        <div className="grid">
          {visible.map((c, i) => (
            <ComponentCard key={c.slug} meta={c} index={i} />
          ))}
          {results.length === 0 && (
            <div className="empty">
              No components match “{query}”.
              <br />
              <button
                className="mini-btn"
                style={{ marginTop: 14, opacity: 1 }}
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                  setTier("all");
                }}
              >
                reset filters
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

function ComponentCard({ meta, index }: { meta: ComponentMeta; index: number }) {
  const Preview = PREVIEWS[meta.slug];
  const [stageTheme, setStageTheme] = useState<"light" | "dark">(
    index % 5 === 1 || index % 5 === 3 ? "dark" : "light",
  );

  const toggleStage = useCallback(() => {
    setStageTheme((t) => (t === "dark" ? "light" : "dark"));
  }, []);

  const tone = CATEGORY_TONE[meta.category];

  return (
    <article className="card">
      <Link
        href={`/components/${meta.slug}`}
        className={`card-stage ${stageTheme === "dark" ? "stage-dark" : ""}`}
        aria-label={`Open ${meta.title}`}
      >
        <span className="tier-flag" data-tier={meta.tier}>
          {meta.tier}
        </span>
        {Preview ? (
          <Preview theme={stageTheme} />
        ) : (
          <div className="stage-missing">
            <span>preview pending</span>
            <code>{meta.slug}.tsx</code>
          </div>
        )}
        <span className="stage-hover">Open live view</span>
      </Link>

      <div className="card-foot">
        <div style={{ minWidth: 0 }}>
          <div className="card-title">{meta.title}</div>
          <div className="card-cat">
            <span className="pill-dot" style={{ background: tone }} />
            {categoryLabel(meta.category)}
          </div>
        </div>
        <div className="card-actions">
          <CopyButton slug={meta.slug} label="Copy" className="mini-btn" />
          <button
            className="mini-btn"
            onClick={toggleStage}
            title="Toggle preview theme"
            aria-label="Toggle preview theme"
          >
            {stageTheme === "dark" ? "☀" : "☾"}
          </button>
        </div>
      </div>
    </article>
  );
}

function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}
