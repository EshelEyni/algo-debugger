import type { QuizQuestion } from '../types/quiz';

export const containsDuplicate: QuizQuestion[] = [
  {
    question: 'What is the time and space of comparing every pair with two nested loops?',
    difficulty: 'Easy',
    answers: ['O(n) time, O(n) space', 'O(n log n) time, O(1) space', 'O(n²) time, O(1) space', 'O(n²) time, O(n) space'],
    correct: 2,
    explanation: 'There are about n²/2 pairs to compare. No extra structure is needed, so space is O(1).',
  },
  {
    question: 'What is the time complexity of the hash set solution?',
    difficulty: 'Easy',
    answers: ['O(n)', 'O(n log n)', 'O(n²)', 'O(1)'],
    correct: 0,
    explanation: 'Each number is visited once. `Set.has` and `Set.add` take O(1) on average. So the total is O(n).',
    solution: 'Hash set',
  },
  {
    question: 'What is the time complexity of the sorting solution?',
    difficulty: 'Easy',
    answers: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'],
    correct: 1,
    explanation: 'The sort costs O(n log n). The scan after it costs only O(n). The larger part decides the total.',
    solution: 'Sorting',
  },
  {
    question: 'Which solution uses less extra memory?',
    difficulty: 'Medium',
    answers: ['Hash set', 'Sorting, if it sorts in place', 'Both always use the same amount', 'Hash set, if there are no duplicates'],
    correct: 1,
    explanation: 'The hash set may store every number, so it needs O(n) memory. It needs the most when there are no duplicates. A sort that works fully in place, like heapsort, needs only O(1). The built-in sorts change the array itself, but they may use up to O(n) temporary memory inside.',
  },
  {
    question: 'Why might sorting be a bad choice even though it uses less memory?',
    difficulty: 'Medium',
    answers: [
      'It cannot find duplicates of negative numbers',
      "It changes the caller's array",
      'It only works on strings',
      'It is always O(n²)',
    ],
    correct: 1,
    explanation:
      '`nums.sort()` reorders the input. If the caller still needs the original order, you must copy it first. Then the copy costs O(n) memory, and sorting loses its advantage.',
  },
  {
    question: 'The input is `[1, 1, 2, 3, ..., 1000000]`. Which solution finishes much faster?',
    difficulty: 'Medium',
    answers: ['Sorting', 'Hash set', 'Both take the same time', 'Neither can handle it'],
    correct: 1,
    explanation:
      'The hash set returns as soon as it sees the second `1`, after two steps. Sorting must go through the whole array before the scan can start. This input is already sorted, so the sort needs only O(n) here. That is still about a million steps, not two.',
  },
];
