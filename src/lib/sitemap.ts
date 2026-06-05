/**
 * Static routes to include in `sitemap.xml`.
 *
 * Keep this in sync with your public, indexable pages. For dynamic routes
 * (e.g. blog posts), extend `getSitemapEntries()` to fetch and append them.
 */
import type { SitemapEntry } from "#/sitemap";

export type { SitemapEntry };

const staticEntries: SitemapEntry[] = [
  { path: "/", changeFrequency: "weekly", priority: 1.0 },
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
];

/**
 * Return all sitemap entries. Async so you can fetch dynamic routes (CMS,
 * database, etc.) and concatenate them with the static list.
 */
export async function getSitemapEntries(): Promise<SitemapEntry[]> {
  return staticEntries;
}
