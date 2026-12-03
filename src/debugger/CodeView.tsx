import { useEffect, useRef, useState, type MouseEvent } from 'react';
import type { Value } from '../types/trace';
import type { CToken } from '../engine/c-tokens';
import { evalExpr, type EvalResult } from '../engine/evaluate';
import { cls } from '../engine/format';
import { ResultView, ValueView } from '../shared/ValueView';

interface Props {
  lines: CToken[][];
  currentLine: number;
  finished: boolean;
  breakpoints: ReadonlySet<number>;
  onToggleBreakpoint: (line: number) => void;
  executed: ReadonlySet<number>;
  vars: Record<string, Value>;
}

interface Tip {
  x: number;
  y: number;
  expr: string;
  base?: string;
}

/** Hover shows a value when it exists, or an out-of-bounds warning. */
function hoverable(t: CToken, vars: Record<string, Value>): boolean {
  if (!t.hover) return false;
  const r = evalExpr(t.hover, vars);
  return r.ok || r.kind === 'out-of-bounds';
}

/** Variables on this line that are in scope, for the faint inline values (like Chrome). */
function inlineValues(toks: CToken[], vars: Record<string, Value>): [string, Value][] {
  const seen = new Set<string>();
  const out: [string, Value][] = [];
  for (const t of toks) {
    if (t.type !== 'ident' || seen.has(t.text)) continue;
    seen.add(t.text);
    if (Object.prototype.hasOwnProperty.call(vars, t.text)) out.push([t.text, vars[t.text]]);
  }
  return out;
}

export function CodeView({ lines, currentLine, finished, breakpoints, onToggleBreakpoint, executed, vars }: Props) {
  const [tip, setTip] = useState<Tip | null>(null);
  const currentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'nearest' });
  }, [currentLine]);

  // Values change on every step, so an open tooltip must not show stale data.
  useEffect(() => setTip(null), [vars]);

  const showTip = (e: MouseEvent<HTMLSpanElement>, t: CToken) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTip({ x: r.left, y: r.bottom + 6, expr: t.hover!, base: t.base });
  };

  return (
    <div className="code" onMouseLeave={() => setTip(null)}>
      {lines.map((toks, idx) => {
        const n = idx + 1;
        const isCurrent = n === currentLine;
        const wasRun = executed.has(n);
        const inline = isCurrent || wasRun ? inlineValues(toks, vars) : [];
        return (
          <div
            key={n}
            ref={isCurrent ? currentRef : undefined}
            className={cls('code-line', isCurrent && 'current', isCurrent && finished && 'finished', wasRun && 'executed')}
          >
            <span
              className={cls('gutter', breakpoints.has(n) && 'bp')}
              onClick={() => onToggleBreakpoint(n)}
              title={breakpoints.has(n) ? 'Remove breakpoint' : 'Add breakpoint'}
            >
              <span className="gutter-num">{n}</span>
            </span>
            <span className="code-text">
              {toks.map((t, k) =>
                hoverable(t, vars) ? (
                  <span
                    key={k}
                    className={`tok tok-${t.type} has-value`}
                    onMouseEnter={(e) => showTip(e, t)}
                    onMouseLeave={() => setTip(null)}
                  >
                    {t.text}
                  </span>
                ) : (
                  <span key={k} className={`tok tok-${t.type}`}>
                    {t.text}
                  </span>
                ),
              )}
              {toks.length === 0 && ' '}
            </span>
            {inline.length > 0 && (
              <span className="inline-values">
                {inline.map(([name, v], i) => (
                  <span key={name}>
                    {i > 0 && ', '}
                    {name} = <ValueView value={v} />
                  </span>
                ))}
              </span>
            )}
          </div>
        );
      })}
      {tip && <HoverTip tip={tip} vars={vars} />}
    </div>
  );
}

function HoverTip({ tip, vars }: { tip: Tip; vars: Record<string, Value> }) {
  const result: EvalResult = evalExpr(tip.expr, vars);
  const base = tip.base ? evalExpr(tip.base, vars) : null;
  // Highlight the element inside the full array, e.g. nums[i] inside nums.
  const index = tip.base ? evalExpr(tip.expr.slice(tip.base.length).trim().replace(/^\[|\]$/g, ''), vars) : null;
  return (
    <div className="hover-tip" style={{ left: tip.x, top: tip.y }}>
      <div className="tip-row">
        <span className="var-name">{tip.expr}</span>
        <span className="v-punct">: </span>
        <ResultView result={result} />
      </div>
      {base?.ok && (
        <div className="tip-row tip-sub">
          <span className="var-name">{tip.base}</span>
          <span className="v-punct">: </span>
          <ValueView value={base.value} highlight={index?.ok && typeof index.value === 'number' ? index.value : undefined} />
        </div>
      )}
      {!result.ok && result.kind === 'out-of-bounds' && (
        <div className="tip-warn">
          {result.message}. In real C this reads memory outside the array (undefined behavior).
        </div>
      )}
    </div>
  );
}
