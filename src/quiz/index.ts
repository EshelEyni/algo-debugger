import type { QuizQuestion } from '../types/quiz';
import { containsDuplicate } from './contains-duplicate';
import { twoSum } from './two-sum';
import { validAnagram } from './valid-anagram';

/**
 * Interview questions by problem id. The id is the same as in src/problems/roadmap.ts.
 * Add a file next to this one, then add one line here. See README.md in this folder.
 */
export const quizzes: Record<string, QuizQuestion[]> = {
  'contains-duplicate': containsDuplicate,
  'valid-anagram': validAnagram,
  'two-sum': twoSum,
};

/** The questions for a problem, or an empty list. */
export function quizFor(problemId: string): QuizQuestion[] {
  return quizzes[problemId] ?? [];
}
