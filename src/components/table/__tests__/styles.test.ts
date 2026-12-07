import { describe, expect, it } from 'vitest';
import { getComparisonFirstColumnWidth, getTableStyles } from '../styles';

const base = {
  isAlternatingColumnsAreGray: false,
  shouldEnableFirstColumnSticky: false,
  isComparison: false,
  columnCount: 4,
};

describe('getComparisonFirstColumnWidth', () => {
  it.each([
    [3, '50%'],
    [4, '50%'],
    [5, '35%'],
    [6, '35%'],
    [7, '25%'],
  ])('%i columns -> %s', (count, width) => {
    expect(getComparisonFirstColumnWidth(count)).toBe(width);
  });
});

describe('getTableStyles', () => {
  it('stripes rows by default', () => {
    const sx = getTableStyles(base) as Record<string, unknown>;
    expect(sx['tbody tr:nth-of-type(even)']).toEqual({ backgroundColor: '#F8F8FA' });
    expect(sx['tbody th, tbody td:nth-of-type(even)']).toBeUndefined();
  });

  it('stripes columns 1, 3, 5…: the row-header <th> plus every second <td>', () => {
    const sx = getTableStyles({ ...base, isAlternatingColumnsAreGray: true }) as Record<string, unknown>;
    expect(sx['tbody th, tbody td:nth-of-type(even)']).toEqual({ backgroundColor: '#F8F8FA' });
    expect(sx['tbody tr:nth-of-type(even)']).toBeUndefined();
  });

  it('makes the first column sticky only when asked', () => {
    const sticky = getTableStyles({ ...base, shouldEnableFirstColumnSticky: true }) as Record<string, Record<string, unknown>>;
    expect(sticky['tbody th']).toMatchObject({ position: 'sticky', left: '0px' });
    expect(sticky['thead [data-column="0"]']).toMatchObject({ position: 'sticky' });

    const plain = getTableStyles(base) as Record<string, Record<string, unknown>>;
    expect(plain['tbody th'].position).toBeUndefined();
  });

  it('uses a fixed layout and a column-count-based first column for comparison tables', () => {
    const sx = getTableStyles({ ...base, isComparison: true, columnCount: 7 }) as Record<string, Record<string, unknown>>;
    expect(sx.table.tableLayout).toBe('fixed');
    expect(sx['thead [data-column="0"]'].width).toEqual(['50%', '25%']);
  });

  it('avoids :nth-child/:first-child, which break in server-rendered Emotion output', () => {
    const keys = Object.keys(getTableStyles({ ...base, isAlternatingColumnsAreGray: true, isComparison: true }));
    keys.forEach((key) => expect(key).not.toMatch(/:(nth|first|last)-child/));
  });

  it('never references an undefined theme colour', () => {
    expect(JSON.stringify(getTableStyles(base))).not.toContain('spaceGrey');
  });
});
