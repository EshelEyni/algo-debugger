import type { QuizQuestion } from '../types/quiz';

export const minimumWindowSubstring: QuizQuestion[] = [
  {
    question: 'What does `formed` count?',
    difficulty: 'Easy',
    answers: [
      'All the characters in the window that also appear in `t`',
      'Windows found so far that contain every character of `t`',
      'Characters of `t` that are still missing from the window',
      'Distinct characters of `t` that the window has enough of',
    ],
    correct: 3,
    explanation:
      '`formed` goes up when a character reaches the count that `t` needs. For `t = "AAB"` it goes up at the second `A` and at the first `B`. When it equals the number of distinct characters, the window covers `t`.',
  },
  {
    question: 'The brute force solution stops at the first window from `i` that covers `t`. Why?',
    difficulty: 'Easy',
    answers: [
      'A window with a later start cannot be any shorter',
      'The first window that covers `t` is the best of all',
      'A longer window with the same start cannot be better',
      'The counts in `have` are too high to be used again',
    ],
    correct: 2,
    explanation:
      'The goal is the shortest window. If you go on from the same start, the window only gets longer. A later start can still give a shorter window, so the outer loop goes on.',
    solution: 'Brute force',
  },
  {
    question: 'What do the solutions return for `s = "abc"` and `t = "aa"`?',
    difficulty: 'Medium',
    answers: [
      '`""`, because `s` has only one `a`',
      '`"a"`, because `a` is the only letter needed',
      '`"abc"`, because `s` is longer than `t`',
      '`"ab"`, because the window needs two letters',
    ],
    correct: 0,
    explanation:
      'Duplicates in `t` count. The window needs two `a`s, and `s` has only one. So `formed` never reaches 1, and the result stays empty. This is why the code compares counts and not just sets of letters.',
  },
  {
    question: 'Why do the two pointers of the sliding window take only O(n) steps, for n = `s.length`?',
    difficulty: 'Medium',
    answers: [
      'The left pointer moves at most once per step of `r`',
      'The left pointer moves only over letters of `t`',
      'Each window is at most as long as the string `t`',
      'Each pointer moves only forward, at most n times',
    ],
    correct: 3,
    explanation:
      '`r` visits each index once. `l` may move many places in one step, but it never goes back. So both together make at most 2n moves. The brute force solution instead starts again for every `i`.',
    solution: 'Sliding window',
  },
  {
    question: 'The sliding window runs on `s = "AAB"` and `t = "AB"`. How many times does it assign a new value to `res` inside the loop?',
    difficulty: 'Medium',
    answers: ['2', '1', '3', '0'],
    correct: 0,
    explanation:
      'At `B` the window `AAB` covers `t`, so it is saved. Removing the first `A` still leaves one `A`, so `AB` is saved too. Removing the next `A` drops its count to 0, `formed` goes down, and the loop stops.',
    solution: 'Sliding window',
  },
  {
    question:
      'For a letter of `t`, the code raises `formed` only when `have` reaches exactly the count in `need`. What if it did so each time the count is at least that high?',
    difficulty: 'Hard',
    answers: [
      'The window would need more letters than `t` has',
      'Extra copies of one letter could hide a missing letter',
      'Letters that are not in `t` would stop the loop',
      'The window would never shrink from the left',
    ],
    correct: 1,
    explanation:
      'Take `t = "ab"` and `s = "aab"`. The first `a` raises `formed` to 1, and the second raises it to 2. Now the code thinks that `aa` covers `t`, but there is no `b`. With an exact match, each letter raises `formed` only when it reaches its goal.',
  },
  {
    question: 'The Python code does `res = s[l:r + 1]` for each shorter window. What is the concern for a very long `s`, and the fix?',
    difficulty: 'Hard',
    answers: [
      'Each slice changes `s`, so work on a copy of `s`',
      'Each slice counts letters again, so store `have` with it',
      'Each slice copies text, so save only the start and length',
      'Each slice stays in memory, so delete the old ones by hand',
    ],
    correct: 2,
    explanation:
      'A Python slice copies its characters. If the window shrinks one step at a time from n letters, the copies add up to O(n²). Save the start and the length, and cut the string once at the end. Python frees the old slices by itself.',
    solution: 'Sliding window',
  },
];
