import type { QuizQuestion } from '../types/quiz';

export const subsets: QuizQuestion[] = [
  {
    question: 'Why does an array of n unique numbers have 2ⁿ subsets?',
    difficulty: 'Easy',
    answers: [
      'Each number is either in a subset or not',
      'Each number can come first or last',
      'Each subset has another one in reverse order',
      'Each subset is made from two smaller ones',
    ],
    correct: 0,
    explanation:
      'There are two choices per number, and the choices do not depend on each other. For 3 numbers that is 2 · 2 · 2 = 8 subsets. The empty subset is one of them.',
  },
  {
    question: '`nums = [1, 2, 3]`. Which subsets does the last round, for the number 3, add?',
    difficulty: 'Easy',
    answers: ['`[3]`, `[1, 3]`, `[2, 3]`', '`[1, 2, 3]`', '`[3]`, `[1, 3]`, `[2, 3]`, `[1, 2, 3]`', '`[1, 3]`, `[2, 3]`, `[1, 2, 3]`'],
    correct: 2,
    explanation:
      'Before this round the list holds `[]`, `[1]`, `[2]` and `[1, 2]`. The code copies all four and adds 3 to each copy. The empty subset gives `[3]`.',
    solution: 'Grow the list',
  },
  {
    question: 'In the JavaScript code, you delete `size` and loop while `i < res.length`. What happens?',
    difficulty: 'Medium',
    answers: ['The last subset is missing', 'The result is the same', 'The empty subset is missing', 'The loop never ends'],
    correct: 3,
    explanation:
      'Each step of the inner loop pushes one more subset, so `res.length` grows as fast as `i`. The loop would even copy subsets that already have the new number. `size` fixes the end before the loop starts.',
    solution: 'Grow the list',
  },
  {
    question: 'Why does the code record a subset every time it pops an item?',
    difficulty: 'Medium',
    answers: [
      'Only full-length subsets are ever pushed',
      'The item will be pushed again later',
      'Each partial choice is already a valid subset',
      'The empty subset would be recorded twice otherwise',
    ],
    correct: 2,
    explanation:
      'A subset may have any size, so `[1]` is an answer, and so is `[1, 2]`. In a problem like Permutations, a partial result is not an answer yet. There the code waits until the length is n.',
    solution: 'Backtracking (a stack)',
  },
  {
    question: 'A new item gets the start `i + 1`. What goes wrong if the start is always 0?',
    difficulty: 'Medium',
    answers: [
      'The search finds only subsets with one number',
      'The search uses numbers again and never ends',
      'The search stops after the empty subset',
      'The search finds each subset exactly twice',
    ],
    correct: 1,
    explanation:
      'With start 0, an item may add any number again: `[1]`, `[1, 1]`, `[1, 1, 1]` and so on. Nothing stops it. With `i + 1`, only later numbers can follow, so each subset is built once, in one order.',
    solution: 'Backtracking (a stack)',
  },
  {
    question: 'A recursive version keeps one shared list. It appends a number, calls itself, and then removes the number. What must it do when it records a subset?',
    difficulty: 'Hard',
    answers: ['Store a copy of the list', 'Store the list itself', 'Sort the list first', 'Empty the list afterward'],
    correct: 0,
    explanation:
      'The list keeps changing after it is recorded. If the result holds the list itself, all its entries are the same list, which is empty at the end. The code in the app makes a new list for each item, so it has no such problem.',
  },
  {
    question: 'Follow-up: another solution counts a mask from 0 to 2ⁿ - 1. If bit i of the mask is 1, `nums[i]` is in the subset. Which subset does mask 5 stand for?',
    difficulty: 'Hard',
    answers: ['`nums[1]` and `nums[2]`', '`nums[0]` and `nums[1]`', '`nums[0]` and `nums[5]`', '`nums[0]` and `nums[2]`'],
    correct: 3,
    explanation:
      'In binary, 5 is 101. Bits 0 and 2 are 1, because 5 = 1 + 4. Each mask gives a different subset, so the loop makes all 2ⁿ subsets with no duplicates.',
  },
];
