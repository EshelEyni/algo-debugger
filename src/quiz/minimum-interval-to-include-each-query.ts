import type { QuizQuestion } from '../types/quiz';

export const minimumIntervalToIncludeEachQuery: QuizQuestion[] = [
  {
    question: 'Why is the size `end - start + 1`, and not `end - start`?',
    difficulty: 'Easy',
    answers: [
      'The first index in the array is 0, not 1',
      'Both of the ends count as part of the interval',
      'The size must be larger than the query',
      'A size of -1 must mean "not found"',
    ],
    correct: 1,
    explanation:
      'The interval `[3, 7]` holds 3, 4, 5, 6 and 7, which is 5 numbers. But 7 - 3 is 4. An interval like `[6, 6]` holds one number, so its size is 1.',
  },
  {
    question: 'The code sorts the positions of the queries, and not only their values. Why?',
    difficulty: 'Easy',
    answers: [
      "Each answer must go back to its query's original place",
      'Each query must be answered only one time',
      'Each interval must be matched with one query',
      'Each value may be too large to use as an index',
    ],
    correct: 0,
    explanation:
      'The code answers from the smallest query to the largest. But the result must follow the order of the input. So `k` is the original position, and the answer goes into `res[k]`.',
    solution: 'Sort and heap',
  },
  {
    question: 'You remove `best === -1` (`best == -1` in Python) from the inner check, and keep only `size < best`. What is the result?',
    difficulty: 'Medium',
    answers: [
      'Each answer is the last size found',
      'Each answer is the largest size found',
      'Each answer is -1',
      'Each answer is still right',
    ],
    correct: 2,
    explanation:
      '`best` starts at -1. A size is at least 1, so `size < -1` is never true. `best` never changes. The first check lets the first size in. Another fix is to start with infinity and turn it into -1 at the end.',
    solution: 'Brute force',
  },
  {
    question: 'Why does the code answer the queries from smallest to largest?',
    difficulty: 'Medium',
    answers: [
      'The smallest query always lies in the smallest interval',
      'An interval that ends before `q` can then be dropped for good',
      'The answers can then only get larger with each query',
      'The heap can then give the interval that starts first',
    ],
    correct: 1,
    explanation:
      'If an interval ends before `q`, it also ends before each later query, because those are not smaller. So we never need it again. In another order, a smaller query might still need an interval that we removed.',
    solution: 'Sort and heap',
  },
  {
    question: 'You order the heap by end, not by size. The rest stays the same. What is the answer for `intervals = [[1, 5], [4, 6]]` and `queries = [4]`?',
    difficulty: 'Medium',
    answers: ['3', '2', '-1', '5'],
    correct: 3,
    explanation:
      'Both intervals contain 4. Ordered by end, `[1, 5]` is on top, and its size is 5. The right answer is 3, from `[4, 6]`. The top must be the smallest interval, so the size must come first.',
    solution: 'Sort and heap',
  },
  {
    question: 'The code removes an expired interval only when it is on top of the heap. Why can the others stay?',
    difficulty: 'Hard',
    answers: [
      'They may become valid again for one of the later queries',
      'They are always larger than all of the valid intervals',
      'They are removed when the next interval is pushed',
      'Only the top is read, so they matter only once they get there',
    ],
    correct: 3,
    explanation:
      'The code reads the answer only from the top. An expired interval deeper in the heap does no harm. If it ever gets to the top, the `while` loop removes it first. It can never be valid again, because the queries only grow.',
    solution: 'Sort and heap',
  },
  {
    question: 'There are two `while` loops inside the loop over the queries. Why do they not make the time O(n · q)?',
    difficulty: 'Hard',
    answers: [
      'Each query makes both of the loops run at most once',
      'Each interval is pushed once and popped at most once',
      'The heap never holds more than one interval per query',
      'The sort leaves only the intervals that hold a query',
    ],
    correct: 1,
    explanation:
      'The index `i` only goes up, so all queries together make at most `n` pushes. Nothing can be popped that was not pushed, so there are at most `n` pops. One query may do many steps, but the total stays small.',
    solution: 'Sort and heap',
  },
];
