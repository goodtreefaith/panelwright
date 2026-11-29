import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Serves the raw .tsx for a component, straight from disk.
 *
 * Keeps component source out of the client bundle — the gallery fetches this
 * only when someone actually copies or downloads a file.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return new Response("Bad slug", { status: 400 });
  }

  try {
    const file = join(process.cwd(), "components", "library", `${slug}.tsx`);
    const text = await readFile(file, "utf8");
    return new Response(text, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "public, max-age=300",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
