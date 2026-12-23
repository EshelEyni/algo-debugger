import { describe, expect, it } from 'vitest';
import { validateQuiz, validateQuizzes } from './validate';
import { quizzes } from '../quiz';
import { problems } from '../problems';
import { containsDuplicate } from '../problems/contains-duplicate';
import type { QuizQuestion } from '../types/quiz';

const good: QuizQuestion = {
  question: 'Q?',
  difficulty: 'Easy',
  answers: ['a', 'b', 'c', 'd'],
  correct: 0,
  explanation: 'Because.',
  solution: 'Sorting',
};

describe('validateQuiz', () => {
  it('passes every quiz file in src/quiz', () => {
    expect(validateQuizzes(quizzes, problems).filter((r) => r.issue.level === 'error')).toEqual([]);
  });

  it('accepts a valid question', () => {
    expect(validateQuiz('contains-duplicate', [good], containsDuplicate)).toEqual([]);
  });

  it('finds broken questions', () => {
    const bad = [
      { ...good, answers: ['a', 'b', 'c'] as unknown as QuizQuestion['answers'] },
      { ...good, answers: ['a', 'a', 'c', 'd'] as QuizQuestion['answers'] },
      { ...good, answers: ['a', ' ', 'c', 'd'] as QuizQuestion['answers'] },
      { ...good, correct: 4 as unknown as QuizQuestion['correct'] },
      { ...good, question: '', explanation: ' ' },
      { ...good, solution: 'Bubble sort' },
      { ...good, difficulty: 'Tricky' as unknown as QuizQuestion['difficulty'] },
    ];
    const msgs = validateQuiz('contains-duplicate', bad, containsDuplicate).map((i) => `${i.where}: ${i.message}`);
    expect(msgs.some((m) => m.startsWith('question 1') && m.includes('exactly 4'))).toBe(true);
    expect(msgs.some((m) => m.startsWith('question 2') && m.includes('same'))).toBe(true);
    expect(msgs.some((m) => m.startsWith('question 3') && m.includes('answer 2 is empty'))).toBe(true);
    expect(msgs.some((m) => m.startsWith('question 4') && m.includes('correct'))).toBe(true);
    expect(msgs.filter((m) => m.startsWith('question 5')).length).toBe(2);
    expect(msgs.some((m) => m.startsWith('question 6') && m.includes('Bubble sort'))).toBe(true);
    expect(msgs.some((m) => m.startsWith('question 7') && m.includes('difficulty'))).toBe(true);
  });

  it('warns when an easier question comes after a harder one', () => {
    const issues = validateQuiz('contains-duplicate', [{ ...good, difficulty: 'Hard' }, good], containsDuplicate);
    expect(issues.map((i) => [i.level, i.where])).toEqual([['warning', 'question 2']]);
  });

  it('errors on an unknown id and warns when the problem has no file', () => {
    expect(validateQuiz('not-a-problem', [good], undefined)[0].level).toBe('error');
    const missing = validateQuiz('contains-duplicate', [{ ...good, solution: undefined }], undefined);
    expect(missing).toHaveLength(1);
    expect(missing[0].level).toBe('warning');
  });
});
