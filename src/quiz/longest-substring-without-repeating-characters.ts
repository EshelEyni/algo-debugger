import type { QuizQuestion } from '../types/quiz';

export const longestSubstringWithoutRepeatingCharacters: QuizQuestion[] = [
  {
    question: 'What does `charSet` hold in the sliding window solution?',
    difficulty: 'Easy',
    answers: [
      'The characters in the current window',
      'All the characters seen so far in `s`',
      'The characters that appear more than once',
      'The characters of the best window so far',
    ],
    correct: 0,
    explanation:
      'The code adds `s[r]` when the window grows and removes `s[l]` when it shrinks. So the set always matches the window. It can then tell if `s[r]` would be a repeat.',
    solution: 'Sliding window',
  },
  {
    question: 'The brute force solution stops growing a substring at the first repeat. Why is that correct?',
    difficulty: 'Easy',
    answers: [
      'The next characters were all checked before',
      'The rest of the string has only repeats',
      'Any longer substring from there has the same repeat',
      'A longer substring would not fit in the set',
    ],
    correct: 2,
    explanation:
      'A longer substring with the same start contains the shorter one. So it contains the repeat too. The code can move on to the next start.',
    solution: 'Brute force',
  },
  {
    question: 'Why does the sliding window solution remove characters with a `while` and not with an `if`?',
    difficulty: 'Medium',
    answers: [
      'The set may hold several copies of the same character',
      'The window may contain several different repeats at once',
      'The right pointer may have moved by more than one place',
      'The repeated character may not be the first in the window',
    ],
    correct: 3,
    explanation:
      'Take `"abcb"`. When the second `b` comes, the window is `abc`. The code must remove `a` and then `b`. An `if` would remove only `a`, and the window would still hold two `b`s. The set itself never holds copies.',
    solution: 'Sliding window',
  },
  {
    question: 'The `while` loop sits inside the `for` loop. Why is the sliding window solution still O(n)?',
    difficulty: 'Medium',
    answers: [
      '`l` moves at most once for each step of `r`',
      '`l` only moves forward, so it moves at most n times',
      'The `while` loop runs only when `best` grows',
      'The `while` loop runs at most 26 times in total',
    ],
    correct: 1,
    explanation:
      'In one step of `r`, `l` may move many places. But `l` never goes back, so all its moves together are at most n. Each character enters the window once and leaves at most once.',
    solution: 'Sliding window',
  },
  {
    question: 'The brute force solution has two loops over `s`. Why is it O(n · m), with m distinct characters?',
    difficulty: 'Medium',
    answers: [
      'The outer loop starts only once for each distinct character',
      'The set needs O(m) time to look up a single character',
      'The inner loop skips the characters that it saw before',
      'The inner loop must hit a repeat after at most m characters',
    ],
    correct: 3,
    explanation:
      'A substring without repeats can hold at most m characters. So the inner loop stops after at most m + 1 steps. The outer loop runs n times. If all characters are different, m is n, and the time is O(n²).',
    solution: 'Brute force',
  },
  {
    question: 'On a repeat, someone clears the whole set and starts a new window at `r`. Which string gives a wrong length?',
    difficulty: 'Hard',
    answers: ['`"abcabc"`', '`"dvdf"`', '`"xxxx"`', '`"abcd"`'],
    correct: 1,
    explanation:
      'At the second `d`, the new window starts at that `d` and drops the `v`. It then finds only `df`, so the result is 2. The right answer is 3, for `vdf`. The code must keep the part after the first `d`.',
    solution: 'Sliding window',
  },
  {
    question: 'Follow-up: a Map stores the last index of each character, so `l` can jump. Why must the code use `l = max(l, last + 1)`?',
    difficulty: 'Hard',
    answers: [
      'The last index may be 0, so the code would read it as false',
      'The last index may lie after `r`, so `l` would pass `r`',
      'The last index may lie before the window, so `l` would go back',
      'The last index may be the same as `l`, so `l` would not move',
    ],
    correct: 2,
    explanation:
      'Take `"abba"`. At the last `a`, `l` is already 2, but the last `a` was at index 0. Without `max`, `l` would go back to 1. The window would be `bba`, with length 3. The right answer is 2.',
  },
];
