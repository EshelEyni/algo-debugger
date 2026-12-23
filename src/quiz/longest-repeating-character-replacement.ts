import type { QuizQuestion } from '../types/quiz';

export const longestRepeatingCharacterReplacement: QuizQuestion[] = [
  {
    question: 'In the solution that tries one letter at a time, what does `other` count?',
    difficulty: 'Easy',
    answers: [
      'Letters in the window that are not `c`',
      'Letters in the window that equal `c`',
      'Different letters in the window',
      'Letters outside the window',
    ],
    correct: 0,
    explanation:
      'The goal is a window made only of `c`. Every other letter must be replaced. So `other` is the number of replacements the window needs, and it may not be more than k.',
    solution: 'One letter at a time',
  },
  {
    question: 'What is the right answer for `s = "ABAB"` and `k = 1`?',
    difficulty: 'Easy',
    answers: ['2', '4', '3', '1'],
    correct: 2,
    explanation:
      'With one replacement, `ABA` becomes `AAA`. The whole string has two `A`s and two `B`s, so it would need two replacements.',
  },
  {
    question: 'How does the second solution know how many replacements a window needs?',
    difficulty: 'Medium',
    answers: [
      'It takes the window length minus the number of distinct letters',
      'It takes the window length minus the highest letter count',
      'It takes the highest letter count minus the lowest one',
      'It counts the places where two neighbors are different',
    ],
    correct: 1,
    explanation:
      'It is cheapest to keep the most frequent letter and replace the rest. In `AABA` the count of `A` is 3, so 4 - 3 = 1 replacement is enough.',
    solution: 'Most frequent count',
  },
  {
    question: 'The first solution tries only the letters that appear in `s`. Why not all 26?',
    difficulty: 'Medium',
    answers: [
      'A letter that is not in `s` would make the loop run forever',
      'The problem allows only letters of `s` as replacements',
      'The set can hold only the letters that repeat in `s`',
      'A letter that is not in `s` can never give a longer window',
    ],
    correct: 3,
    explanation:
      'For a missing letter, every place needs a replacement, so the window has at most k places. A letter from `s` can always do at least as well. The problem itself allows any upper case letter.',
    solution: 'One letter at a time',
  },
  {
    question: 'What makes the second solution faster than the first?',
    difficulty: 'Medium',
    answers: [
      'It makes one pass for all letters, not one pass per letter',
      'It moves `l` back less often than the first solution does',
      'It stops as soon as it has made k replacements',
      'It looks only at the letters that appear more than k times',
    ],
    correct: 0,
    explanation:
      'The first solution slides a window once for each distinct letter, so it takes O(m · n). The second keeps the counts of all letters in one window, so it takes O(n). In both solutions `l` only moves forward.',
  },
  {
    question: '`maxf` is not lowered when the window shrinks, so it can be too high. Why is the result still right?',
    difficulty: 'Hard',
    answers: [
      'The next step of `r` always sets `maxf` to the true value',
      'The `while` loop shrinks the window until `maxf` is true',
      'A `maxf` that is too high only makes the window smaller',
      'A longer window than `best` needs a higher `maxf` anyway',
    ],
    correct: 3,
    explanation:
      'A window that passes the check has at most `maxf + k` letters. When `maxf` was reached, that count was real. To beat `best`, some letter must reach a new, higher count, and then `maxf` is correct again. With a stale `maxf` the window keeps its size, and `best` does not grow.',
    solution: 'Most frequent count',
  },
  {
    question: 'In the second solution, you replace the inner `while` with `if`. What happens?',
    difficulty: 'Hard',
    answers: [
      'The result can be too large, as the window stays invalid',
      'Nothing changes: one step of `l` is always enough',
      'The result can be too small, as `l` falls behind',
      'The time drops from O(n²) to O(n)',
    ],
    correct: 1,
    explanation:
      'Each step of `r` adds one letter, so the window can be over the limit by at most one. Moving `l` once makes it one shorter, and `maxf` stays the same. So the check passes again. The `while` never runs twice in one step of `r`.',
    solution: 'Most frequent count',
  },
];
