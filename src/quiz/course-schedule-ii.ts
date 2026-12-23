import type { QuizQuestion } from '../types/quiz';

export const courseScheduleIi: QuizQuestion[] = [
  {
    question: 'What does `state` 1 mean for a course?',
    difficulty: 'Easy',
    answers: [
      'It is done and already in the order',
      'It has exactly one prerequisite left',
      'It is on the current path and not done yet',
      'It was not reached by any search so far',
    ],
    correct: 2,
    explanation:
      'A course gets state 1 when it is pushed, and state 2 when all its prerequisites are done. If the search meets a course with state 1, it has come back to its own path. That is a cycle.',
    solution: 'DFS with a stack',
  },
  {
    question: 'There are 3 courses and `prerequisites = [[1, 0]]`. Which order is not valid?',
    difficulty: 'Easy',
    answers: ['`[1, 0, 2]`', '`[0, 1, 2]`', '`[2, 0, 1]`', '`[0, 2, 1]`'],
    correct: 0,
    explanation:
      'The pair `[1, 0]` means that course 0 must come before course 1. Course 2 has no rule, so it can stand anywhere. This is why several answers are valid.',
  },
  {
    question: 'Why does a course go into `order` only when it leaves the stack?',
    difficulty: 'Medium',
    answers: [
      'By then all the courses that need it are in `order`',
      'Only then does the code know its number',
      'Only then is the rest of the stack empty',
      'By then all its prerequisites are in `order`',
    ],
    correct: 3,
    explanation:
      'The course stays on the stack while its prerequisites are explored. Each of them goes into `order` first. If a course were added when it is pushed, it would come before its prerequisites.',
    solution: 'DFS with a stack',
  },
  {
    question: 'There are 4 courses and `prerequisites = [[1, 0], [2, 3], [3, 2]]`. What does `order` hold just before the `return` line?',
    difficulty: 'Medium',
    answers: ['`[]`', '`[0, 1]`', '`[0]`', '`[0, 1, 2, 3]`'],
    correct: 1,
    explanation:
      'Course 0 starts in the queue and then unlocks course 1. Courses 2 and 3 wait on each other, so they never join. `order` has 2 of the 4 courses, so the function returns `[]`. This is why the length check is needed.',
    solution: "Kahn's algorithm",
  },
  {
    question: 'Follow-up: among all valid orders, you must return the one that is smallest in number order. What do you change?',
    difficulty: 'Medium',
    answers: [
      'Use a min-heap in place of the queue',
      'Sort the final `order` before the return',
      'Sort the prerequisites before the first loop',
      'Use a stack in place of the queue',
    ],
    correct: 0,
    explanation:
      'At each step, any course with indegree 0 may come next. A min-heap always gives the smallest of them. Sorting the final order would break the rules between courses. The time becomes O(E + V log V).',
    solution: "Kahn's algorithm",
  },
  {
    question:
      'You build lists of the courses that each course unlocks, not of its prerequisites. The rest stays the same. What must you add?',
    difficulty: 'Hard',
    answers: ['Sort `order` at the end', 'Start only from course 0', 'Reverse `order` at the end', 'Swap the states 1 and 2'],
    correct: 2,
    explanation:
      'Now a course is done only after all the courses that depend on it. So the dependent courses go into `order` first, and it comes out backwards. The code follows prerequisites instead, so it needs no reverse.',
    solution: 'DFS with a stack',
  },
  {
    question: 'You replace the three states with one `visited` flag, and return `[]` when you meet a visited course. What goes wrong?',
    difficulty: 'Hard',
    answers: [
      'Some inputs with a cycle return an order',
      'Some inputs with no cycle return `[]`',
      'Some courses appear twice in the order',
      'The search never ends when there is a cycle',
    ],
    correct: 1,
    explanation:
      'Take `[[1, 0]]`. The search from course 0 ends and marks it visited. Then course 1 meets course 0, and the code calls it a cycle. You must tell "on the current path" from "already done".',
    solution: 'DFS with a stack',
  },
];
