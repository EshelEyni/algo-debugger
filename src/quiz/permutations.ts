import type { QuizQuestion } from '../types/quiz';

export const permutations: QuizQuestion[] = [
  {
    question: 'How many permutations do 4 different numbers have?',
    difficulty: 'Easy',
    answers: ['16', '24', '12', '10'],
    correct: 1,
    explanation:
      'There are 4 choices for the first place, then 3, then 2, then 1. That is 4 · 3 · 2 · 1 = 24. The number 16 is 2⁴, which counts subsets.',
  },
  {
    question: 'The code inserts 3 into the permutation `[2, 1]`. What does it add to the new list?',
    difficulty: 'Easy',
    answers: ['`[3, 2, 1]`, `[2, 3, 1]`, `[2, 1, 3]`', '`[3, 2, 1]`, `[2, 1, 3]`', '`[2, 3, 1]`', '`[3, 2, 1]`, `[3, 1, 2]`, `[2, 1, 3]`'],
    correct: 0,
    explanation:
      'Two numbers have three gaps: before, between and after. The order of 2 and 1 stays the same. `[3, 1, 2]` comes from the other permutation, `[1, 2]`.',
    solution: 'Insert into every position',
  },
  {
    question: 'Why does each round build a new list, and not add to the list it already has?',
    difficulty: 'Medium',
    answers: [
      'The new list keeps the permutations in sorted order',
      'The new list prevents two equal permutations',
      'The shorter permutations must not stay in the result',
      'The old list is needed again in the next round',
    ],
    correct: 2,
    explanation:
      'After the round for 2, the list should hold only `[2, 1]` and `[1, 2]`. The old entry `[1]` is only a step on the way. In Subsets the old entries are answers too, so there they stay.',
    solution: 'Insert into every position',
  },
  {
    question: 'The Subsets solution loops from a start index. Why does this loop go over all the numbers?',
    difficulty: 'Medium',
    answers: [
      'An earlier number may still come later in the order',
      'A number may be used more than once',
      'The numbers in the input are not sorted',
      'The stack returns the numbers in reverse order',
    ],
    correct: 0,
    explanation:
      'For permutations, the order matters. `[2, 1]` picks the second number first and the first one after it. A start index would never go back to 1, so only `[1, 2]` would be found.',
    solution: 'Backtracking (a stack)',
  },
  {
    question: 'This solution takes O(n² · n!), a factor of n more than the other one. Where does the extra n come from?',
    difficulty: 'Medium',
    answers: [
      'Copying the finished permutation into the result',
      'Popping an item from the end of the stack',
      'Going through the numbers in reverse order',
      'Checking whether a number is already in the partial list',
    ],
    correct: 3,
    explanation:
      'Each partial list tries n numbers, and each check scans the list in O(n). That makes O(n²) per list. An array of flags for the used numbers would answer each check in O(1).',
    solution: 'Backtracking (a stack)',
  },
  {
    question: 'The input breaks the rule and contains a duplicate: `nums = [1, 1, 2]`. What does this solution return?',
    difficulty: 'Hard',
    answers: ['The 3 different permutations', 'An empty list', '6 permutations, with duplicates', 'Only `[1, 2]` and `[2, 1]`'],
    correct: 1,
    explanation:
      'The code compares values, not indexes. After one 1 is used, the other 1 counts as used too. So a partial list never grows beyond 2 numbers, never reaches length 3, and is never recorded.',
    solution: 'Backtracking (a stack)',
  },
  {
    question: 'A recursive version keeps one shared list and an array of used flags. Not counting the answer, what is the tightest bound for its extra space?',
    difficulty: 'Hard',
    answers: ['O(n)', 'O(1)', 'O(n²)', 'O(n!)'],
    correct: 0,
    explanation:
      'The shared list, the flags and the call stack each hold at most n items. The version with a stack copies a list for each waiting item, so it needs more. The answer itself takes O(n · n!) in every version.',
  },
];
