import type { TableData } from '../components/table/types';
import { toTables, type EntriesResponse, type Resource } from './toTables.ts';

type FetchTablesOptions = {
  spaceId: string;
  /** A Content Delivery API token. */
  accessToken: string;
  environment?: string;
};

const PAGE_SIZE = 100;

/**
 * Fetches every `table` entry with its headers, rows, cells and assets.
 * Runs in Node at build time (see vite.config.ts), not in the browser.
 */
export async function fetchTables({
  spaceId,
  accessToken,
  environment = 'master',
}: FetchTablesOptions): Promise<TableData[]> {
  const items: Resource[] = [];
  const entries: Resource[] = [];
  const assets: Resource[] = [];

  for (let skip = 0, total = Infinity; skip < total; skip += PAGE_SIZE) {
    const url = new URL(
      `https://cdn.contentful.com/spaces/${spaceId}/environments/${environment}/entries`,
    );
    url.search = new URLSearchParams({
      content_type: 'table',
      // table → row → cell, and table → header → asset
      include: '3',
      // Newest edits first: the order the tables appear on the page.
      order: '-sys.updatedAt',
      limit: String(PAGE_SIZE),
      skip: String(skip),
    }).toString();

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!response.ok) {
      throw new Error(
        `Contentful request failed: ${response.status} ${response.statusText}`,
      );
    }
    const page = (await response.json()) as EntriesResponse & { total: number };
    total = page.total;
    items.push(...page.items);
    entries.push(...(page.includes?.Entry ?? []));
    assets.push(...(page.includes?.Asset ?? []));
  }

  return toTables({ items, includes: { Entry: entries, Asset: assets } });
}
