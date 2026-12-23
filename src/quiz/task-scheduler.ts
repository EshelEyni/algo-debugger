import type { QuizQuestion } from '../types/quiz';

export const taskScheduler: QuizQuestion[] = [
  {
    question: 'Both solutions keep only how often each task appears. Why are the letters themselves not needed?',
    difficulty: 'Easy',
    answers: [
      'The tasks must run in alphabetical order',
      'The letters are already sorted in the input',
      'Every task takes one unit and has the same cooldown',
      'Two different tasks can run in the same unit',
    ],
    correct: 2,
    explanation:
      'We only need the total time. Swapping the names of two tasks does not change it. So `["A", "A", "B"]` and `["B", "B", "A"]` have the same answer.',
  },
  {
    question: 'At the start of a time unit, the heap is empty but the waiting queue is not. What happens in this unit?',
    difficulty: 'Easy',
    answers: ['The CPU is idle', 'The loop ends', 'The front task runs too early', 'The next task runs twice'],
    correct: 0,
    explanation:
      'An empty heap means that every task with copies left is still cooling down. The time goes up by one, but nothing runs. The loop ends only when both the heap and the queue are empty.',
    solution: 'Simulate with a max-heap',
  },
  {
    question: 'Why does the CPU run the task with the most copies left first?',
    difficulty: 'Medium',
    answers: [
      'It has the shortest cooldown, so it is ready again before the others',
      'It needs the most gaps, so leaving it for later can add idle time',
      'It is the only task that is allowed to run right after itself',
      'It empties the heap faster, so each heap operation costs less',
    ],
    correct: 1,
    explanation:
      'Take `["A", "A", "A", "B", "C"]` with `n = 1`. Starting with A gives A B A C A, which is 5 units. If B and C run first, the three A\'s are left alone and need idle units between them.',
    solution: 'Simulate with a max-heap',
  },
  {
    question: 'Why can the waiting tasks sit in a plain queue, and not in a second heap?',
    difficulty: 'Medium',
    answers: [
      'They are sorted by the number of copies left',
      'There is never more than one task waiting',
      'They all become ready in the same time unit',
      'They join in the order in which they become ready',
    ],
    correct: 3,
    explanation:
      'A task that runs at time t gets the ready time t + n. Time only goes up and n is fixed, so each new item is ready later than the ones before it. The front of the queue is always the next one to return.',
    solution: 'Simulate with a max-heap',
  },
  {
    question: 'A appears 4 times, B appears 4 times and C appears once. `n = 2`. What is the answer?',
    difficulty: 'Medium',
    answers: ['9', '10', '11', '12'],
    correct: 2,
    explanation:
      'The most frequent count is 4, so there are 3 blocks of `n + 1 = 3` units. That is 9 units. A and B both have the highest count, so the last part adds 2. The total is 11: A B C A B _ A B _ A B.',
    solution: 'Count the idle slots',
  },
  {
    question: 'Sometimes the block formula gives less than the number of tasks. What must be true then?',
    difficulty: 'Hard',
    answers: [
      'Each task appears once, so there are no gaps at all',
      'The other tasks overfill the gaps, so nothing is idle',
      'One task alone has the highest count, so the last part is 1',
      'n is larger than the number of different tasks',
    ],
    correct: 1,
    explanation:
      'Take two each of A, B and C, with `n = 1`. The formula gives 1 · 2 + 3 = 5, but 6 tasks need 6 units. The blocks can grow longer, and no unit is idle, so the answer is the number of tasks. If each task appears once, the formula already gives the exact number.',
    solution: 'Count the idle slots',
  },
  {
    question: 'You change the ready time from `time + n` to `time + n + 1`. What does `["X", "X", "Y", "Y"]` with `n = 2` return?',
    difficulty: 'Hard',
    answers: ['5', '4', '7', '6'],
    correct: 3,
    explanation:
      'A task returns to the heap at the end of its ready unit and can run in the next one. With `time + n`, the order is X Y _ X Y, which takes 5 units. One unit more makes the cooldown 3: X Y _ _ X Y, which takes 6.',
    solution: 'Simulate with a max-heap',
  },
];
