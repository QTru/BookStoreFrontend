import Checkbox from '@/components/common/Checkbox/Checkbox';
import type { FormatType } from '@/types/catalogue.types';
import { FORMAT_LABELS } from '../../catalogueLabels';

interface FormatFilterProps {
  selected: FormatType[];
  onChange: (formats: FormatType[]) => void;
}

export default function FormatFilter({ selected, onChange }: FormatFilterProps) {
  return (
    <ul>
      {(Object.keys(FORMAT_LABELS) as FormatType[]).map((format) => (
        <li key={format}>
          <Checkbox
            checked={selected.includes(format)}
            onChange={(checked) =>
              onChange(checked ? [...selected, format] : selected.filter((f) => f !== format))
            }
          >
            {FORMAT_LABELS[format]}
          </Checkbox>
        </li>
      ))}
    </ul>
  );
}
