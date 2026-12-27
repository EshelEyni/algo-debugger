import type { Value } from '../types/trace';
import { useLanguage } from '../shared/LanguageContext';

interface Props {
  /** Shown at the left of the row, e.g. "in nums". */
  label: string;
  values: Value[];
  /** The key, width and color state of each cell above, so the boxes line up with the cells. */
  cells: { id: string; width: number; state: string }[];
}

/**
 * For an array that holds indexes of another array: the value each index points to, in a small box under its cell.
 * The label and the row are two items in the grid of `.arr.with-values`. The row keeps its height when it is empty,
 * so the arrays below do not move.
 */
export function ValuesRow({ label, values, cells }: Props) {
  const { formatValue } = useLanguage();
  return (
    <>
      {values.length > 0 && <span className="values-label">{label}</span>}
      <div className="values-row">
        {cells.map((c, i) => (
          <div key={c.id} className="values-slot" style={{ width: c.width }}>
            <span className="values-arrow">↓</span>
            <span className={`values-box cell-${c.state}`}>{formatValue(values[i])}</span>
          </div>
        ))}
      </div>
    </>
  );
}
