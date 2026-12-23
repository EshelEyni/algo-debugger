import type { QuizQuestion } from '../types/quiz';

export const encodeAndDecodeStrings: QuizQuestion[] = [
  {
    question: 'What does `encode(["Hi", "a"])` return?',
    difficulty: 'Easy',
    answers: ['`"Hi#a#"`', '`"2#Hi1#a"`', '`"2#1#Hia"`', '`"2Hi#1a#"`'],
    correct: 1,
    explanation:
      'Each string becomes its length, a `#`, and then the string. `"Hi"` gives `2#Hi` and `"a"` gives `1#a`. The code joins the parts with nothing between them.',
    solution: 'Encode',
  },
  {
    question: 'Why not just join the strings with a separator, like a comma?',
    difficulty: 'Easy',
    answers: [
      'A string may contain the separator itself',
      'A separator makes the result much longer',
      'Splitting on a separator takes O(n²) time',
      'A separator changes the order of the strings',
    ],
    correct: 0,
    explanation:
      'The strings may hold any character. With a comma, `["a,b"]` and `["a", "b"]` both become `"a,b"`. Decode cannot tell them apart. A length has no such problem.',
  },
  {
    question: 'Why does the code need a `#` after the length? Why not write only the length and the string?',
    difficulty: 'Medium',
    answers: [
      'Decode needs a `#` to know where the string ends',
      'The `#` lets decode count the strings in advance',
      'Without a `#`, an empty string would take no space',
      'Digits in the string could look like part of the length',
    ],
    correct: 3,
    explanation:
      'Take `"12"`. Without a `#` it becomes `"212"`. The length could be 2, 21 or 212. The `#` marks the end of the length. The end of the string comes from the length, not from a `#`.',
    solution: 'Encode',
  },
  {
    question: 'How does the result of `encode` differ for `[]` and `[""]`?',
    difficulty: 'Medium',
    answers: [
      '`[]` gives `""`, and `[""]` gives `"0#"`',
      '`[]` gives `"0#"`, and `[""]` gives `""`',
      'Both give `""`, so decode must guess',
      'Both give `"0#"`, so decode must guess',
    ],
    correct: 0,
    explanation:
      'For `[]` the loop never runs, so the result is `""`. For `[""]` the loop runs once and writes `0#`. Decode then returns `[]` for the first and `[""]` for the second.',
    solution: 'Encode',
  },
  {
    question: 'What does `decode("2#3#1#x")` return?',
    difficulty: 'Medium',
    answers: ['`["3", "x"]`', '`["", "", "x"]`', '`["3#", "x"]`', '`["3#1#x"]`'],
    correct: 2,
    explanation:
      'The first length is 2, so decode takes the next two characters, `3#`. It never checks what they are. Then it reads `1#` and takes `x`. A `#` inside a string does no harm, because decode jumps over the content.',
    solution: 'Decode',
  },
  {
    question: 'One length digit gets damaged on the way. Which strings can decode read wrongly?',
    difficulty: 'Hard',
    answers: [
      'Only the string with the damaged length',
      'That string, and every string after it',
      'That string, and every string before it',
      'None, because decode looks for the next `#`',
    ],
    correct: 1,
    explanation:
      'Decode finds the start of each string from the end of the one before it. One wrong length shifts everything that follows. In `"4#Hello5#World"` decode takes `Hell`, and then tries to read `o5` as a length.',
    solution: 'Decode',
  },
  {
    question: 'Follow-up: you write each length as exactly 4 bytes, with no `#`. What is the trade-off?',
    difficulty: 'Hard',
    answers: [
      'No limit on length, but decode must search for the end',
      'Shorter output for all strings, but decode takes O(m²)',
      'No search for `#`, but the length of a string has a limit',
      'Faster decode, but strings can no longer contain digits',
    ],
    correct: 2,
    explanation:
      'Decode always reads 4 bytes, so it needs no marker and no search. But 4 bytes can hold only numbers up to about 4 billion. Very short strings also get longer: `"a"` takes 5 bytes, not the 3 of `1#a`.',
  },
];
