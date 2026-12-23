import type { QuizQuestion } from '../types/quiz';

export const gasStation: QuizQuestion[] = [
  {
    question: 'Why does the code return -1 when `total` is below 0?',
    difficulty: 'Easy',
    answers: [
      'The tank was empty at least once during the loop',
      'The full circle costs more gas than all the stations give',
      'The last station has less gas than the drive costs',
      'The first station cannot be the right place to start',
    ],
    correct: 1,
    explanation:
      'Each start uses the same stations and the same roads. So the gas at the end is always `total`. If it is negative, no start can finish the circle. An empty tank on the way only rules out some starts.',
    solution: 'Greedy',
  },
  {
    question: 'What is `% n` for in `(start + k) % n`?',
    difficulty: 'Easy',
    answers: [
      'It stops the drive after `n` stations in total',
      'It skips the stations that failed as a start',
      'It keeps the gas in the tank from going below 0',
      'It goes on from station 0 after the last station',
    ],
    correct: 3,
    explanation:
      'The stations form a circle. With `n = 4` and `start = 3`, the drive visits 3, 0, 1, 2. Without `% n`, the index would go past the end of the array. The condition `k < n` stops the drive.',
    solution: 'Brute force',
  },
  {
    question: 'The tank drops below 0 at station `i`. Why can we skip all starts between `start` and `i`?',
    difficulty: 'Medium',
    answers: [
      'From them, we always run out before we reach `i`',
      'Each of them gives less gas than its road costs',
      'From them, we reach `i` with no more gas than before',
      'Each of them was already tested in an earlier round',
    ],
    correct: 2,
    explanation:
      'From `start`, we came to each of these stations with 0 or more gas. A new start there begins with 0. So it cannot do better at `i`, and it fails there or earlier. A station in between may well give more gas than its road costs.',
    solution: 'Greedy',
  },
  {
    question: 'What does the greedy code return for `gas = [3, 1, 5, 2]` and `cost = [2, 4, 1, 3]`?',
    difficulty: 'Medium',
    answers: ['0', '2', '3', '-1'],
    correct: 1,
    explanation:
      'The differences are 1, -3, 4, -1. At station 1 the tank is -2, so `start` becomes 2. After that the tank is 4, then 3. The total is 1, so the code returns 2.',
    solution: 'Greedy',
  },
  {
    question: 'Why does the code need both `total` and `tank`?',
    difficulty: 'Medium',
    answers: [
      '`tank` is set back to 0, so it loses the earlier loss',
      '`tank` counts only gas, and `total` counts only cost',
      '`total` finds the start, and `tank` finds the last stop',
      '`total` is for the first round, and `tank` for the second',
    ],
    correct: 0,
    explanation:
      'Both add the same differences. But `tank` starts again at each new `start`, so it covers only the current try. `total` covers all stations, and it decides if any start works at all.',
    solution: 'Greedy',
  },
  {
    question: 'The loop ends at the last station. It never drives from there around to `start`. Why is `start` still right when `total` is 0 or more?',
    difficulty: 'Hard',
    answers: [
      'The stations before `start` all give more than they cost',
      'The tank was never below 0 at any station in the loop',
      'The gas saved from `start` on covers the loss before it',
      'The start is always the station that gives the most gas',
    ],
    correct: 2,
    explanation:
      'Each try before `start` ended with a loss. Every shorter part of a failed try kept the tank at 0 or more. So the worst point of the second part of the trip is a point where a whole try ended, just before `start`. There we have used everything, and the tank is `total`, which is 0 or more.',
    solution: 'Greedy',
  },
  {
    question: 'If the tank drops below 0 at the last station, `start` becomes `n`, which is not a station. Why is this never returned?',
    difficulty: 'Hard',
    answers: [
      'Then the code goes back and tests station 0 again',
      'The tank can never drop below 0 at the last station',
      'The last line changes the index `n` back to 0',
      'Then every try lost gas, so `total` is below 0',
    ],
    correct: 3,
    explanation:
      'The tries split the array into blocks, and each block ended below 0. If the last block ends at the last station, the blocks cover all stations. So `total` is a sum of negative numbers, and the code returns -1.',
    solution: 'Greedy',
  },
];
