import type { QuizQuestion } from '../types/quiz';

export const dailyTemperatures: QuizQuestion[] = [
  {
    question: 'Why does the code fill `res` with zeros at the start?',
    difficulty: 'Easy',
    answers: [
      'A day with no warmer day after it must end as 0',
      'Each answer is counted up from 0, one day at a time',
      'A zero tells the loop to skip that day',
      'The first day always has the answer 0',
    ],
    correct: 0,
    explanation:
      'The code writes to `res` only when it finds a warmer day. A day that never gets one, like the last day, keeps its 0, and that is the answer the problem asks for.',
  },
  {
    question: 'What does the stack hold?',
    difficulty: 'Easy',
    answers: [
      'The number of days that each day has to wait',
      'Temperatures of days that have their answer',
      'Indexes of the warmest days found so far',
      'Indexes of days still waiting for a warmer day',
    ],
    correct: 3,
    explanation:
      'A day goes on the stack when we reach it. It leaves when a warmer day comes. We store the index because the answer is a distance, `i - j`, and the index also gives us the temperature.',
    solution: 'Monotonic stack',
  },
  {
    question: 'For which input does the brute force do the most work?',
    difficulty: 'Medium',
    answers: [
      'The temperature falls every day',
      'The temperature goes up and down in turn',
      'The temperature rises every day',
      'The temperature rises, and then falls',
    ],
    correct: 0,
    explanation:
      'When every day is cooler than the last, no day finds a warmer one. So each day scans to the end, which is about n²/2 steps. When the temperature rises, each scan stops after one step.',
    solution: 'Brute force',
  },
  {
    question: 'There is a `while` loop inside the `for` loop. Why is the time still O(n)?',
    difficulty: 'Medium',
    answers: [
      'Each new day pops at most one older day',
      'The `while` loop cuts the stack in half each time',
      'Each day is pushed once and popped at most once',
      'The stack never holds more than a few days',
    ],
    correct: 2,
    explanation:
      'One day can cause many pops. But n days give only n pushes, so there are at most n pops in the whole run. The total work is O(n).',
    solution: 'Monotonic stack',
  },
  {
    question: 'For `[30, 38, 30, 36, 35, 40, 28]`, how many days get their answer when the loop reaches 40?',
    difficulty: 'Medium',
    answers: ['1', '5', '2', '3'],
    correct: 3,
    explanation:
      'Before 40, the stack holds the days with 38, 36 and 35. All three are cooler than 40, so all three are popped. The two days with 30 already got their answers from 38 and 36.',
    solution: 'Monotonic stack',
  },
  {
    question: 'The `while` loop stops at the first day on the stack that is not cooler than today. Why can it ignore the days below?',
    difficulty: 'Hard',
    answers: [
      'They already have their final answers',
      'They are at least as warm as that day',
      'They come later in the array than today',
      'They are cooler, so today cannot help them',
    ],
    correct: 1,
    explanation:
      'The temperatures on the stack never rise from bottom to top. If today is not warmer than the top day, it is not warmer than any day below it. Those days keep waiting.',
    solution: 'Monotonic stack',
  },
  {
    question: 'You change `>` to `>=` in the `while` condition. What does the code return for `[70, 70, 75]`?',
    difficulty: 'Hard',
    answers: ['`[0, 1, 0]`', '`[2, 2, 0]`', '`[1, 1, 0]`', '`[2, 1, 0]`'],
    correct: 2,
    explanation:
      'Now the second 70 pops the first 70, and the first day gets the answer 1. That is wrong, because an equal day is not warmer. The right result is `[2, 1, 0]`.',
    solution: 'Monotonic stack',
  },
];
