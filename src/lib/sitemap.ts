/**
 * Static routes to include in `sitemap.xml`.
 *
 * Keep this in sync with your public, indexable pages. For dynamic routes
 * (e.g. blog posts), extend `getSitemapEntries()` to fetch and append them.
 */

export interface SitemapEntry {
  /** Path relative to the site root, starting with "/". */
  path: string;
  /** ISO date string for <lastmod>. Optional. */
  lastModified?: string;
  changeFrequency?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  /** 0.0 - 1.0 */
  priority?: number;
}

const staticEntries: SitemapEntry[] = [{ path: "/", changeFrequency: "weekly", priority: 1.0 }];

/**
 * Return all sitemap entries. Async so you can fetch dynamic routes (CMS,
 * database, etc.) and concatenate them with the static list.
 */
export async function getSitemapEntries(): Promise<SitemapEntry[]> {
  return staticEntries;
}
