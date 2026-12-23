import type { QuizQuestion } from '../types/quiz';

export const subsetsIi: QuizQuestion[] = [
  {
    question: 'How many different subsets does `[1, 2, 2]` have?',
    difficulty: 'Easy',
    answers: ['8', '7', '5', '6'],
    correct: 3,
    explanation:
      'You take the 1 or not: 2 choices. You take zero, one or two 2s: 3 choices. That makes 2 · 3 = 6. Three different numbers would give 8.',
  },
  {
    question: 'The current value is different from the one before it. Which subsets does it extend?',
    difficulty: 'Easy',
    answers: [
      'Only the empty subset',
      'Only the subsets from the last round',
      'All the subsets so far',
      'Only the subsets with one number',
    ],
    correct: 2,
    explanation:
      'A new value is in none of the subsets yet. So adding it to any of them makes a new subset. In the code, `begin` is 0 in this case.',
    solution: 'Extend only the newest subsets',
  },
  {
    question: "The JavaScript code makes a key with `s.join(',')`. What can go wrong with `s.join('')`?",
    difficulty: 'Medium',
    answers: [
      '`[1, 2]` and `[2, 1]` get different keys',
      '`[1, 12]` and `[11, 2]` get the same key',
      '`[]` and `[0]` get the same key',
      '`[1, 2]` and `[1, 2]` get different keys',
    ],
    correct: 1,
    explanation:
      'Both become `112`, so the set would drop one of two different subsets. The comma shows where a number ends: `1,12` is not `11,2`. The empty subset gives an empty key, but `[0]` gives `0`.',
    solution: 'Every subset, then dedupe',
  },
  {
    question: 'The sorted array is `[1, 2, 2]`. Which subsets does the second 2 extend?',
    difficulty: 'Medium',
    answers: ['`[]` and `[1]`', '`[2]` and `[1, 2]`', '`[1]` and `[2]`', 'Only `[1, 2]`'],
    correct: 1,
    explanation:
      'The first 2 added `[2]` and `[1, 2]` in the round before. The second 2 extends just those, to `[2, 2]` and `[1, 2, 2]`. Extending `[]` and `[1]` would make `[2]` and `[1, 2]` again.',
    solution: 'Extend only the newest subsets',
  },
  {
    question: 'What does `added` hold after a round?',
    difficulty: 'Medium',
    answers: [
      'How many subsets the round added',
      'How many subsets there are in total',
      'How often the current value has appeared',
      'The index of the last subset added',
    ],
    correct: 0,
    explanation:
      "A repeated value in the next round needs exactly those subsets. They are the last `added` items of the list, so they start at the list's size minus `added`. This way, nothing has to be searched.",
    solution: 'Extend only the newest subsets',
  },
  {
    question: 'You forget to sort, and the input is `[2, 1, 2]`. What is wrong with the result?',
    difficulty: 'Hard',
    answers: ['`[1, 2]` is missing', '`[2, 2]` is missing', 'The empty subset is in it twice', '`[2]` is in it twice'],
    correct: 3,
    explanation:
      'The value before the last 2 is 1, so the code treats the 2 as new. It extends every subset, also the empty one, and makes `[2]` again. The result has all 8 subsets, not the 6 different ones. No subset is missing, but some are repeated.',
    solution: 'Extend only the newest subsets',
  },
  {
    question: 'The input is the same number n times. How many subsets does each solution build before it returns?',
    difficulty: 'Hard',
    answers: [
      'Both solutions build 2ⁿ, but one drops the copies sooner',
      'The dedupe solution builds n², the other builds n',
      'The dedupe solution builds 2ⁿ, the other builds n + 1',
      'Both solutions build n + 1, because all the numbers are equal',
    ],
    correct: 2,
    explanation:
      'There are only n + 1 different subsets: with 0, 1, 2, up to n copies. The first solution builds all 2ⁿ and then drops the copies. The second one extends a single subset per round. For n = 20 that is about a million against 21.',
  },
];
