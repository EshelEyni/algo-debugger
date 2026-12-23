import type { QuizQuestion } from '../types/quiz';

export const detectSquares: QuizQuestion[] = [
  {
    question: 'Why do the solutions look for the corner diagonal to the query point?',
    difficulty: 'Easy',
    answers: [
      'The diagonal corner is always added first',
      'The diagonal corner is the closest point',
      'The two corners then fix the whole square',
      'Only the diagonal corner can be repeated',
    ],
    correct: 2,
    explanation:
      'If q is `(qx, qy)` and the diagonal corner is `(x, y)`, the other two corners must be `(x, qy)` and `(qx, y)`. A neighbor corner is not enough, because the square could lie on either side.',
  },
  {
    question: 'Why is `count` faster in "Count map" than in "Point list"?',
    difficulty: 'Easy',
    answers: [
      'It looks up the other two corners in O(1)',
      'It keeps the points sorted by distance',
      'It checks only one possible diagonal corner',
      'It saves the answers of earlier queries',
    ],
    correct: 0,
    explanation:
      'Both solutions try each stored point as the diagonal corner. "Point list" then scans the whole list again, so it needs O(n²). "Count map" does two lookups, so it needs O(n).',
  },
  {
    question: 'These points are stored: `(0, 0)` twice, `(0, 2)` once and `(2, 0)` three times. What does `count((2, 2))` return?',
    difficulty: 'Medium',
    answers: ['1', '3', '6', '5'],
    correct: 2,
    explanation:
      'There is one square shape, with `(0, 0)` as the diagonal corner. We can pick that corner in 2 ways and the others in 1 and 3 ways. So there are 2 · 1 · 3 = 6 choices.',
    solution: 'Count map',
  },
  {
    question: 'The distance check already compares x with y. What does the extra check `x === qx` (`x == qx` in Python) remove?',
    difficulty: 'Medium',
    answers: [
      'Stored points equal to the query point',
      'All stored points above the query point',
      'Squares that were already counted',
      'Points that were added more than once',
    ],
    correct: 0,
    explanation:
      'If `x` equals `qx`, the x distance is 0. The distance check then lets only a y distance of 0 through. That is the query point itself, and it would give a square with no area.',
  },
  {
    question: 'Someone writes `x - qx !== y - qy` without the absolute values. What happens?',
    difficulty: 'Medium',
    answers: [
      'Rectangles are counted as squares too',
      'Every square is counted twice',
      'Only squares above the query point are found',
      'Squares in two of the four directions are missed',
    ],
    correct: 3,
    explanation:
      'The diagonal corner can be up-right, down-left, up-left or down-right of q. For up-left and down-right, the two differences have opposite signs. Without the absolute values, those squares are skipped.',
  },
  {
    question: 'The code adds `a * b`, with no factor for copies of the diagonal corner. Why is this right?',
    difficulty: 'Hard',
    answers: [
      'Copies of the diagonal corner do not count',
      'The outer loop visits each copy separately',
      'The factor is already inside `a`',
      'The list keeps only one copy of each point',
    ],
    correct: 1,
    explanation:
      'The list keeps duplicates. If the diagonal corner was added twice, the loop meets it twice and adds `a * b` each time. "Count map" visits it once, so it must multiply by its count `c`.',
    solution: 'Point list',
  },
  {
    question: 'Follow-up: there are many points, but only a few share an x value. How can you make `count` faster?',
    difficulty: 'Hard',
    answers: [
      'Group points by x and try only those in column `qx`',
      'Sort all points by their distance from the query',
      'Keep one set of points and drop the duplicates',
      'Group points by x and try only the largest column',
    ],
    correct: 0,
    explanation:
      "Each point `(qx, y)` in the query's column gives the side length, the distance from `y` to `qy`. Then we look up the two corners on the left and the two on the right. The time depends on the size of one column, not on all n points.",
  },
];
