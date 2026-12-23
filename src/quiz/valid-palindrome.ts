import type { QuizQuestion } from '../types/quiz';

export const validPalindrome: QuizQuestion[] = [
  {
    question: 'The reverse solution cleans the string, reverses it, and compares. What is its total time?',
    difficulty: 'Easy',
    answers: ['O(n²)', 'O(n log n)', 'O(n)', 'O(1)'],
    correct: 2,
    explanation:
      'Each of the three steps reads the characters once, so each is O(n). The steps run one after the other. Three times O(n) is still O(n).',
    solution: 'Reverse',
  },
  {
    question: 'What is the main advantage of two pointers over the reverse solution?',
    difficulty: 'Easy',
    answers: [
      'It needs no copy of the string',
      'It has a lower time complexity',
      'It does not need to skip spaces',
      'It works for upper case letters',
    ],
    correct: 0,
    explanation:
      'The reverse solution builds a clean copy and a reversed copy, so it uses O(n) space. Two pointers read the original string and use O(1) space. Both take O(n) time in the worst case.',
  },
  {
    question: 'What do both solutions return for `s = "0P"`?',
    difficulty: 'Medium',
    answers: [
      '`true`, because only one letter is left after cleaning',
      '`false`, because `0` and `p` are both kept and differ',
      '`true`, because digits are skipped like punctuation',
      '`false`, because a palindrome needs an odd length',
    ],
    correct: 1,
    explanation:
      'Digits count, just like letters. So the clean string is `"0p"`, and its reverse is `"p0"`. They differ. If you wrongly skip digits, only `p` is left, and you get `true`.',
  },
  {
    question: 'You change the outer loop from `l < r` to `l <= r`. What happens?',
    difficulty: 'Medium',
    answers: [
      'The middle character may be compared with itself',
      'Strings of odd length now give the wrong result',
      'The pointers can run past the ends of the string',
      'The empty string now gives the wrong result',
    ],
    correct: 0,
    explanation:
      'When l and r meet, the code compares one character with itself. They are always equal, so the result does not change. It is just one extra step. For the empty string r is -1, so the loop never runs.',
    solution: 'Two pointers',
  },
  {
    question: 'Why do the inner loops also check `l < r`?',
    difficulty: 'Medium',
    answers: [
      'The two pointers could swap places and miss a mismatch',
      'The loops would stop at the first space in the string',
      'A string of only punctuation would push `l` past the end',
      'The middle character has to be compared exactly twice',
    ],
    correct: 2,
    explanation:
      'Take `".,"`. Without the check, `l` finds no letter or digit and leaves the string. Reading `s[l]` there then causes an error. With the check, `l` stops at `r`, and the function returns `true`.',
    solution: 'Two pointers',
  },
  {
    question: 'You replace the two inner `while` loops with `if`. Which string now gives the wrong result?',
    difficulty: 'Hard',
    answers: ['`"a,b,a"`', '`"abba"`', '`"a,a"`', '`"ab,,a"`'],
    correct: 3,
    explanation:
      'An `if` skips only one character. In `"ab,,a"`, `l` stops at `b`. `r` skips one comma and lands on the other. The code compares `b` with `,` and returns `false`. The right result is `true`, because the clean string is `"aba"`.',
    solution: 'Two pointers',
  },
  {
    question: 'Follow-up: you may delete at most one letter to make a palindrome. What do you do at the first mismatch?',
    difficulty: 'Hard',
    answers: [
      'Always skip the left letter, then go on as before',
      'Skip the left or the right letter, and check both cases',
      'Skip both letters, then go on as before',
      'Return `false`, because one mismatch is too many',
    ],
    correct: 1,
    explanation:
      'You cannot know which letter is the extra one. So test the rest without `s[l]`, and the rest without `s[r]`. One of them must be a palindrome. Each test is O(n) and runs once, so the total stays O(n). Skipping both would delete two letters.',
    solution: 'Two pointers',
  },
];
