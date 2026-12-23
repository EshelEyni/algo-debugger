import type { QuizQuestion } from '../types/quiz';

export const carFleet: QuizQuestion[] = [
  {
    question: 'What does `time` mean for each car?',
    difficulty: 'Easy',
    answers: [
      'How long it arrives after the car ahead of it',
      'How long it needs to reach the target if nothing blocks it',
      'How long its whole fleet needs to reach the target',
      'How long it needs to catch up with the car ahead of it',
    ],
    correct: 1,
    explanation:
      "`(target - p) / s` is the distance left divided by the car's own speed. It ignores the other cars. The code then compares these times to find out who gets blocked.",
  },
  {
    question: 'Which step makes the time O(n log n)?',
    difficulty: 'Easy',
    answers: [
      'Sorting the cars by position',
      'Pairing each position with its speed',
      'Computing the arrival times',
      'Comparing each time with the fleet ahead',
    ],
    correct: 0,
    explanation: 'The other steps handle each car once, so they cost O(n) in total. Sorting costs O(n log n), and the larger part decides.',
  },
  {
    question: 'Why does the code handle the car closest to the target first?',
    difficulty: 'Medium',
    answers: [
      'The closest car always has the shortest time',
      'A fleet always starts with the fastest car',
      'The closest car is always the slowest one',
      'A car can only be blocked by cars ahead of it',
    ],
    correct: 3,
    explanation:
      'When we reach a car, everything that can slow it down is already known. The closest car can still be slow: 1 km at speed 1 takes 1 hour, but 4 km at speed 8 takes only half an hour on an empty road.',
  },
  {
    question: 'This solution has no stack. Why is its space still O(n)?',
    difficulty: 'Medium',
    answers: [
      '`time` is stored for each car until the end',
      '`fleets` keeps the cars of each fleet',
      'It still builds a list of position and speed pairs',
      '`slowest` keeps one time for each fleet',
    ],
    correct: 2,
    explanation:
      '`slowest`, `fleets` and `time` are single numbers. But the code must sort the cars and keep each speed with its position. The list of pairs has n items.',
    solution: 'Count fleets',
  },
  {
    question: "Car B has joined the slower car A ahead of it. Next comes car C, behind B. Which time does the code compare with C's time?",
    difficulty: 'Medium',
    answers: ['The time of the faster of the two', 'The average of A and B', 'The time of B', 'The time of A'],
    correct: 3,
    explanation:
      "B now drives as slowly as A, so A's time is the time of the whole fleet. The code drops B's time. The stack version pops it, and the other version never saves it.",
  },
  {
    question: 'The sorted cars have the times 3, 3, 4.5 and 10. What does the code return if you change `<=` to `<`?',
    difficulty: 'Hard',
    answers: ['4', '1', '2', '3'],
    correct: 0,
    explanation:
      'The second car has the same time as the first, so they meet exactly at the target. That counts as one fleet. With `<`, the equal time stays on the stack and the code counts 4 fleets. The right answer is 3.',
    solution: 'Stack',
  },
  {
    question: 'Why can the variable `slowest` replace the whole stack?',
    difficulty: 'Hard',
    answers: [
      'The arrival times are sorted before the loop starts',
      'The stack code uses only its top and its final size',
      'The stack never holds more than one time',
      'All the cars join one fleet in the end',
    ],
    correct: 1,
    explanation:
      'Older times on the stack are never read again. So one variable for the top and one counter for the size are enough. The stack can hold many times: one for each fleet.',
  },
];
