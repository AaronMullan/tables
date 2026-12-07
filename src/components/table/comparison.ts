import type { ColumnHeader, TableRowData } from './types';

/** Columns 0 (row labels) and 1 always stay visible; the third is user-chosen. */
export const FIRST_COMPARABLE_COLUMN = 2;

export type ComparisonOption = { index: number; label: string };

/** The columns a reader can pick in the "Compare" dropdown. */
export function getComparisonOptions(
  columnHeaders: Array<ColumnHeader | null>
): ComparisonOption[] {
  return columnHeaders
    .map((header, index) => ({ index, label: getColumnLabel(header, index) }))
    .slice(FIRST_COMPARABLE_COLUMN);
}

/** A human label for a column: dropdown text, then plain text, then its number. */
export function getColumnLabel(
  header: ColumnHeader | null | undefined,
  index: number
): string {
  return (
    header?.comparisonValueDropdownText?.trim() ||
    header?.plainText?.trim() ||
    `Column ${index + 1}`
  );
}

/** Clamps a requested column to one that exists and may be compared. */
export function resolveComparisonIndex(
  requested: number,
  columnCount: number
): number {
  if (
    Number.isInteger(requested) &&
    requested >= FIRST_COMPARABLE_COLUMN &&
    requested < columnCount
  ) {
    return requested;
  }
  return FIRST_COMPARABLE_COLUMN;
}

/** Keeps the first two columns plus the compared one, in headers and every row. */
export function filterToComparison(
  columnHeaders: Array<ColumnHeader | null>,
  rows: Array<TableRowData | null>,
  comparisonIndex: number
): { headers: Array<ColumnHeader | null>; rows: TableRowData[] } {
  const keep = [0, 1, comparisonIndex];
  return {
    headers: keep.map((i) => columnHeaders[i] ?? null),
    rows: rows
      .filter((row): row is TableRowData => row != null)
      .map((row) => ({
        ...row,
        tableCells: keep.map((i) => row.tableCells?.[i] ?? null),
      })),
  };
}
