import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Table, { type TableProps } from '../Table';

const breakpoint = vi.hoisted(() => ({ index: 3 }));
vi.mock('@theme-ui/match-media', () => ({
  useBreakpointIndex: () => breakpoint.index,
}));

const bands = ['Velvet Underground', 'Neu!', 'Grateful Dead', '13 Floor Elevators'];

const comparisonTable: TableProps = {
  title: 'Band comparison',
  isComparison: true,
  isAlternatingColumnsAreGray: true,
  isFootnoteLeftAligned: true,
  columnHeaders: [
    { id: 'h0', cellValueType: 'Blank' },
    ...bands.map((band, i) => ({
      id: `h${i + 1}`,
      cellValueType: 'Asset',
      asset: { url: `/${i}.png` },
      comparisonValueDropdownText: band,
    })),
  ],
  rows: [
    {
      id: 'r0',
      tableCells: [
        { id: 'c0', cellValueType: 'Plain Text', plainText: 'Motorik Beat' },
        { id: 'c1', cellValueType: 'Gray X' },
        { id: 'c2', cellValueType: 'Blue Check' },
        { id: 'c3', cellValueType: 'Gray X' },
        { id: 'c4', cellValueType: 'Gray X' },
      ],
    },
  ],
};

const columnHeaderNames = () =>
  screen.getAllByRole('columnheader').map((th) => within(th).getByRole('img').getAttribute('alt'));

describe('Table', () => {
  beforeEach(() => {
    breakpoint.index = 3;
  });

  it('names the table and its scroll region from the title', () => {
    render(<Table {...comparisonTable} />);
    expect(screen.getByRole('table', { name: 'Band comparison' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Band comparison' })).toBeInTheDocument();
  });

  it('marks up column headers and row headers with scope', () => {
    render(<Table {...comparisonTable} />);
    const columnHeaders = screen.getAllByRole('columnheader');
    expect(columnHeaders).toHaveLength(4);
    columnHeaders.forEach((th) => expect(th).toHaveAttribute('scope', 'col'));

    const rowHeader = screen.getByRole('rowheader', { name: 'Motorik Beat' });
    expect(rowHeader.tagName).toBe('TH');
    expect(rowHeader).toHaveAttribute('scope', 'row');
  });

  it('gives check and cross icons text alternatives', () => {
    render(<Table {...comparisonTable} />);
    expect(screen.getAllByRole('img', { name: 'No' })).toHaveLength(3);
    expect(screen.getByRole('img', { name: 'Yes' })).toBeInTheDocument();
  });

  it('shows every column and no Compare dropdown on desktop', () => {
    render(<Table {...comparisonTable} />);
    expect(columnHeaderNames()).toEqual(bands);
    expect(screen.queryByLabelText('Compare')).not.toBeInTheDocument();
  });

  it('collapses to three columns on mobile and swaps the third from the dropdown', async () => {
    breakpoint.index = 0;
    const user = userEvent.setup();
    render(<Table {...comparisonTable} />);

    expect(columnHeaderNames()).toEqual(['Velvet Underground', 'Neu!']);
    const select = screen.getByLabelText('Compare');
    expect(within(select).getAllByRole('option').map((o) => o.textContent)).toEqual([
      'Neu!',
      'Grateful Dead',
      '13 Floor Elevators',
    ]);

    await user.selectOptions(select, 'Grateful Dead');

    expect(columnHeaderNames()).toEqual(['Velvet Underground', 'Grateful Dead']);
    expect(screen.getByRole('status')).toHaveTextContent(
      'Now comparing Velvet Underground with Grateful Dead'
    );
  });

  it('does not announce anything before the reader changes the comparison', () => {
    breakpoint.index = 0;
    render(<Table {...comparisonTable} />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('survives duplicate or missing dropdown labels', async () => {
    breakpoint.index = 0;
    const user = userEvent.setup();
    const headers = comparisonTable.columnHeaders!.map((h, i) =>
      i >= 2 ? { ...h!, comparisonValueDropdownText: null } : h
    );
    render(<Table {...comparisonTable} columnHeaders={headers} />);

    const select = screen.getByLabelText('Compare');
    await user.selectOptions(select, 'Column 4');
    expect(screen.getAllByRole('columnheader')).toHaveLength(2);
    expect(screen.getAllByRole('row')[1].children).toHaveLength(3);
  });

  it('renders a table with no rows or headers without crashing', () => {
    render(<Table title="Empty" columnHeaders={null} rows={null} />);
    expect(screen.getByRole('table', { name: 'Empty' })).toBeInTheDocument();
  });
});
