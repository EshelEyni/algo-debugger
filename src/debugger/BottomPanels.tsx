import { useEffect, useRef } from 'react';
import type { ProblemView, Step, TestCase } from '../types/trace';
import { iterationRows } from '../engine/player';
import { cls, sameValue } from '../engine/format';
import { useLanguage } from '../shared/LanguageContext';
import { NestedText } from '../shared/OneLine';
import { ResultView, ValueView } from '../shared/ValueView';

export function IterationsPanel({
  problem,
  steps,
  stepIndex,
  onJump,
}: {
  problem: ProblemView;
  steps: Step[];
  stepIndex: number;
  onJump: (step: number) => void;
}) {
  const { evalExpr } = useLanguage();
  const rows = iterationRows(steps, stepIndex, problem.iterationColumns, evalExpr);
  const current = steps[stepIndex].iteration;
  const currentRef = useRef<HTMLTableRowElement>(null);

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'nearest' });
  }, [current, rows.length]);

  return (
    <div className="panel">
      <div className="panel-head">
        Iterations <span className="panel-count">{rows.length}</span>
      </div>
      <div className="panel-body">
        {rows.length === 0 ? (
          <div className="empty">No loop iterations yet. Step forward to fill this table.</div>
        ) : (
          <table className="iter-table">
            <thead>
              <tr>
                <th>#</th>
                {problem.iterationColumns.map((c) => (
                  <th key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.iteration}
                  ref={r.iteration === current ? currentRef : undefined}
                  className={cls(r.iteration === current && 'current')}
                  onClick={() => onJump(r.firstStep)}
                  title="Jump to the start of this iteration"
                >
                  <td className="iter-n">{r.iteration}</td>
                  {r.values.map((v, i) => (
                    <td key={i}>
                      <ResultView result={v} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export function ConsolePanel({
  problem,
  testCase,
  stepIndex,
  onJump,
}: {
  problem: ProblemView;
  testCase: TestCase;
  stepIndex: number;
  onJump: (step: number) => void;
}) {
  const { formatValue } = useLanguage();
  const steps = testCase.steps;
  const step = steps[stepIndex];
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [stepIndex]);

  const finished = step.returned !== undefined;
  const passed = finished && sameValue(step.returned, testCase.expected);

  return (
    <div className="panel">
      <div className="panel-head">Console</div>
      <div className="panel-body console">
        <div className="log-call">
          <NestedText text={`▶ ${problem.functionName}(${testCase.input})`} />
        </div>
        {steps.slice(0, stepIndex + 1).map((s, i) => (
          <div key={i} className={cls('log-line', i === stepIndex && 'current')} onClick={() => onJump(i)}>
            <span className="log-ln">line {s.line}</span>
            <NestedText className="log-note" text={s.note} />
          </div>
        ))}
        {finished && (
          <>
            <div className="log-return">
              ← {problem.output ? `${problem.output} is now` : 'returned'} <ValueView value={step.returned!} />
            </div>
            <div className={cls('log-verdict', passed ? 'pass' : 'fail')}>
              {passed ? '✓' : '✗'} Expected {formatValue(testCase.expected)}
              {passed ? ' — passed' : ' — failed'}
            </div>
          </>
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}
