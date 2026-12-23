import type { QuizQuestion } from '../types/quiz';

export const alienDictionary: QuizQuestion[] = [
  {
    question: 'The words `"wrt"` and `"wrf"` are next to each other in the list. What does this tell you?',
    difficulty: 'Easy',
    answers: ['`f` comes before `t`', '`t` comes before `f`', '`r` comes before `t`', '`w` comes before `r`'],
    correct: 1,
    explanation:
      'The words are equal up to the third letter. There, `t` and `f` differ, and `"wrt"` comes first. The order of letters inside one word tells you nothing.',
  },
  {
    question: 'Why does the code stop at the first letter that differs between two words?',
    difficulty: 'Easy',
    answers: [
      'The later letters are always the same',
      'The later letters were already compared',
      'The later letters would only repeat the rule',
      'The later letters did not decide the order',
    ],
    correct: 3,
    explanation:
      'In a dictionary, the first difference decides which word comes first. For `"ab"` and `"ba"`, we learn that `a` comes before `b`. The next two letters, `b` and `a`, would give a false rule and a cycle.',
  },
  {
    question: 'Why does `words = ["abc", "ab"]` give `""`?',
    difficulty: 'Medium',
    answers: [
      'A word cannot come after a longer word that starts with it',
      'The two words give rules that together form a cycle',
      'The two words have no letter that differs, so no rule exists',
      'The letter `c` is in one word only, so its place is not known',
    ],
    correct: 0,
    explanation:
      '`"ab"` is the start of `"abc"`, so it must come first in any alphabet. The list breaks this, so no order works. Having no rule is not a problem: `["ab", "abc"]` is valid and gives an order.',
  },
  {
    question: 'The code compares only words that are next to each other. Why is that enough?',
    difficulty: 'Medium',
    answers: [
      'Words far apart never share any of the same letters',
      'Words far apart always differ in their first letter',
      'If each pair is in order, the whole list is in order',
      'Each letter appears in at least one of these pairs',
    ],
    correct: 2,
    explanation:
      'If word 1 comes before word 2, and word 2 before word 3, then word 1 comes before word 3. So comparing 1 with 3 gives no new rule. This keeps the time at O(C), without a check of every pair of words.',
  },
  {
    question: 'A letter appears in the words, but no rule contains it. What happens to it?',
    difficulty: 'Medium',
    answers: [
      'It is added to the end, after the queue is empty',
      'It is left out, because it has no edges in the graph',
      'It makes the function return `""`, as its place is unknown',
      'It starts in the queue, because its indegree is 0',
    ],
    correct: 3,
    explanation:
      'Each letter of the words becomes a key in `adj`, even with no edges. Its indegree is 0, so it goes into the queue at the start. Any place in the order is fine for it.',
    solution: "Kahn's algorithm",
  },
  {
    question: 'Why is the list of finished letters reversed at the end?',
    difficulty: 'Hard',
    answers: [
      'A letter finishes before the letters that must follow it',
      'A letter finishes after the letters that must follow it',
      'The search starts from the last letter of the alphabet',
      'The stack gives the edges of each letter in reverse',
    ],
    correct: 1,
    explanation:
      'The edges go from a letter to the ones that come later. The search finishes all of those first. For `["z", "o"]`, `o` finishes before `z`, so the list is `o`, `z`, and the answer is `"zo"`.',
    solution: 'Depth first',
  },
  {
    question: 'You store the edges in lists that may hold the same edge twice, not in sets. The rest stays the same. What happens?',
    difficulty: 'Hard',
    answers: [
      'The result is still valid: repeats are added and removed alike',
      'Some letters appear twice, because they reach 0 two times',
      'The code finds a cycle that is not there and returns `""`',
      'Some letters never reach 0, because their indegree is too high',
    ],
    correct: 0,
    explanation:
      'If the edge `a → b` is stored twice, the indegree of `b` starts at 2. When `a` is taken, the loop meets both copies and lowers it twice. It reaches 0 exactly once. A bug appears only if you count repeats in one place but not in the other.',
    solution: "Kahn's algorithm",
  },
];
