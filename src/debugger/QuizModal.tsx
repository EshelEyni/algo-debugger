import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { cls } from '../engine/format';
import type { QuizQuestion } from '../types/quiz';

/**
 * Interview questions: a multiple-choice quiz about the open problem, one question at a time.
 * The answer order is shuffled each time the modal opens. The question order stays as written.
 * Closing the modal throws the attempt away.
 * Drag the header to move the modal. It opens in the middle again next time.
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

/** Moves a dialog by dragging its header. The whole dialog stays on the screen. */
function useDrag(ref: { current: HTMLElement | null }) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const offsetRef = useRef(offset);
  const start = useRef<{ px: number; py: number; x: number; y: number } | null>(null);

  const moveTo = (x: number, y: number) => {
    const el = ref.current;
    if (!el) return;
    const at = offsetRef.current;
    const box = el.getBoundingClientRect();
    // Where the dialog sits with no offset.
    const left = box.left - at.x;
    const top = box.top - at.y;
    // If the dialog is larger than the window, keep its top left corner in view.
    const next = {
      x: Math.max(-left, Math.min(x, window.innerWidth - box.width - left)),
      y: Math.max(-top, Math.min(y, window.innerHeight - box.height - top)),
    };
    if (next.x === at.x && next.y === at.y) return;
    offsetRef.current = next;
    setOffset(next);
  };

  // The dialog grows when the explanation appears, and the window can shrink.
  // Move a dragged dialog back into view then, so its buttons stay reachable.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const keepInView = () => {
      const { x, y } = offsetRef.current;
      if (x !== 0 || y !== 0) moveTo(x, y);
    };
    const observer = new ResizeObserver(keepInView);
    observer.observe(el);
    window.addEventListener('resize', keepInView);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', keepInView);
    };
  }, []);

  const end = () => {
    start.current = null;
    setDragging(false);
  };

  return {
    dragging,
    style: { transform: `translate(${offset.x}px, ${offset.y}px)` },
    handle: {
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        if (e.button !== 0 || (e.target as Element).closest('button')) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = { px: e.clientX, py: e.clientY, ...offsetRef.current };
        setDragging(true);
      },
      onPointerMove: (e: PointerEvent<HTMLElement>) => {
        const s = start.current;
        if (s) moveTo(s.x + e.clientX - s.px, s.y + e.clientY - s.py);
      },
      onPointerUp: end,
      onPointerCancel: end,
    },
  };
}

export function QuizModal({ title, questions, best, onFinish, onClose }: Props) {
  const [orders, setOrders] = useState(() => shuffleAll(questions));
  const [index, setIndex] = useState(0);
  /** The original answer index the user picked, per question. */
  const [picks, setPicks] = useState<(number | null)[]>(() => questions.map(() => null));
  const [done, setDone] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const answersRef = useRef<HTMLDivElement>(null);
  const drag = useDrag(dialogRef);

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

  /** The first question without an answer, or -1. The arrow keys can skip questions. */
  const firstOpen = picks.indexOf(null);

  // After a move to a new screen, keep the focus inside the dialog.
  // An open question starts with no answer focused. On an answered one, the Next button has the focus.
  useEffect(() => {
    if (!answered || !dialogRef.current?.contains(document.activeElement)) dialogRef.current?.focus();
  }, [index, done]);

  const pick = (original: number) => {
    if (done || answered) return;
    setPicks((p) => p.map((x, i) => (i === index ? original : x)));
  };

  const next = () => {
    if (!answered) return;
    if (!last) {
      setIndex(index + 1);
    } else if (firstOpen >= 0) {
      // Some questions were skipped. Go back to the first one before showing the score.
      setIndex(firstOpen);
    } else {
      setDone(true);
      onFinish(score, total);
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
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !answered) {
      // Move between the answers. Enter or Space then picks the focused one, like any button.
      e.preventDefault();
      const items = [...(answersRef.current?.querySelectorAll<HTMLElement>('button') ?? [])];
      const at = items.indexOf(document.activeElement as HTMLElement);
      const down = e.key === 'ArrowDown';
      const to = at === -1 ? (down ? 0 : items.length - 1) : (at + (down ? 1 : -1) + items.length) % items.length;
      items[to]?.focus();
      return;
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      // Move between the questions, answered or not. Stops at the first and the last one.
      e.preventDefault();
      setIndex(Math.max(0, Math.min(total - 1, index + (e.key === 'ArrowRight' ? 1 : -1))));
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
        style={drag.style}
        onKeyDown={onKeyDown}
      >
        <div className={cls('quiz-head', 'drag', drag.dragging && 'dragging')} {...drag.handle}>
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
              <div className="quiz-tags">
                <span className={`diff diff-${q.difficulty.toLowerCase()}`}>{q.difficulty}</span>
                {q.solution && <span className="tag">{q.solution}</span>}
              </div>
              <p className="quiz-question">{richText(q.question)}</p>
              <div className="quiz-answers" ref={answersRef}>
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
                <kbd>↑</kbd> <kbd>↓</kbd> answer · <kbd>←</kbd> <kbd>→</kbd> question · <kbd>Enter</kbd> pick, next · <kbd>Esc</kbd> close
              </span>
              {answered && (
                <button className="quiz-btn primary" onClick={next} autoFocus>
                  {last && firstOpen < 0 ? 'See score' : 'Next'}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
