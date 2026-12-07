/** @jsx jsx */
import { jsx } from 'theme-ui';
import TableCell from './TableCell';
import type { TableRowData } from './types';

const TableRow = ({ row }: { row: TableRowData }) => (
  <tr>
    {(row.tableCells ?? []).map((cell, i) => (
      <TableCell data={cell} isRowHeader={i === 0} key={`${cell?.id ?? 'empty'}-${i}`} />
    ))}
  </tr>
);

export default TableRow;
