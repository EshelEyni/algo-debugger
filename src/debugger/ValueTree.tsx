import { useState, type ReactNode } from 'react';
import type { Value } from '../types/trace';
import { cls, EntriesList, sameValue } from '../engine/format';
import { useLanguage } from '../shared/LanguageContext';
import { Preview } from '../shared/ValueView';

/**
 * One row of a value, like a row in Chrome's Scope or Watch pane: "name: preview".
 * A row with children (an object, array, Set or Map) has a twisty. Click it to open the row.
 * Children are listed the way Chrome lists them (see childEntries), or as items and len() for Python.
 *
 * `prev` is the value at the previous step. A value that differs from it flashes.
 */
export function ValueRow({
  name,
  value,
  prev,
  depth = 0,
  flashKey = 0,
  nameClass = 'var-name',
  meta,
  title,
  onDoubleClick,
  extra,
}: {
  name: ReactNode;
  value: Value;
  prev?: Value;
  depth?: number;
  flashKey?: number | string;
  nameClass?: string;
  /** A dimmed row, like Chrome's "length" or "size". */
  meta?: boolean;
  title?: string;
  onDoubleClick?: () => void;
  /** Shown at the end of the row, e.g. a remove button. */
  extra?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const { children: childEntries } = useLanguage();
  const children = childEntries(value);
  const expandable = children.length > 0;
  const changed = prev !== undefined && !sameValue(prev, value);
  const prevChildren = prev === undefined ? undefined : new Map(childEntries(prev).map((c) => [c.name, c.value]));

  return (
    <>
      <div
        className={cls('var-row', expandable && 'expandable', meta && 'meta')}
        style={{ paddingLeft: 10 + depth * 14 }}
        title={title}
        onClick={() => expandable && setOpen((o) => !o)}
        onDoubleClick={onDoubleClick}
      >
        <span className="twisty">{expandable ? (open ? '▾' : '▸') : ''}</span>
        <span className={nameClass}>{name}</span>
        {/* Chrome's [[Entries]] row has a name only. */}
        {!((value as unknown) instanceof EntriesList) && <span className="v-punct">: </span>}
        <span key={changed ? flashKey : 'same'} className={cls('var-val', changed && 'flash')}>
          <Preview value={value} />
        </span>
        {extra}
      </div>
      {open &&
        children.map((c) => (
          <ValueRow
            key={c.name}
            name={c.name}
            value={c.value}
            prev={prevChildren?.get(c.name)}
            depth={depth + 1}
            flashKey={flashKey}
            meta={c.meta}
          />
        ))}
    </>
  );
}
