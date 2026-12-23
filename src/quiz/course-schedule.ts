import type { QuizQuestion } from '../types/quiz';

export const courseSchedule: QuizQuestion[] = [
  {
    question: 'When is it impossible to finish all the courses?',
    difficulty: 'Easy',
    answers: [
      'When a course has more than one prerequisite',
      'When there are more prerequisites than courses',
      'When some course has no prerequisite at all',
      'When some courses wait on each other in a cycle',
    ],
    correct: 3,
    explanation:
      'With `[0, 1]` and `[1, 0]`, each course must come before the other. Neither can be first. Many prerequisites are fine as long as there is no cycle.',
  },
  {
    question: 'What does `indegree[c]` hold while the loop runs?',
    difficulty: 'Easy',
    answers: [
      'How many prerequisites of `c` are already taken',
      'How many prerequisites of `c` are not taken yet',
      'How many courses have `c` as a prerequisite',
      'How many courses are taken before course `c`',
    ],
    correct: 1,
    explanation:
      'It starts as the number of prerequisites of `c`. Each time one of them is taken, it goes down by 1. At 0, nothing blocks `c`, so it joins the queue.',
    solution: "Kahn's algorithm",
  },
  {
    question: 'How does the check at the end, `taken` against the number of courses, find a cycle?',
    difficulty: 'Medium',
    answers: [
      'Courses on a cycle are counted twice',
      'A cycle keeps the queue from getting empty',
      'Courses on a cycle never reach indegree 0',
      'A cycle gives some course a negative indegree',
    ],
    correct: 2,
    explanation:
      'Each course on a cycle waits for another one on it. So none of them joins the queue, and `taken` stays too small. The queue still gets empty, so the loop always ends.',
    solution: "Kahn's algorithm",
  },
  {
    question: 'You run it with 4 courses and `prerequisites = [[0, 1], [1, 2], [2, 3]]`. How many times does the `while` loop run?',
    difficulty: 'Medium',
    answers: ['`5`', '`4`', '`3`', '`1`'],
    correct: 0,
    explanation:
      'The first pass can take only course 3, because it is checked last. The next passes take 2, then 1, then 0. Then one more pass takes nothing and ends the loop. That makes 5.',
    solution: 'Repeated scan',
  },
  {
    question: 'The space is O(V + E). Which part needs the E?',
    difficulty: 'Medium',
    answers: [
      'The queue of the courses that are ready to take',
      'The lists of the courses that each course unlocks',
      'The array with the indegree of each course',
      'The counter of the courses taken so far',
    ],
    correct: 1,
    explanation:
      'The lists hold one entry for each prerequisite pair, so E in total. The queue and `indegree` hold at most one entry per course, so they need only O(V).',
    solution: "Kahn's algorithm",
  },
  {
    question: 'By mistake, you build every edge the wrong way around, in both the lists and `indegree`. What does the function return?',
    difficulty: 'Hard',
    answers: [
      'Always `false`, because no course has indegree 0',
      'The opposite answer, because each order is reversed',
      'The wrong answer when a course has two prerequisites',
      'The right answer, because the cycles stay the same',
    ],
    correct: 3,
    explanation:
      'Turning all the edges around turns each cycle around too, but it is still a cycle. A graph with no cycle also stays without one. So the yes or no answer does not change. An order of the courses would come out reversed.',
    solution: "Kahn's algorithm",
  },
  {
    question: 'Follow-up: you can take any number of courses in one semester. How do you find the fewest semesters needed?',
    difficulty: 'Hard',
    answers: [
      'Count the courses that start with indegree 0',
      'Take the largest indegree and then add 1 to it',
      'Process the queue in levels and count the levels',
      'Divide the number of courses by the start queue size',
    ],
    correct: 2,
    explanation:
      'All courses in the queue at one moment can be taken together. The courses they unlock go into the next semester. So the number of levels is the answer. It equals the number of courses on the longest chain.',
  },
];
