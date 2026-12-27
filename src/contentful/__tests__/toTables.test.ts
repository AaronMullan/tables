import { describe, expect, it } from 'vitest';
import { toTables, type EntriesResponse } from '../toTables';

const link = (linkType: 'Entry' | 'Asset', id: string) => ({
  sys: { type: 'Link', linkType, id },
});

const footnote = {
  nodeType: 'document',
  data: {},
  content: [],
};

const response: EntriesResponse = {
  items: [
    {
      sys: { id: 'table1' },
      fields: {
        title: 'Band comparison',
        isComparison: true,
        footnote,
        columnHeaders: [link('Entry', 'h0'), link('Entry', 'h1')],
        rows: [link('Entry', 'r0')],
      },
    },
  ],
  includes: {
    Entry: [
      { sys: { id: 'h0' }, fields: { cellValueType: 'Blank' } },
      {
        sys: { id: 'h1' },
        fields: {
          cellValueType: 'Asset',
          comparisonValueDropdownText: 'Neu!',
          asset: link('Asset', 'a1'),
        },
      },
      {
        sys: { id: 'r0' },
        fields: { tableCells: [link('Entry', 'c0'), link('Entry', 'c1')] },
      },
      {
        sys: { id: 'c0' },
        fields: { cellValueType: 'Plain Text', plainText: 'Motorik beat' },
      },
      {
        sys: { id: 'c1' },
        fields: {
          cellValueType: 'Progress Bar',
          progressBarNumerator: 4,
          progressBarDenominator: 5,
          progressBarAsStars: true,
        },
      },
    ],
    Asset: [
      {
        sys: { id: 'a1' },
        fields: { file: { url: '//images.ctfassets.net/space/neu.jpg' } },
      },
    ],
  },
};

describe('toTables', () => {
  it('follows links to headers, rows and cells', () => {
    const [table] = toTables(response);

    expect(table).toMatchObject({
      id: 'table1',
      title: 'Band comparison',
      isComparison: true,
      footnote,
    });
    expect(table.columnHeaders?.map((header) => header?.id)).toEqual(['h0', 'h1']);
    expect(table.rows?.[0]?.tableCells).toMatchObject([
      { id: 'c0', cellValueType: 'Plain Text', plainText: 'Motorik beat' },
      {
        id: 'c1',
        cellValueType: 'Progress Bar',
        progressBarNumerator: 4,
        progressBarDenominator: 5,
        progressBarAsStars: true,
      },
    ]);
  });

  it('gives header assets an https URL', () => {
    const [table] = toTables(response);
    expect(table.columnHeaders?.[1]?.asset).toEqual({
      url: 'https://images.ctfassets.net/space/neu.jpg',
    });
  });

  it('sets fields the editor left empty to null', () => {
    const [table] = toTables(response);
    expect(table.isAlternatingColumnsAreGray).toBeNull();
    expect(table.columnHeaders?.[0]).toMatchObject({
      plainText: null,
      richText: null,
      asset: null,
    });
  });

  it('keeps a null placeholder for a link it cannot follow', () => {
    const [table] = toTables({
      ...response,
      includes: {
        ...response.includes,
        Entry: response.includes!.Entry!.filter(({ sys }) => sys.id !== 'c0'),
      },
    });
    expect(table.rows?.[0]?.tableCells).toEqual([
      null,
      expect.objectContaining({ id: 'c1' }),
    ]);
  });

  it('handles a table with no headers or rows', () => {
    expect(toTables({ items: [{ sys: { id: 't' }, fields: {} }] })).toEqual([
      expect.objectContaining({ id: 't', title: '', columnHeaders: null, rows: null }),
    ]);
  });
});
