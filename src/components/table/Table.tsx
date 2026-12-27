/** @jsxImportSource theme-ui */
import { useId, useRef, useState } from 'react';
import { Box } from 'theme-ui';
import { useBreakpointIndex } from '@theme-ui/match-media';
import TableHeader from './TableHeader';
import TableRow from './TableRow';
import TableFilter from './TableFilter';
import RichText from '../RichText/RichText';
import { getTableStyles, getFootnoteStyles, colors } from './styles';
import {
  FIRST_COMPARABLE_COLUMN,
  filterToComparison,
  getColumnLabel,
  getComparisonOptions,
  resolveComparisonIndex,
} from './comparison';
import { useHorizontalOverflow } from './useHorizontalOverflow';
import type { TableData } from './types';

export type TableProps = Omit<TableData, 'id'>;

/** Breakpoint index below which comparison tables collapse to three columns. */
const TABLET_BREAKPOINT_INDEX = 2;

const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
} as const;

const Table = ({
  title,
  isAlternatingColumnsAreGray,
  isComparison,
  isFootnoteLeftAligned,
  isRegularTableFirstColumnSticky,
  footnote,
  columnHeaders,
  rows,
}: TableProps) => {
  const titleId = `table-title-${useId().replace(/:/g, '')}`;
  const scrollRef = useRef<HTMLDivElement>(null);
  const { overflows, moreToRight } = useHorizontalOverflow(scrollRef);

  const headers = columnHeaders ?? [];
  const allRows = rows ?? [];
  const columnCount = headers.length;

  const [requestedIndex, setRequestedIndex] = useState(FIRST_COMPARABLE_COLUMN);
  const [announcement, setAnnouncement] = useState('');
  const bpIndex = useBreakpointIndex();
  const enableFilter =
    !!isComparison && bpIndex < TABLET_BREAKPOINT_INDEX && columnCount > 3;

  // Derived, not stored: always a valid column even if the data changes.
  const comparisonIndex = resolveComparisonIndex(requestedIndex, columnCount);
  const display = enableFilter
    ? filterToComparison(headers, allRows, comparisonIndex)
    : { headers, rows: allRows.filter((row) => row != null) };

  const handleCompareChange = (index: number) => {
    setRequestedIndex(index);
    setAnnouncement(
      `Now comparing ${getColumnLabel(headers[1], 1)} with ${getColumnLabel(
        headers[index],
        index
      )}`
    );
  };

  const shouldEnableFirstColumnSticky =
    !isComparison && !!isRegularTableFirstColumnSticky;

  const tableStyles = getTableStyles({
    isAlternatingColumnsAreGray: !!isAlternatingColumnsAreGray,
    shouldEnableFirstColumnSticky,
    isComparison: !!isComparison,
    columnCount,
  });

  return (
    <Box
      sx={{
        mt: 5,
        width: !isComparison ? ['auto', null, 'fit-content'] : 'auto',
      }}
    >
      {/* A heading rather than <caption>: the title sits above the Compare
          dropdown, outside the scrolling table. aria-labelledby names the
          table and its scroll region from it instead. */}
      <h3 id={titleId}>{title}</h3>
      {enableFilter && (
        <TableFilter
          options={getComparisonOptions(headers)}
          value={comparisonIndex}
          onChange={handleCompareChange}
        />
      )}
      <p role="status" sx={visuallyHidden}>
        {announcement}
      </p>
      <Box
        sx={{
          position: 'relative',
          borderRadius: '10px',
          boxShadow: '0px 2px 10px rgba(0, 0, 0, 0.1)',
          width: isComparison ? ['auto', 'auto', 'fit-content'] : 'auto',
        }}
      >
        <Box
          ref={scrollRef}
          role="region"
          aria-labelledby={titleId}
          // Keyboard users can only scroll a region they can focus.
          tabIndex={overflows ? 0 : undefined}
          sx={tableStyles}
        >
          <table aria-labelledby={titleId}>
            <thead>
              <tr>
                {display.headers.map((header, i) => (
                  <TableHeader header={header} column={i} key={`${header?.id ?? 'empty'}-${i}`} />
                ))}
              </tr>
            </thead>
            <tbody>
              {display.rows.map((row, i) => (
                <TableRow row={row} key={`${row.id}-${i}`} />
              ))}
            </tbody>
          </table>
        </Box>
        {moreToRight && (
          <Box
            aria-hidden="true"
            data-testid="scroll-shadow"
            sx={{
              position: 'absolute',
              top: 0,
              right: 0,
              bottom: 0,
              width: '32px',
              pointerEvents: 'none',
              borderRadius: '0 10px 10px 0',
              background:
                'linear-gradient(to right, rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.12))',
            }}
          />
        )}
      </Box>
      {overflows && (
        <p
          aria-hidden="true"
          sx={{ fontSize: '14px', color: colors.mutedText, mt: 2, mb: 0 }}
        >
          Scroll sideways to see more columns →
        </p>
      )}
      {footnote && (
        <Box sx={getFootnoteStyles(!!isFootnoteLeftAligned)}>
          <RichText richTextObject={footnote} />
        </Box>
      )}
    </Box>
  );
};

export default Table;
