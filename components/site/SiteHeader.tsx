"use client";

import Link from "next/link";
import { useTheme } from "./ThemeProvider";

export function SiteHeader() {
  const { theme, toggle } = useTheme();

  return (
    <header className="site-head">
      <div className="wrap site-head-inner">
        <Link href="/" className="brand">
          <span className="brand-mark" aria-hidden>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 7h16M4 12h16M4 17h10" />
            </svg>
          </span>
          Supply Open
        </Link>
        <span className="brand-sub">MIT / free forever</span>

        <nav className="nav-links">
          <Link href="/" className="nav-link">
            Components
          </Link>
          <Link href="/docs" className="nav-link">
            Docs
          </Link>
          <a
            href="https://github.com"
            className="nav-link"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
          <button
            className="icon-btn"
            onClick={toggle}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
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
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    </svg>
  );
}
