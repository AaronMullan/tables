/** @jsx jsx */
import { jsx } from 'theme-ui';
import RichText from '../RichText/RichText';
import type { ColumnHeader } from './types';

type TableHeaderProps = {
  header: ColumnHeader | null;
  /** Position in the rendered row, for styles (see getTableStyles). */
  column: number;
};

const TableHeader = ({ header, column }: TableHeaderProps) => {
  switch (header?.cellValueType) {
    case 'Rich Text':
      return (
        <th
          scope="col"
          data-column={column}
          sx={{
            textAlign: 'left',
            p: {
              marginBottom: 0,
              fontSize: ['14px', '16px'],
              lineHeight: ['1.4', '1.6'],
              fontWeight: 'inherit',
              color: 'white',
            },
          }}
        >
          <RichText richTextObject={header.richText} />
        </th>
      );
    case 'Plain Text':
      return (
        <th scope="col" data-column={column}>
          <p>{header.plainText}</p>
        </th>
      );
    case 'Asset':
      return (
        <th scope="col" data-column={column}>
          {header.asset?.url && (
            <img
              src={header.asset.url}
              alt={header.comparisonValueDropdownText ?? header.plainText ?? ''}
            />
          )}
        </th>
      );
    default:
      // "Blank" (usually the corner above the row labels) and unknown types.
      return <td data-column={column} />;
  }
};

export default TableHeader;
