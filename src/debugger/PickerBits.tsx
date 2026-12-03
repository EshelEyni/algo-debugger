import { Fragment, type ReactNode } from 'react';
import type { Difficulty } from '../types/trace';
import { cls } from '../engine/format';
import type { Status } from './catalog';

/** Small pieces shared by the explorer and the command palette. */

const STATUS_LABEL: Record<Status, string> = { studied: 'Studied', ready: 'Ready', missing: 'Not added yet' };

export function StatusIcon({ status }: { status: Status }) {
  return (
    <span className={`st st-${status}`} role="img" aria-label={STATUS_LABEL[status]}>
      {status === 'studied' ? '✓' : null}
    </span>
  );
}

export function DiffLabel({ difficulty }: { difficulty: Difficulty }) {
  return <span className={`ex-diff d-${difficulty.toLowerCase()}`}>{difficulty}</span>;
}

/** The title with the matched letters wrapped in <mark>. */
export function Highlight({ text, hits }: { text: string; hits: number[] }) {
  if (hits.length === 0) return <>{text}</>;
  const marked = new Set(hits);
  const parts: ReactNode[] = [];
  let i = 0;
  while (i < text.length) {
    const on = marked.has(i);
    let j = i;
    while (j < text.length && marked.has(j) === on) j++;
    const chunk = text.slice(i, j);
    parts.push(on ? <mark key={i}>{chunk}</mark> : <Fragment key={i}>{chunk}</Fragment>);
    i = j;
  }
  return <>{parts}</>;
}

/** A thin bar: green for studied, blue for ready, empty for not added yet. */
export function ProgressBar({
  studied,
  ready,
  total,
  className,
}: {
  studied: number;
  ready: number;
  total: number;
  className?: string;
}) {
  const pct = (n: number) => `${total === 0 ? 0 : (n / total) * 100}%`;
  return (
    <span className={cls('ex-bar', className)} aria-hidden="true">
      <i className="b-studied" style={{ width: pct(studied) }} />
      <i className="b-ready" style={{ width: pct(ready) }} />
    </span>
  );
}
