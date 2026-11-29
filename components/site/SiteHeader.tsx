"use client";

import Link from "next/link";
import { useTheme } from "./ThemeProvider";

export const REPO_URL = "https://github.com/goodtreefaith/supply-open";

export function SiteHeader() {
  const { theme, toggle } = useTheme();
  const next = theme === "dark" ? "light" : "dark";

  return (
    <header className="site-head">
      <div className="wrap site-head-inner">
        <Link href="/" className="brand">
          <span className="brand-mark" aria-hidden>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
              <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
              <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
              <path d="M17 13.5v7M13.5 17h7" />
            </svg>
          </span>
          Supply Open
        </Link>
        <span className="brand-sub">Free and MIT licensed</span>

        <nav className="nav-links" aria-label="Main">
          <Link href="/" className="nav-link">
            Components
          </Link>
          <Link href="/docs" className="nav-link">
            Docs
          </Link>
          <a href={REPO_URL} className="nav-link nav-link-wide" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <button
            className="icon-btn"
            onClick={toggle}
            aria-label={`Switch to ${next} theme`}
            title={`Switch to ${next} theme`}
            style={{ marginLeft: 6 }}
          >
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
          </button>
        </nav>
      </div>
    </header>
  );
}

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    </svg>
  );
}
