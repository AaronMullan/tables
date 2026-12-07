import type { ThemeUIStyleObject } from 'theme-ui';

export const colors = {
  headerBackground: '#000',
  headerBorder: '#4C565F',
  stripe: '#F8F8FA',
  cellBorder: '#E7E7ED',
  mutedText: 'hsla(240, 6%, 42%, 1)',
  focus: '#00BAE9',
};

/** First-column width for comparison tables: narrower as columns are added. */
export function getComparisonFirstColumnWidth(columnCount: number): string {
  if (columnCount > 6) return '25%';
  if (columnCount > 4) return '35%';
  return '50%';
}

type TableStyleOptions = {
  isAlternatingColumnsAreGray: boolean;
  shouldEnableFirstColumnSticky: boolean;
  isComparison: boolean;
  columnCount: number;
};

/**
 * `sx` for the scroll container that wraps the <table>.
 * Selectors avoid :nth-child/:first-child: in server-rendered HTML Emotion puts
 * <style> tags between cells, which shifts child counts. Body rows are always
 * one <th scope="row"> then <td>s, so :nth-of-type works there. A header row's
 * corner may be a <td> or a <th>, so header cells carry data-column instead.
 */
export function getTableStyles({
  isAlternatingColumnsAreGray,
  shouldEnableFirstColumnSticky,
  isComparison,
  columnCount,
}: TableStyleOptions): ThemeUIStyleObject {
  const stripes: ThemeUIStyleObject = isAlternatingColumnsAreGray
    ? {
        // Columns 1, 3, 5…: the row-header <th>, then every second <td>.
        'tbody th, tbody td:nth-of-type(even)': { backgroundColor: colors.stripe },
        'tbody td:nth-of-type(odd)': { backgroundColor: 'inherit' },
      }
    : {
        'tbody tr:nth-of-type(even)': { backgroundColor: colors.stripe },
        'tbody tr:nth-of-type(odd)': { backgroundColor: 'inherit' },
      };

  const sticky: ThemeUIStyleObject = shouldEnableFirstColumnSticky
    ? { position: 'sticky', left: '0px', top: '0', zIndex: 1 }
    : {};
  const firstColumnBorder = shouldEnableFirstColumnSticky
    ? `1px solid ${colors.cellBorder}`
    : 'none';

  return {
    mt: 0,
    p: { fontSize: [0, 2] },
    width: isComparison ? ['100%', 'fit-content'] : 'auto',
    display: 'flex',
    flexDirection: 'column',
    overflowX: 'auto',
    background: 'white',
    borderRadius: '10px',
    scrollbarWidth: 'thin',
    '&:focus-visible': {
      outline: `3px solid ${colors.focus}`,
      outlineOffset: '2px',
    },
    table: {
      borderSpacing: 0,
      tableLayout: isComparison ? 'fixed' : 'auto',
      lineHeight: 1.3,
      borderRadius: '10px',
      width: isComparison ? ['100%', '100%', 'revert-layer'] : undefined,
    },
    'thead tr > *': {
      background: colors.headerBackground,
      color: 'white',
      textAlign: 'center',
      verticalAlign: 'middle',
      px: ['5px', '20px'],
      py: '12px',
      borderLeft: `1px solid ${colors.headerBorder}`,
      minWidth: '75px',
      img: {
        verticalAlign: 'middle',
        width: ['33px', '75px', '100px'],
        minWidth: ['33px', '75px', '100px'],
        height: 'auto',
      },
    },
    'tbody th, tbody td': {
      background: 'inherit',
      borderLeft: `1px solid ${colors.cellBorder}`,
      px: ['5px', '20px'],
      py: '20px',
      maxWidth: '50%',
      minWidth: '75px',
      textAlign: isComparison ? 'center' : 'left',
      verticalAlign: 'middle',
      p: { margin: 0 },
    },
    ...stripes,
    'thead [data-column="0"]': {
      textAlign: 'left',
      borderLeft: 'none',
      borderRight: firstColumnBorder,
      ...sticky,
      width: isComparison
        ? ['50%', getComparisonFirstColumnWidth(columnCount)]
        : 'auto',
    },
    'tbody th': {
      fontWeight: 'bold',
      textAlign: 'left',
      borderLeft: 'none',
      borderRight: firstColumnBorder,
      ...sticky,
    },
    'thead [data-column="2"]': {
      borderRadius: isComparison ? ['0 10px 0 0', 'revert-layer'] : undefined,
    },
    'tbody td:nth-of-type(2)': {
      borderRadius: isComparison ? ['0 0 10px 0', 'revert-layer'] : undefined,
    },
    tbody: { backgroundColor: 'white' },
  };
}

export function getFootnoteStyles(
  isFootnoteLeftAligned: boolean
): ThemeUIStyleObject {
  return {
    width: '100%',
    textAlign: isFootnoteLeftAligned ? 'left' : 'center',
    mt: '50px',
    p: {
      fontSize: ['14px', '16px'],
      color: colors.mutedText,
      a: { color: colors.mutedText },
    },
    maxWidth: '800px',
  };
}
