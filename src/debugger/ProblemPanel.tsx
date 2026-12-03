import type { Problem } from '../types/trace';
import type { Issue } from '../engine/validate';
import { cls, formatValue } from '../engine/format';

const SHORTCUTS: [string, string][] = [
  ['F10  /  →', 'Step'],
  ['Shift+F10  /  ←', 'Step back'],
  ['F8', 'Resume to next breakpoint'],
  ['Space', 'Play / pause'],
  ['Home  /  R', 'Restart'],
  ['End', 'Jump to the end'],
];

export function ProblemPanel({
  problem,
  caseIndex,
  onSelectCase,
  issues,
}: {
  problem: Problem;
  caseIndex: number;
  onSelectCase: (i: number) => void;
  issues: Issue[];
}) {
  return (
    <aside className="left">
      <div className="pp">
        <h1 className="pp-title">{problem.title}</h1>
        <div className="pp-tags">
          <span className={`diff diff-${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span>
          <span className="tag">{problem.category}</span>
          {problem.url && (
            <a className="tag link" href={problem.url} target="_blank" rel="noreferrer">
              Open problem ↗
            </a>
          )}
        </div>
        <p className="pp-desc">{problem.description}</p>

        {issues.length > 0 && (
          <div className="issues">
            <div className="issues-head">Problem file has {issues.length} issue(s)</div>
            {issues.map((iss, i) => (
              <div key={i} className={cls('issue', iss.level)}>
                <b>{iss.level === 'error' ? 'Error' : 'Warning'}</b> · {iss.where}: {iss.message}
              </div>
            ))}
          </div>
        )}

        <h3>Test cases</h3>
        <div className="cases">
          {problem.cases.map((c, i) => (
            <button key={i} className={cls('case', i === caseIndex && 'selected')} onClick={() => onSelectCase(i)}>
              <div className="case-name">{c.name}</div>
              <div className="case-io">
                <span>Input</span>
                <code>{c.input}</code>
              </div>
              <div className="case-io">
                <span>Expected</span>
                <code>{formatValue(c.expected)}</code>
              </div>
              <div className="case-steps">{c.steps.length} steps</div>
            </button>
          ))}
        </div>

        {problem.approach && (
          <>
            <h3>Approach</h3>
            <p className="pp-text">{problem.approach}</p>
          </>
        )}

        {problem.complexity && (
          <>
            <h3>Complexity</h3>
            <div className="cx">
              <span>Time</span>
              <code>{problem.complexity.time}</code>
              <span>Space</span>
              <code>{problem.complexity.space}</code>
            </div>
          </>
        )}

        <h3>Shortcuts</h3>
        <div className="shortcuts">
          {SHORTCUTS.map(([k, v]) => (
            <div key={k} className="shortcut">
              <kbd>{k}</kbd>
              <span>{v}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
