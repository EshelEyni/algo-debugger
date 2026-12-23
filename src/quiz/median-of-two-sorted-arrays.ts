import type { QuizQuestion } from '../types/quiz';

export const medianOfTwoSortedArrays: QuizQuestion[] = [
  {
    question: 'What are the time and space of the merge solution?',
    difficulty: 'Easy',
    answers: [
      'O(m + n) time, O(m + n) space',
      'O(log(m + n)) time, O(m + n) space',
      'O(m + n) time, O(1) space',
      'O(m · n) time, O(m + n) space',
    ],
    correct: 0,
    explanation:
      'Each step moves one number into `merged`, so there are m + n steps. `merged` holds all the numbers. This is simple, but the problem asks for O(log(m + n)) time.',
    solution: 'Merge',
  },
  {
    question: 'What does `i` stand for?',
    difficulty: 'Easy',
    answers: [
      'The index of the median in `A`',
      'How many numbers of `A` go into the left half',
      'How many numbers of `A` go into the right half',
      'The index of the median in all the numbers',
    ],
    correct: 1,
    explanation:
      'The left half needs `half` numbers in total. If `i` of them come from `A`, then `j = half - i` come from `B`. So the code only has to search for `i`.',
    solution: 'Binary search split',
  },
  {
    question: 'The code never checks that `aLeft <= aRight`. Why?',
    difficulty: 'Medium',
    answers: [
      'The loop condition already checks it',
      'The median always comes from `B`',
      '`A` is shorter, so it does not matter',
      '`A` is sorted, so it is always true',
    ],
    correct: 3,
    explanation:
      '`aLeft` and `aRight` are neighbors in the sorted array `A`. Only the pairs across the two arrays can be in the wrong order. So the code checks `aLeft <= bRight` and `bLeft <= aRight`.',
    solution: 'Binary search split',
  },
  {
    question: 'What does `aLeft > bRight` tell us?',
    difficulty: 'Medium',
    answers: [
      '`A` and `B` must be swapped',
      'Too many numbers of `A` are in the left half',
      'Too few numbers of `A` are in the left half',
      '`aLeft` is the median of all the numbers',
    ],
    correct: 1,
    explanation:
      'A number on the left is bigger than a number on the right, so the split is wrong. `aLeft` must move to the right half. So the code takes fewer numbers from `A` with `r = i - 1`.',
    solution: 'Binary search split',
  },
  {
    question: 'Why does the code use minus infinity and infinity?',
    difficulty: 'Medium',
    answers: [
      'A side with no numbers must always pass the checks',
      'The arrays may contain very big or very small numbers',
      'The loop needs a start value for the median',
      'A split with no solution must return a special value',
    ],
    correct: 0,
    explanation:
      'If `i` is 0, `A` gives nothing to the left half. Minus infinity is never bigger than `bRight`, so this side cannot fail the check. It also never wins the `max` against a real number.',
    solution: 'Binary search split',
  },
  {
    question: 'Why must the search run on the shorter array?',
    difficulty: 'Hard',
    answers: [
      'Otherwise the median can be in the array we do not search',
      'Otherwise the numbers in `B` are no longer in sorted order',
      'Otherwise the loop always stops after its first step',
      'Otherwise `j` can be negative or go past the end of `B`',
    ],
    correct: 3,
    explanation:
      'Say `A` has 5 numbers and `B` has 1, so `half` is 3. With `i = 5`, `j` is -2, which makes no sense. If `A` is the shorter one, `j` always fits. The search is also shorter: O(log(min(m, n))).',
    solution: 'Binary search split',
  },
  {
    question: 'You compute `half` as `total / 2` rounded down, without the `+ 1`. Which inputs can now give a wrong result?',
    difficulty: 'Hard',
    answers: ['All inputs', 'Only inputs with one empty array', 'Only inputs with an odd total', 'Only inputs with an even total'],
    correct: 2,
    explanation:
      'With an odd total, the code returns the largest number on the left. So the left half must hold the extra number. For `[1, 2]` and `[3]`, `half` would be 1, and the code would return 1 and not 2. For an even total, the `+ 1` changes nothing.',
    solution: 'Binary search split',
  },
];
