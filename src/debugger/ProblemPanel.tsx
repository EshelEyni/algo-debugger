import { solutionFile, type ProblemView } from '../types/trace';
import type { Issue } from '../engine/validate';
import { cls, nestedLines } from '../engine/format';
import { useLanguage } from '../shared/LanguageContext';
import { dragScroll } from '../shared/dragScroll';
import { IconChevronLeft } from './icons';

/** The input or the expected value of a test case. Nested arrays get one row per inner array, below the label. */
function CaseValue({ label, text }: { label: string; text: string }) {
  const lines = nestedLines(text);
  return (
    <div className={cls('case-io', lines !== text && 'nested')}>
      <span>{label}</span>
      <code {...dragScroll}>{lines}</code>
    </div>
  );
}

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
  quizOpen,
  onOpenQuiz,
  onBack,
  builtIn,
  onAddCase,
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
  /** While the quiz is open, the approach and complexity are blurred: they give answers away. */
  quizOpen: boolean;
  onOpenQuiz: () => void;
  /** Goes back to the problem list. */
  onBack: () => void;
  /** How many test cases the problem file has. Your own examples come after them. */
  builtIn: number;
  /** Opens the box for your own input. Undefined when this problem's input can't be typed. */
  onAddCase?: () => void;
}) {
  const { formatValue } = useLanguage();
  return (
    <div className={cls('pp', quizOpen && 'quiz-on')}>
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
                <span className="solution-file">{solutionFile({ name: s.name, language: problem.language })}</span>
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
            <CaseValue label="Input" text={c.input} />
            <CaseValue label={i < builtIn ? 'Expected' : 'Returns'} text={formatValue(c.expected)} />
            <div className="case-steps">{c.steps.length} steps</div>
          </button>
        ))}
        {onAddCase && (
          <button className="case-add" onClick={onAddCase}>
            + Add your own example
          </button>
        )}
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
          <span className="long">Interview questions · {quizCount}</span>
          <span className="short">Quiz · {quizCount}</span>
        </button>
        <button
          className={cls('study-toggle', studied && 'on')}
          aria-pressed={studied}
          onClick={onToggleStudied}
          title={studied ? 'You marked this problem as studied. Click to remove the mark.' : 'Mark this problem as studied'}
        >
          <span className="study-box">{studied ? '✓' : ''}</span>
          <span className="long">{studied ? 'Studied' : 'Mark as studied'}</span>
          <span className="short">Studied</span>
        </button>
      </div>
    </div>
  );
}
