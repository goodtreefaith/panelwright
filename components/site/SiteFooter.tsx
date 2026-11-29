import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="wrap foot-inner">
        <span>Panelwright — MIT licensed. Fork it, ship it, sell what you build.</span>
        <div className="foot-links">
          <Link href="/docs">Docs</Link>
          <Link href="/docs#contributing">Contributing</Link>
          <Link href="/docs#license">License</Link>
        </div>
      </div>
    </footer>
  );
}
