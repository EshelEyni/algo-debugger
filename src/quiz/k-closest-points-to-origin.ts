import type { QuizQuestion } from '../types/quiz';

export const kClosestPointsToOrigin: QuizQuestion[] = [
  {
    question: 'The distance is √(x² + y²). Why does the code leave out the square root?',
    difficulty: 'Easy',
    answers: [
      'It does not change which point is closer',
      'It would fail for negative coordinates',
      'It would always give a whole number',
      'It would turn the order around',
    ],
    correct: 0,
    explanation:
      'If one distance is bigger, its square is bigger too. So comparing the squares gives the same order. Leaving out the root also saves work and avoids rounding.',
  },
  {
    question: 'What are the time and space of this solution?',
    difficulty: 'Easy',
    answers: ['O(n log n) time, O(n) space', 'O(n log k) time, O(k) space', 'O(k log n) time, O(k) space', 'O(n + k) time, O(1) space'],
    correct: 1,
    explanation:
      'Each of the n points is pushed once. The heap never holds more than k + 1 points, so a push or a pop costs O(log k). Only the heap takes extra space.',
    solution: 'Max-heap of size k',
  },
  {
    question: '`points = [[3, 3], [5, -1], [-2, 4]]` and `k = 2`. Which point is popped?',
    difficulty: 'Medium',
    answers: ['`[3, 3]`', '`[-2, 4]`', 'No point is popped', '`[5, -1]`'],
    correct: 3,
    explanation:
      'The squared distances are 18, 26 and 20. After the third push the heap holds three points, one too many. The top is the farthest point, with 26, so the code pops `[5, -1]`.',
    solution: 'Max-heap of size k',
  },
  {
    question: 'You turn the heap into a min-heap by distance and change nothing else. What does the function return?',
    difficulty: 'Medium',
    answers: ['The k farthest points', 'The k closest points', 'The k points that come last', 'The k points that come first'],
    correct: 0,
    explanation:
      'The code pops the top each time the heap is too big. In a min-heap the top is the closest point. So it throws away the closest points and keeps the farthest ones.',
    solution: 'Max-heap of size k',
  },
  {
    question: 'When does the heap of size k save the most time compared with sorting?',
    difficulty: 'Medium',
    answers: [
      'When k is almost as large as n',
      'When k is much smaller than n',
      'When the points are far from the origin',
      'When many points have the same distance',
    ],
    correct: 1,
    explanation:
      'The heap takes O(n log k), and sorting takes O(n log n). For a million points and `k = 10`, log k is about 3 and log n is about 20. When k is close to n, the two bounds are about the same.',
  },
  {
    question: 'You first compare a new point with the top of a full heap. If the point is not closer, you skip it. What improves?',
    difficulty: 'Hard',
    answers: [
      'The worst-case time drops from O(n log k) to O(n)',
      'The space drops from O(k) to O(1), because fewer points are stored',
      'Many heap operations are skipped, but the worst case stays the same',
      'The result is now sorted from the closest point to the farthest',
    ],
    correct: 2,
    explanation:
      'A far point now costs only one comparison. But the points may come in order from far to close. Then every point is closer than the top, and nothing is skipped. So the worst case is still O(n log k).',
    solution: 'Max-heap of size k',
  },
  {
    question: 'Follow-up: the points arrive in an endless stream, and you may be asked for the k closest at any time. What fits best?',
    difficulty: 'Hard',
    answers: [
      'Sorting, because the order is ready after each new point',
      'Quickselect, because its average time is only O(n)',
      'A max-heap of size k, because it stores only k points',
      'A min-heap of all points, because its top is the closest',
    ],
    correct: 2,
    explanation:
      'The max-heap handles one point at a time and forgets each point that is too far. Its memory stays O(k). The other methods need all the points, and an endless stream never fits in memory.',
  },
];
