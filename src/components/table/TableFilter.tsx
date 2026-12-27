/** @jsxImportSource theme-ui */
import { useId } from 'react';
import { Flex, Select, Label } from 'theme-ui';
import type { ComparisonOption } from './comparison';

type TableFilterProps = {
  options: ComparisonOption[];
  value: number;
  onChange: (index: number) => void;
};

/** The mobile "Compare" dropdown: picks which column sits beside column 2. */
const TableFilter = ({ options, value, onChange }: TableFilterProps) => {
  const selectId = `compare-${useId().replace(/:/g, '')}`;
  if (options.length < 2) return null;

  return (
    <Flex
      sx={{
        // Table only renders this below the tablet breakpoint; the CSS also hides
        // it in the server-rendered HTML before the breakpoint is known.
        display: ['flex', null, 'none'],
        flexDirection: 'row',
        alignItems: 'center',
        textAlign: 'center',
      }}
    >
      <Label
        htmlFor={selectId}
        sx={{
          flexDirection: ['column', 'row'],
          textAlign: 'left',
          margin: '5px auto',
          width: ['100%', 'auto'],
          span: { padding: '12px 15px 12px 0px' },
        }}
      >
        <span sx={{ mb: 2 }}>Compare</span>
        <Select
          id={selectId}
          sx={{ minWidth: ['auto', '315px'] }}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        >
          {options.map((option) => (
            <option value={option.index} key={option.index}>
              {option.label}
            </option>
          ))}
        </Select>
      </Label>
    </Flex>
  );
};

export default TableFilter;
