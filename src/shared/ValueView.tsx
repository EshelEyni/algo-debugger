import { Fragment, type ReactNode } from 'react';
import type { Value } from '../types/trace';
import type { EvalResult } from '../engine/evaluate';
import { pythonParts } from '../engine/python/format';
import { useLanguage } from './LanguageContext';
import { className, cls, EntriesList, formatValue, isGraphNode, isListNode, kindOf, MapEntry } from '../engine/format';

/**
 * Two ways to show a value:
 * - Preview: exactly like Chrome DevTools, e.g. ListNode {val: 0, next: ListNode} or (3) [1, 2, Array(2)].
 *   The debugger uses it for inline values, hover, Watch, Scope and the Iterations table.
 * - ValueView: a short summary, e.g. a linked list as 0 → 1 → 2 → null. Used where a value is
 *   read as text: the animation window and the test result line.
 * With Python code open, both print the value like Python's repr instead.
 */

/** How many items a preview shows before "…", as in Chrome. */
const MAX_ARRAY_ITEMS = 100;
const MAX_PROPERTIES = 5;

/** A primitive as Chrome prints it. Inside a preview, strings use single quotes: {name: 'Bob'}. */
function Primitive({ value, nested }: { value: Value; nested?: boolean }) {
  if (typeof value === 'string' && nested) return <span className="v-str">'{value}'</span>;
  return <span className={`v-${kindOf(value)}`}>{formatValue(value)}</span>;
}

/** A value inside another value's preview: objects shrink to their class name, as in Chrome. */
function Short({ value }: { value: Value }) {
  if (value === null || typeof value !== 'object') return <Primitive value={value} nested />;
  if (Array.isArray(value)) return <span>Array({value.length})</span>;
  if (value instanceof Set) return <span>Set({value.size})</span>;
  if (value instanceof Map) return <span>Map({value.size})</span>;
  return <span>{className(value) ?? '{…}'}</span>;
}

/** A list of items with ", " between them and "…" when some are left out. */
function Items({ items, max }: { items: ReactNode[]; max: number }) {
  const shown = items.slice(0, max);
  return (
    <>
      {shown.map((item, i) => (
        <Fragment key={i}>
          {i > 0 && <span className="v-punct">, </span>}
          {item}
        </Fragment>
      ))}
      {items.length > max && <span className="v-punct">, …</span>}
    </>
  );
}

/** A value as Python prints it, e.g. {3: 0} or (1, 2). `highlight` marks one list index. */
function PythonValue({ value, highlight }: { value: Value; highlight?: number }) {
  return (
    <span>
      {pythonParts(value, MAX_ARRAY_ITEMS).map((p, i) => (
        <span key={i} className={cls(p.cls, p.item !== undefined && p.item === highlight && 'v-hl')}>
          {p.text}
        </span>
      ))}
    </span>
  );
}

/** Shows a value the way a debugger does. `highlight` marks one array index. */
export function Preview(props: { value: Value; highlight?: number }) {
  return useLanguage().id === 'python' ? <PythonValue {...props} /> : <ChromePreview {...props} />;
}

/** The way Chrome DevTools shows a value. */
function ChromePreview({ value, highlight }: { value: Value; highlight?: number }) {
  const v = value as unknown;
  if (v instanceof EntriesList) return null; // the [[Entries]] row has no value, only children
  if (v instanceof MapEntry) {
    return (
      <span>
        <span className="v-punct">{'{'}</span>
        <Short value={v.key} />
        <span className="v-punct"> =&gt; </span>
        <Short value={v.value} />
        <span className="v-punct">{'}'}</span>
      </span>
    );
  }
  if (value === null || typeof value !== 'object') return <Primitive value={value} />;
  if (Array.isArray(value)) {
    const items = value.map((x, i) => (
      <span key={i} className={i === highlight ? 'v-hl' : undefined}>
        <Short value={x} />
      </span>
    ));
    return (
      <span>
        <span className="v-len">({value.length}) </span>
        <span className="v-punct">[</span>
        <Items items={items} max={MAX_ARRAY_ITEMS} />
        <span className="v-punct">]</span>
      </span>
    );
  }
  if (value instanceof Set || value instanceof Map) {
    const items = [...value.entries()].map(([k, x], i) =>
      value instanceof Map ? (
        <Fragment key={i}>
          <Short value={k} />
          <span className="v-punct"> =&gt; </span>
          <Short value={x} />
        </Fragment>
      ) : (
        <Short key={i} value={x} />
      ),
    );
    return (
      <span>
        <span>{value instanceof Set ? 'Set' : 'Map'}</span>
        <span className="v-punct">({value.size}) {'{'}</span>
        <Items items={items} max={MAX_PROPERTIES} />
        <span className="v-punct">{'}'}</span>
      </span>
    );
  }
  const name = className(value);
  const props = Object.entries(value).map(([k, x]) => (
    <Fragment key={k}>
      <span className="v-key">{k}</span>
      <span className="v-punct">: </span>
      <Short value={x} />
    </Fragment>
  ));
  return (
    <span>
      {name && <span>{name} </span>}
      <span className="v-punct">{'{'}</span>
      <Items items={props} max={MAX_PROPERTIES} />
      <span className="v-punct">{'}'}</span>
    </span>
  );
}

/** Renders a value as a short summary with Chrome-like colors. `highlight` marks one array index. */
export function ValueView(props: { value: Value; highlight?: number }) {
  return useLanguage().id === 'python' ? <PythonValue {...props} /> : <ShortValue {...props} />;
}

function ShortValue({ value, highlight }: { value: Value; highlight?: number }) {
  if (Array.isArray(value)) {
    return (
      <span>
        <span className="v-punct">[</span>
        {value.map((x, i) => (
          <Fragment key={i}>
            {i > 0 && <span className="v-punct">, </span>}
            <span className={i === highlight ? 'v-hl' : undefined}>
              <ValueView value={x} />
            </span>
          </Fragment>
        ))}
        <span className="v-punct">]</span>
      </span>
    );
  }
  if (value instanceof Set || value instanceof Map) {
    const entries = [...value.entries()];
    return (
      <span>
        <span className="v-type">{value instanceof Set ? 'Set' : 'Map'}</span>
        <span className="v-punct">({value.size}) {'{'}</span>
        {entries.map(([k, x], i) => (
          <Fragment key={i}>
            {i > 0 && <span className="v-punct">, </span>}
            {value instanceof Map && (
              <>
                <ValueView value={k} />
                <span className="v-punct"> =&gt; </span>
              </>
            )}
            <ValueView value={x} />
          </Fragment>
        ))}
        <span className="v-punct">{'}'}</span>
      </span>
    );
  }
  if (value !== null && typeof value === 'object' && (isListNode(value) || isGraphNode(value))) {
    // A linked list node: show the chain it starts, "1 → 2 → 3 → null". A graph node: "Node 1 (2, 4)".
    return <span className="v-list">{formatValue(value)}</span>;
  }
  if (value !== null && typeof value === 'object') {
    return (
      <span>
        <span className="v-punct">{'{'}</span>
        {Object.entries(value).map(([k, x], i) => (
          <Fragment key={k}>
            {i > 0 && <span className="v-punct">, </span>}
            <span className="var-name">{k}</span>
            <span className="v-punct">: </span>
            <ValueView value={x} />
          </Fragment>
        ))}
        <span className="v-punct">{'}'}</span>
      </span>
    );
  }
  return <span className={`v-${kindOf(value)}`}>{formatValue(value)}</span>;
}

/** Renders the result of evaluating an expression (Chrome style), including errors. */
export function ResultView({ result }: { result: EvalResult }) {
  if (result.ok) return <Preview value={result.value} />;
  if (result.kind === 'not-in-scope') return <span className="v-na">&lt;not available&gt;</span>;
  return (
    <span className="v-err" title={result.message}>
      ⚠ {result.message}
    </span>
  );
}
