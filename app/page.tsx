import { Suspense } from "react";
import Link from "next/link";
import { REGISTRY } from "@/lib/registry";
import { CATEGORIES } from "@/lib/types";
import { Gallery } from "@/components/site/Gallery";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <h1>Copy-paste React components for dashboards and AI tools</h1>
          <div>
            <p>
              {REGISTRY.length} components across {CATEGORIES.length} categories, each a
              single <code>.tsx</code> file with light and dark themes built in and
              nothing to install beyond React. Try one live below, then copy the file
              into your project. MIT licensed.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#components">
                Browse components
              </a>
              <Link className="btn" href="/docs">
                How to use them
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Suspense>
        <Gallery registry={REGISTRY} />
      </Suspense>
    </>
  );
}
