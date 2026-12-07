import { describe, expect, it } from 'vitest';
import {
  filterToComparison,
  getColumnLabel,
  getComparisonOptions,
  resolveComparisonIndex,
} from '../comparison';
import type { ColumnHeader, TableRowData } from '../types';

const headers: ColumnHeader[] = [
  { id: 'h0', cellValueType: 'Blank' },
  { id: 'h1', cellValueType: 'Asset', comparisonValueDropdownText: 'Velvet Underground' },
  { id: 'h2', cellValueType: 'Asset', comparisonValueDropdownText: 'Neu!' },
  { id: 'h3', cellValueType: 'Plain Text', plainText: 'Grateful Dead' },
  { id: 'h4', cellValueType: 'Asset' },
];

const rows: TableRowData[] = [
  {
    id: 'r0',
    tableCells: ['label', 'a', 'b', 'c', 'd'].map((id) => ({ id: `r0-${id}` })),
  },
  { id: 'r1', tableCells: [{ id: 'r1-label' }, { id: 'r1-a' }] },
];

describe('getColumnLabel', () => {
  it('prefers dropdown text, then plain text, then the column number', () => {
    expect(getColumnLabel(headers[2], 2)).toBe('Neu!');
    expect(getColumnLabel(headers[3], 3)).toBe('Grateful Dead');
    expect(getColumnLabel(headers[4], 4)).toBe('Column 5');
    expect(getColumnLabel(null, 0)).toBe('Column 1');
  });
});

describe('getComparisonOptions', () => {
  it('offers only the columns after the first two, keyed by column index', () => {
    expect(getComparisonOptions(headers)).toEqual([
      { index: 2, label: 'Neu!' },
      { index: 3, label: 'Grateful Dead' },
      { index: 4, label: 'Column 5' },
    ]);
  });
});

describe('resolveComparisonIndex', () => {
  it('keeps a valid comparable column', () => {
    expect(resolveComparisonIndex(3, 5)).toBe(3);
  });

  it.each([-1, 0, 1, 5, 99, Number.NaN, 2.5])(
    'falls back to the first comparable column for %s',
    (requested) => {
      expect(resolveComparisonIndex(requested, 5)).toBe(2);
    }
  );
});

describe('filterToComparison', () => {
  it('keeps columns 0, 1 and the compared one in headers and rows', () => {
    const result = filterToComparison(headers, rows, 3);
    expect(result.headers.map((h) => h?.id)).toEqual(['h0', 'h1', 'h3']);
    expect(result.rows[0].tableCells?.map((c) => c?.id)).toEqual([
      'r0-label',
      'r0-a',
      'r0-c',
    ]);
  });

  it('keeps row ids and fills missing cells with null instead of crashing', () => {
    const result = filterToComparison(headers, [...rows, null], 4);
    expect(result.rows).toHaveLength(2);
    expect(result.rows[1].id).toBe('r1');
    expect(result.rows[1].tableCells).toEqual([
      { id: 'r1-label' },
      { id: 'r1-a' },
      null,
    ]);
  });
});
