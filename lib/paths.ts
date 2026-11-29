/**
 * Base path for asset URLs used in the browser.
 *
 * Has to be a NEXT_PUBLIC_ var: client bundles only see inlined public env vars,
 * so a plain STATIC_EXPORT check would come back undefined and drop the prefix.
 * next.config.ts sets the matching basePath for the static build.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** URL for a component's raw .tsx, used by copy and download. */
export const sourceUrl = (slug: string) => `${BASE_PATH}/sources/${slug}.tsx`;
