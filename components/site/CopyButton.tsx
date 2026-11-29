"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTheme } from "@/components/site/ThemeProvider";

/**
 * Copy the component's .tsx to the clipboard.
 *
 * The source is fetched from /api/source/<slug> on first use rather than
 * bundled, so the gallery stays small even with hundreds of components.
 */
export function CopyButton({
  slug,
  label = "Copy",
  className = "btn",
  doneLabel = "Copied",
}: {
  slug: string;
  label?: string;
  className?: string;
  doneLabel?: string;
}) {
  const { theme } = useTheme();
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const copy = useCallback(async () => {
    setState("loading");
    try {
      const res = await fetch(`/api/source/${slug}`, { cache: "force-cache" });
      if (!res.ok) throw new Error(String(res.status));
      const text = await res.text();

      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setState("done");
    } catch {
      setState("error");
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1700);
  }, [slug]);

  return (
    <button
      className={className}
      onClick={copy}
      data-done={state === "done"}
      aria-live="polite"
      aria-label={`Copy ${slug}.tsx`}
    >
      {state === "done" ? (
        <>
          <CheckIcon />
          {doneLabel}
        </>
      ) : state === "error" ? (
        <>
          <span style={{ fontFamily: "var(--mono)" }}>!</span>
          Retry
        </>
      ) : state === "loading" ? (
        <>
          <SpinnerIcon />
          Copying
        </>
      ) : (
        <>
          <CopyIcon />
          {label}
        </>
      )}
    </button>
  );
}

/** Link that downloads the .tsx instead of copying it. */
export function DownloadButton({ slug }: { slug: string }) {
  const { theme } = useTheme();
  void theme;
  return (
    <a className="btn" href={`/api/source/${slug}`} download={`${slug}.tsx`}>
      <DownloadIcon />
      Download
    </a>
  );
}

function CopyIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m20 6-11 11-5-5" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 21h16" />
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" style={{ animation: "spin .8s linear infinite" }} aria-hidden>
      <path d="M21 12a9 9 0 1 1-6.2-8.6" />
    </svg>
  );
}
