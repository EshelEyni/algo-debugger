import type { Difficulty } from './trace';

/**
 * Interview questions: multiple-choice questions about one problem.
 * Each problem's questions live in src/quiz/<problem-id>.ts. See src/quiz/README.md.
 */
export interface QuizQuestion {
  /** The question, in plain text. May contain `code` in backticks. */
  question: string;
  /** How hard the question itself is, not the problem. Shown as a badge. */
  difficulty: Difficulty;
  /** Exactly four answers. */
  answers: [string, string, string, string];
  /** Index (0–3) of the correct answer in `answers`. */
  correct: 0 | 1 | 2 | 3;
  /** Why the correct answer is right, and, if useful, why the others are wrong. Shown after answering. */
  explanation: string;
  /** Optional: the solution this question is about, by its name, e.g. "Sorting". Shown as a small tag. */
  solution?: string;
}
