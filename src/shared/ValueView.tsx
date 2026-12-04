import { Fragment } from 'react';
import type { Value } from '../types/trace';
import type { EvalResult } from '../engine/evaluate';
import { formatValue, isGraphNode, isListNode, kindOf } from '../engine/format';

/** Renders a value with Chrome-like colors. `highlight` marks one array index. */
export function ValueView({ value, highlight }: { value: Value; highlight?: number }) {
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

/** Renders the result of evaluating an expression, including errors. */
export function ResultView({ result }: { result: EvalResult }) {
  if (result.ok) return <ValueView value={result.value} />;
  if (result.kind === 'not-in-scope') return <span className="v-na">&lt;not available&gt;</span>;
  return (
    <span className="v-err" title={result.message}>
      ⚠ {result.message}
    </span>
  );
}
