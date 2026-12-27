import type { Document } from '@contentful/rich-text-types';
import type {
  ColumnHeader,
  TableCellData,
  TableData,
  TableRowData,
} from '../components/table/types';

type Link = { sys: { type: 'Link'; linkType: string; id: string } };

export type Resource = {
  sys: { id: string };
  fields: Record<string, unknown>;
};

/** The parts of a Content Delivery API `entries` response that the tables need. */
export type EntriesResponse = {
  items: Resource[];
  includes?: { Entry?: Resource[]; Asset?: Resource[] };
};

const isLink = (value: unknown): value is Link =>
  typeof value === 'object' &&
  value !== null &&
  (value as Link).sys?.type === 'Link';

const string = (value: unknown) => (typeof value === 'string' ? value : null);
const number = (value: unknown) => (typeof value === 'number' ? value : null);
const boolean = (value: unknown) => (typeof value === 'boolean' ? value : null);
const richText = (value: unknown) =>
  (value as Document | undefined)?.nodeType === 'document'
    ? (value as Document)
    : null;

/** Contentful returns asset URLs without a protocol (`//images.ctfassets.net/...`). */
const assetUrl = (asset: Resource | null) => {
  const url = string((asset?.fields.file as { url?: unknown } | undefined)?.url);
  return url?.startsWith('//') ? `https:${url}` : url;
};

/**
 * Turns a Content Delivery API response for `table` entries into the shape
 * `Table` renders. The API returns linked headers, rows, cells and assets as
 * links into `includes`; this follows them.
 *
 * A link that can't be followed (an unpublished or deleted entry) becomes
 * `null` and keeps its place, so the remaining cells stay in their columns.
 */
export function toTables({ items, includes }: EntriesResponse): TableData[] {
  const entries = new Map(
    [...items, ...(includes?.Entry ?? [])].map((entry) => [entry.sys.id, entry]),
  );
  const assets = new Map(
    (includes?.Asset ?? []).map((asset) => [asset.sys.id, asset]),
  );

  const follow = (value: unknown, from: Map<string, Resource>) =>
    isLink(value) ? from.get(value.sys.id) ?? null : null;

  const followAll = <T>(value: unknown, map: (entry: Resource) => T) =>
    Array.isArray(value)
      ? value.map((link) => {
          const entry = follow(link, entries);
          return entry ? map(entry) : null;
        })
      : null;

  const toHeader = ({ sys, fields }: Resource): ColumnHeader => ({
    id: sys.id,
    cellValueType: string(fields.cellValueType),
    plainText: string(fields.plainText),
    richText: richText(fields.richText),
    comparisonValueDropdownText: string(fields.comparisonValueDropdownText),
    asset: isLink(fields.asset)
      ? { url: assetUrl(follow(fields.asset, assets)) }
      : null,
  });

  const toCell = ({ sys, fields }: Resource): TableCellData => ({
    id: sys.id,
    cellValueType: string(fields.cellValueType),
    plainText: string(fields.plainText),
    richText: richText(fields.richText),
    url: string(fields.url),
    progressBarNumerator: number(fields.progressBarNumerator),
    progressBarDenominator: number(fields.progressBarDenominator),
    progressBarColor: string(fields.progressBarColor),
    progressBarAsStars: boolean(fields.progressBarAsStars),
  });

  const toRow = ({ sys, fields }: Resource): TableRowData => ({
    id: sys.id,
    tableCells: followAll(fields.tableCells, toCell),
  });

  return items.map(({ sys, fields }) => ({
    id: sys.id,
    title: string(fields.title) ?? '',
    isComparison: boolean(fields.isComparison),
    isFootnoteLeftAligned: boolean(fields.isFootnoteLeftAligned),
    isAlternatingColumnsAreGray: boolean(fields.isAlternatingColumnsAreGray),
    isRegularTableFirstColumnSticky: boolean(
      fields.isRegularTableFirstColumnSticky,
    ),
    footnote: richText(fields.footnote),
    columnHeaders: followAll(fields.columnHeaders, toHeader),
    rows: followAll(fields.rows, toRow),
  }));
}
