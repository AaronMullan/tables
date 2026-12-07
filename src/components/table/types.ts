/** Contentful rich text as the Gatsby GraphQL layer returns it. The query asks only for `raw`. */
export type RichTextField = { raw?: string | null } | null;

export type ProgressBarColor = 'Gray' | 'Teal';

export type ColumnHeader = {
  id: string;
  /** A string rather than the union: CMS editors can save values the code doesn't know. */
  cellValueType?: string | null;
  plainText?: string | null;
  richText?: RichTextField;
  /** Label used in the mobile "Compare" dropdown and as image alt text. */
  comparisonValueDropdownText?: string | null;
  asset?: { url?: string | null } | null;
};

export type TableCellData = {
  id: string;
  cellValueType?: string | null;
  plainText?: string | null;
  richText?: RichTextField;
  url?: string | null;
  progressBarNumerator?: number | null;
  progressBarDenominator?: number | null;
  progressBarColor?: string | null;
  progressBarAsStars?: boolean | null;
};

export type TableRowData = {
  id: string;
  tableCells: Array<TableCellData | null> | null;
};

export type TableData = {
  id: string;
  title: string;
  isComparison?: boolean | null;
  isFootnoteLeftAligned?: boolean | null;
  isAlternatingColumnsAreGray?: boolean | null;
  isRegularTableFirstColumnSticky?: boolean | null;
  footnote?: RichTextField;
  columnHeaders: Array<ColumnHeader | null> | null;
  rows: Array<TableRowData | null> | null;
};
