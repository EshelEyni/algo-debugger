import { solutionFile, type ProblemView } from '../types/trace';
import type { Issue } from '../engine/validate';
import { cls, formatValue } from '../engine/format';
import { IconChevronLeft } from './icons';

const SHORTCUTS: [string, string][] = [
  ['F10  /  →', 'Step'],
  ['Shift+F10  /  ←', 'Step back'],
  ['F8', 'Resume to next breakpoint'],
  ['Space', 'Play / pause'],
  ['Home  /  R', 'Restart'],
  ['End', 'Jump to the end'],
  ['Ctrl K  /  /', 'Search problems'],
  ['[  /  ]', 'Previous / next problem'],
];

export function ProblemPanel({
  problem,
  caseIndex,
  onSelectCase,
  onSelectSolution,
  issues,
  studied,
  onToggleStudied,
  quizCount,
  quizBest,
  onOpenQuiz,
  onBack,
}: {
  problem: ProblemView;
  caseIndex: number;
  onSelectCase: (i: number) => void;
  onSelectSolution: (i: number) => void;
  issues: Issue[];
  /** Whether you marked this problem as studied. */
  studied: boolean;
  onToggleStudied: () => void;
  /** How many interview questions this problem has. */
  quizCount: number;
  /** Best saved quiz score, already capped at `quizCount`. */
  quizBest: number | undefined;
  onOpenQuiz: () => void;
  /** Goes back to the problem list. */
  onBack: () => void;
}) {
  return (
    <div className="pp">
      <div className="pp-head">
        <button className="pp-back" onClick={onBack} title="Back to the problem list" aria-label="Back to the problem list">
          <IconChevronLeft />
        </button>
        <h1 className="pp-title">{problem.title}</h1>
      </div>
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

      {problem.solutions.length > 1 && (
        <>
          <h3>Solutions</h3>
          <div className="solutions" role="radiogroup" aria-label="Solution">
            {problem.solutions.map((s, i) => (
              <button
                key={i}
                role="radio"
                aria-checked={i === problem.solutionIndex}
                className={cls('solution', i === problem.solutionIndex && 'selected')}
                onClick={() => onSelectSolution(i)}
              >
                <span className="solution-name">{s.name}</span>
                <span className="solution-file">{solutionFile(s)}</span>
                {s.complexity && (
                  <span className="solution-cx">
                    <code>{s.complexity.time}</code> time · <code>{s.complexity.space}</code> space
                  </span>
                )}
              </button>
            ))}
          </div>
        </>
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
          <h3>Approach{problem.solutions.length > 1 ? ` · ${problem.name}` : ''}</h3>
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

      <div className="pp-actions">
        <button
          className="quiz-open"
          onClick={onOpenQuiz}
          disabled={quizCount === 0}
          title={
            quizCount === 0
              ? 'No interview questions for this problem yet'
              : quizBest === undefined
                ? 'Quiz yourself on this problem'
                : `Quiz yourself on this problem. Best: ${quizBest} of ${quizCount}`
          }
        >
          Interview questions · {quizCount}
        </button>
        <button
          className={cls('study-toggle', studied && 'on')}
          aria-pressed={studied}
          onClick={onToggleStudied}
          title={studied ? 'You marked this problem as studied. Click to remove the mark.' : 'Mark this problem as studied'}
        >
          <span className="study-box">{studied ? '✓' : ''}</span>
          {studied ? 'Studied' : 'Mark as studied'}
        </button>
      </div>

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
  );
}
