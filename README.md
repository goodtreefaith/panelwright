# Supply Open

An open-source component gallery for dashboards and AI products. Every component
is a single `.tsx` file with no dependencies besides React — live-preview it,
copy the file, paste it into your app.

Free forever, MIT licensed.

## What's here

- **300 components** across six categories: AI & Developer, Analytics, Charts &
  Progress, Interactive Controls, Notifications & States, Social & Activity.
- **Live previews.** Each card renders the real component, and you can flip it
  between light and dark without leaving the gallery.
- **Copy or download the source.** Detail pages show the actual file with line
  numbers, a one-click copy, and a download — what you paste is exactly what you
  saw render.
- **Theming built in.** Every component takes `theme="light" | "dark"`. Colors are
  inline, so nothing collides with your global styles.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
```

Build for production:

```bash
npm run build
npm start
```

## Use a component

1. Open a component in the gallery.
2. Click **Copy .tsx** (or **Download**).
3. Save it as `components/token-usage.tsx` (or whatever name you like).
4. Import and render it:

```tsx
import TokenUsage from "@/components/token-usage";

export default function Page() {
  return <TokenUsage theme="dark" />;
}
```

React 18 or newer. The interactive components carry `"use client"` so they work in
the Next.js App Router without changes.

## Add a component

```bash
npm run new "Churn Risk" -- --category analytics --tags churn,risk
```

That scaffolds `components/library/churn-risk.tsx` and prints the `lib/registry.ts`
entry to paste. Then run `npm run sources` (it also runs automatically before
`dev` and `build`) to re-index.

## How the codegen works

`scripts/build-sources.mjs` reads every file in `components/library/` and emits
`lib/generated/previews.tsx` — a slug → component map used by the live previews.
It also reports any registry entry missing a file, and any file missing a registry
entry.

Source text is **not** bundled. `app/api/source/[slug]/route.ts` serves the raw
`.tsx` from disk, so the copy button and code panel fetch it on demand. That keeps
the gallery small no matter how many components it holds.

The gallery also renders 36 cards at a time. Since every preview is server-rendered
into the HTML, showing all 300 at once would balloon the first paint.

## Conventions

- One file per component, no external packages.
- Width 300–380px so it sits cleanly on a gallery card.
- Inline, realistic data. Demos should look like a running product.
- Real buttons, `aria-label`s, keyboard-reachable controls.
- Both palettes defined at the top of the file in a `THEME` object.

## Layout

```
app/
  page.tsx                 gallery (search, category + tier filters, live cards)
  components/[slug]/       detail page (live view, code, details, related)
  docs/                    usage + contributing docs
  api/source/[slug]/       serves raw .tsx for copy/download
components/
  library/                 the 300 components — one .tsx each
  site/                    gallery shell, previews, copy button
lib/
  registry.ts              metadata for every component
  generated/previews.tsx   codegen output (do not edit)
scripts/
  build-sources.mjs        indexer
  new-component.mjs        scaffolder
SPEC.md                    the component contract
```

## License

MIT. Ship it, sell what you build, no attribution required.
