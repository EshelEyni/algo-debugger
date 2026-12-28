import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import type { Value } from '../types/trace';
import type { CodeToken } from '../engine/js-tokens';
import type { EvalResult } from '../engine/evaluate';
import type { LanguageTools } from '../engine/language';
import { branchAt } from '../engine/branch';
import { useLanguage } from '../shared/LanguageContext';
import { cls } from '../engine/format';
import { Preview, ResultView } from '../shared/ValueView';
import { ValueRow } from './ValueTree';

interface Props {
  lines: CodeToken[][];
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

/** Hover shows a value when the expression can be evaluated at this step. */
function hoverable(t: CodeToken, vars: Record<string, Value>, { evalExpr }: LanguageTools): boolean {
  if (!t.hover) return false;
  return evalExpr(t.hover, vars).ok;
}

/** Variables on this line that are in scope, for the faint inline values (like Chrome). */
function inlineValues(toks: CodeToken[], vars: Record<string, Value>): [string, Value][] {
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
  const language = useLanguage();
  const [tip, setTip] = useState<Tip | null>(null);
  /** The line the user clicked, to highlight the whole branch that starts there. */
  const [picked, setPicked] = useState<number | null>(null);
  const branches = useMemo(() => lines.map((_, i) => branchAt(lines, i + 1, language.id)), [lines, language.id]);
  const branch = picked === null ? null : branches[picked - 1];
  const currentRef = useRef<HTMLDivElement>(null);
  // The tip stays open a moment after the mouse leaves a token, so the mouse can move into it
  // and open its rows, as in Chrome.
  const hideTimer = useRef<number | undefined>(undefined);
  const keepTip = () => window.clearTimeout(hideTimer.current);
  const hideTipSoon = () => {
    keepTip();
    hideTimer.current = window.setTimeout(() => setTip(null), 200);
  };
  useEffect(() => keepTip, []);

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'nearest' });
  }, [currentLine]);

  // Values change on every step, so an open tooltip must not show stale data.
  useEffect(() => setTip(null), [vars]);

  // Another solution or language has other lines.
  useEffect(() => setPicked(null), [lines]);

  const pick = (line: number) => {
    // Selecting text to copy it is not a click on the branch.
    if (window.getSelection()?.toString()) return;
    setPicked((p) => (p === line || !branches[line - 1] ? null : line));
  };

  const showTip = (e: MouseEvent<HTMLSpanElement>, t: CodeToken) => {
    keepTip();
    const r = e.currentTarget.getBoundingClientRect();
    setTip({ x: r.left, y: r.bottom + 6, expr: t.hover!, base: t.base });
  };

  return (
    <div className="code" onMouseLeave={hideTipSoon}>
      {lines.map((toks, idx) => {
        const n = idx + 1;
        const isCurrent = n === currentLine;
        const wasRun = executed.has(n);
        const inline = isCurrent || wasRun ? inlineValues(toks, vars) : [];
        return (
          <div
            key={n}
            ref={isCurrent ? currentRef : undefined}
            className={cls('code-line', isCurrent && 'current', isCurrent && finished && 'finished', wasRun && 'executed',
              branches[idx] && 'opens-branch', branch && n >= branch.from && n <= branch.to && 'in-branch')}
            onClick={() => pick(n)}
          >
            <span
              className={cls('gutter', breakpoints.has(n) && 'bp')}
              onClick={(e) => {
                e.stopPropagation();
                onToggleBreakpoint(n);
              }}
              title={breakpoints.has(n) ? 'Remove breakpoint' : 'Add breakpoint'}
            >
              <span className="gutter-num">{n}</span>
            </span>
            <span className="code-text">
              {toks.map((t, k) =>
                hoverable(t, vars, language) ? (
                  <span
                    key={k}
                    className={`tok tok-${t.type} has-value`}
                    onMouseEnter={(e) => showTip(e, t)}
                    onMouseLeave={hideTipSoon}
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
                    {name} = <Preview value={v} />
                  </span>
                ))}
              </span>
            )}
          </div>
        );
      })}
      {tip && <HoverTip key={`${tip.expr}@${tip.x},${tip.y}`} tip={tip} vars={vars} onEnter={keepTip} onLeave={hideTipSoon} />}
    </div>
  );
}

function HoverTip({ tip, vars, onEnter, onLeave }: { tip: Tip; vars: Record<string, Value>; onEnter: () => void; onLeave: () => void }) {
  const { evalExpr } = useLanguage();
  const result: EvalResult = evalExpr(tip.expr, vars);
  const base = tip.base ? evalExpr(tip.base, vars) : null;
  // Highlight the element inside the full array, e.g. nums[i] inside nums.
  const index = tip.base ? evalExpr(tip.expr.slice(tip.base.length).trim().replace(/^\[|\]$/g, ''), vars) : null;
  return (
    <div className="hover-tip" style={{ left: tip.x, top: tip.y }} onMouseEnter={onEnter} onMouseLeave={onLeave}>
      {result.ok ? (
        <ValueRow name={tip.expr} value={result.value} />
      ) : (
        <div className="tip-row">
          <span className="var-name">{tip.expr}</span>
          <span className="v-punct">: </span>
          <ResultView result={result} />
        </div>
      )}
      {base?.ok && (
        <div className="tip-row tip-sub">
          <span className="var-name">{tip.base}</span>
          <span className="v-punct">: </span>
          <Preview value={base.value} highlight={index?.ok && typeof index.value === 'number' ? index.value : undefined} />
        </div>
      )}
    </div>
  );
}
