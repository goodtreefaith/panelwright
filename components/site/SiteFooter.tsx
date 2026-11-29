import Link from "next/link";
import { REPO_URL } from "./SiteHeader";

export function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="wrap foot-inner">
        <span>Supply Open is MIT licensed. Use it in anything you build, paid or free.</span>
        <div className="foot-links">
          <Link href="/docs">Docs</Link>
          <Link href="/docs#contributing">Contributing</Link>
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
