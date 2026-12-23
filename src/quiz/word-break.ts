import type { QuizQuestion } from '../types/quiz';

export const wordBreak: QuizQuestion[] = [
  {
    question: 'What does `dp[0] = true` stand for?',
    difficulty: 'Easy',
    answers: [
      'The whole string can be split into words',
      'The first word in the list is found in `s`',
      'The empty start of `s` needs no words',
      'The first letter of `s` is in the list',
    ],
    correct: 2,
    explanation:
      '`dp[i]` is about the first `i` letters. With 0 letters there is nothing to split, so it is true. This lets the first word start at index 0.',
  },
  {
    question: 'Why does "Every split point" put the words into a set?',
    difficulty: 'Easy',
    answers: [
      'To check if a piece is a word without scanning the list',
      'To remove the words that do not appear in `s`',
      'To keep the words sorted from short to long',
      'To make sure that each word is used only once',
    ],
    correct: 0,
    explanation:
      'The code checks many pieces of `s`. A set finds a piece by its hash, so the number of words hardly matters. Scanning the list each time would be slower.',
    solution: 'Every split point',
  },
  {
    question: 'There are only two loops. Where does the third n in O(n³) come from?',
    difficulty: 'Medium',
    answers: [
      'The `break` makes the outer loop start again',
      'Building the set of words takes O(n) each time',
      'Cutting out and hashing a piece can take O(n)',
      'Looking in the set checks every word in it',
    ],
    correct: 2,
    explanation:
      '`s[j..i)` can have up to n letters. Copying and hashing it takes time in proportion to its length. The set does not go through all its words. The hash leads almost straight to the right one.',
    solution: 'Every split point',
  },
  {
    question: 'Why is it safe to `break` as soon as `dp[i]` becomes true?',
    difficulty: 'Medium',
    answers: [
      'Later splits would set `dp[i]` back to false',
      'The first split found is always the shortest',
      'Each word may be used only once in a split',
      'We only need to know that one split exists',
    ],
    correct: 3,
    explanation:
      '`dp[i]` is only true or false. One valid split makes it true, and more splits cannot change that. If you had to count the splits, you could not stop early.',
  },
  {
    question: 'A greedy plan always takes the longest word that fits next. For which input does it fail?',
    difficulty: 'Medium',
    answers: [
      '`"abab"` with `["ab", "a", "b"]`',
      '`"abcd"` with `["abc", "ab", "cd"]`',
      '`"abcd"` with `["abcd", "ab", "c"]`',
      '`"aaaa"` with `["aa", "a"]`',
    ],
    correct: 1,
    explanation:
      'The plan takes `"abc"`, and then `"d"` is not a word. But `"ab"` + `"cd"` works. The DP does not have this problem, because it keeps every position that can be reached.',
  },
  {
    question: 'When does "Every word" have the clearest advantage over "Every split point"?',
    difficulty: 'Hard',
    answers: [
      'When `s` is a single word from the list',
      'When `s` is long and there are few, short words',
      'When `s` has no repeated letters',
      'When `s` is short and there are many, long words',
    ],
    correct: 1,
    explanation:
      '"Every word" tries each word at each position, so it takes O(n · words · word length). With a long `s` and a few short words, that is close to O(n). "Every split point" may still try up to n places to split at each position.',
  },
  {
    question: 'Follow-up: return every way to split `s`, not just true or false. What happens to the time?',
    difficulty: 'Hard',
    answers: [
      'It becomes O(n² · words), because each word is tried twice',
      'It becomes O(n⁴), because each split must be copied once',
      'It can become exponential, because there can be that many splits',
      'It stays O(n³), because `dp` still has only n + 1 entries',
    ],
    correct: 2,
    explanation:
      'Take `"aaaa…"` with the words `"a"` and `"aa"`. The number of splits grows like the Fibonacci numbers. The code must write out each one, so no method can avoid this in the worst case.',
  },
];
