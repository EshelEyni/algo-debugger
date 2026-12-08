import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cls } from '../engine/format';
import type { QuizQuestion } from '../types/quiz';

/**
 * Interview questions: a multiple-choice quiz about the open problem, one question at a time.
 * The answer order is shuffled each time the modal opens. The question order stays as written.
 * Closing the modal throws the attempt away.
 */

const LETTERS = ['A', 'B', 'C', 'D'] as const;

interface Props {
  title: string;
  questions: QuizQuestion[];
  /** Best score saved before this attempt, already capped at the current number of questions. */
  best: number | undefined;
  /** Called once, when the score screen appears. */
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
}

/** For each question: the original answer indexes, in the order to show them. */
function shuffleAll(questions: QuizQuestion[]): number[][] {
  return questions.map(() => {
    const order = [0, 1, 2, 3];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  });
}

/** Renders text in backticks as code. */
function richText(text: string): ReactNode[] {
  return text.split(/(`[^`]+`)/).map((part, i) =>
    part.length > 2 && part.startsWith('`') && part.endsWith('`') ? <code key={i}>{part.slice(1, -1)}</code> : part,
  );
}

export function QuizModal({ title, questions, best, onFinish, onClose }: Props) {
  const [orders, setOrders] = useState(() => shuffleAll(questions));
  const [index, setIndex] = useState(0);
  /** The original answer index the user picked, per question. */
  const [picks, setPicks] = useState<(number | null)[]>(() => questions.map(() => null));
  const [done, setDone] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Focus the dialog. Give focus back to where it was when the modal closes.
  useLayoutEffect(() => {
    const back = document.activeElement;
    dialogRef.current?.focus();
    return () => {
      if (back instanceof HTMLElement && back.isConnected) back.focus();
    };
  }, []);

  const total = questions.length;
  const score = useMemo(() => picks.filter((p, i) => p === questions[i].correct).length, [picks, questions]);

  const q = questions[index];
  const order = orders[index];
  const picked = picks[index];
  const answered = picked !== null;
  const last = index === total - 1;

  // After a move to a new screen, keep the focus inside the dialog.
  useEffect(() => {
    if (!dialogRef.current?.contains(document.activeElement)) dialogRef.current?.focus();
  }, [index, done]);

  const pick = (original: number) => {
    if (done || answered) return;
    setPicks((p) => p.map((x, i) => (i === index ? original : x)));
  };

  const next = () => {
    if (!answered) return;
    if (last) {
      setDone(true);
      onFinish(score, total);
    } else {
      setIndex(index + 1);
    }
  };

  const restart = () => {
    setOrders(shuffleAll(questions));
    setPicks(questions.map(() => null));
    setIndex(0);
    setDone(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    // Every key stays inside the modal, so the debugger shortcuts never see it.
    e.stopPropagation();
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'Tab') {
      // Keep the focus inside the modal.
      const items = [...(dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled)') ?? [])];
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const at = items.indexOf(document.activeElement as HTMLElement);
      const to = e.shiftKey ? (at <= 0 ? items.length - 1 : at - 1) : at === -1 || at === items.length - 1 ? 0 : at + 1;
      e.preventDefault();
      items[to].focus();
      return;
    }
    if (done) return;
    const key = e.key.toUpperCase();
    const slot = '1234'.indexOf(key) >= 0 ? '1234'.indexOf(key) : LETTERS.indexOf(key as (typeof LETTERS)[number]);
    if (slot >= 0 && key.length === 1) {
      e.preventDefault();
      pick(order[slot]);
      return;
    }
    if (e.key === 'Enter' && answered) {
      // Without this, Enter on a focused answer button would also click it.
      e.preventDefault();
      next();
    }
  };

  const status = done
    ? `Finished. You got ${score} of ${total} right.`
    : answered
      ? picked === q.correct
        ? 'Correct.'
        : `Wrong. The right answer is ${LETTERS[order.indexOf(q.correct)]}.`
      : '';

  return (
    <div
      className="pal-scrim quiz-scrim"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="pal quiz"
        role="dialog"
        aria-modal="true"
        aria-label="Interview questions"
        tabIndex={-1}
        ref={dialogRef}
        onKeyDown={onKeyDown}
      >
        <div className="quiz-head">
          <span className="quiz-title">{title}</span>
          <span className="quiz-count">{done ? 'Score' : `Question ${index + 1} of ${total}`}</span>
          <button className="quiz-close" onClick={onClose} aria-label="Close" title="Close (Esc)">
            ×
          </button>
        </div>

        <div className="quiz-body">
          {done ? (
            <>
              <div className="quiz-score">
                You got {score} of {total} right
              </div>
              {best !== undefined && (
                <div className="quiz-best">
                  Best: {Math.max(best, score)} of {total}
                </div>
              )}
              <ol className="quiz-results">
                {questions.map((qq, i) => {
                  const ok = picks[i] === qq.correct;
                  return (
                    <li key={i} className={ok ? 'ok' : 'bad'}>
                      <span className="quiz-mark" aria-label={ok ? 'right' : 'wrong'}>
                        {ok ? '✓' : '✗'}
                      </span>
                      <span>{richText(qq.question)}</span>
                    </li>
                  );
                })}
              </ol>
            </>
          ) : (
            <>
              {q.solution && <span className="pal-tag quiz-solution">{q.solution}</span>}
              <p className="quiz-question">{richText(q.question)}</p>
              <div className="quiz-answers">
                {order.map((original, slot) => {
                  const right = answered && original === q.correct;
                  const wrong = answered && original === picked && picked !== q.correct;
                  return (
                    <button
                      key={slot}
                      className={cls('quiz-answer', right && 'right', wrong && 'wrong')}
                      disabled={answered}
                      aria-disabled={answered}
                      onClick={() => pick(original)}
                    >
                      <span className="quiz-letter">{LETTERS[slot]}</span>
                      <span>{richText(q.answers[original])}</span>
                    </button>
                  );
                })}
              </div>
              {answered && <p className="quiz-explain">{richText(q.explanation)}</p>}
            </>
          )}
          <div className="sr-only" aria-live="polite">
            {status}
          </div>
        </div>

        <div className="quiz-foot">
          {done ? (
            <>
              <button className="quiz-btn" onClick={restart}>
                Try again
              </button>
              <button className="quiz-btn primary" onClick={onClose}>
                Close
              </button>
            </>
          ) : (
            <>
              <span className="quiz-hint">
                <kbd>1</kbd>–<kbd>4</kbd> or <kbd>A</kbd>–<kbd>D</kbd> pick · <kbd>Enter</kbd> next · <kbd>Esc</kbd> close
              </span>
              {answered && (
                <button className="quiz-btn primary" onClick={next} autoFocus>
                  {last ? 'See score' : 'Next'}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
