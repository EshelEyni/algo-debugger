import type { QuizQuestion } from '../types/quiz';

export const linkedListCycle: QuizQuestion[] = [
  {
    question: 'Why does the set store the nodes and not their values?',
    difficulty: 'Easy',
    answers: [
      'A node takes less memory than its value',
      'A set cannot store numbers that are negative',
      'Two different nodes can have the same value',
      'The values change while the code walks the list',
    ],
    correct: 2,
    explanation:
      'The list 1 → 2 → 1 → null has no cycle, but the value 1 comes twice. A set of values would return `true` by mistake. Only the same node twice means a cycle.',
    solution: 'Hash set',
  },
  {
    question: 'What does the fast and slow solution improve over the hash set?',
    difficulty: 'Easy',
    answers: [
      'It uses O(log n) time, not O(n)',
      'It visits each node only once',
      'It also works for an empty list',
      'It uses O(1) space, not O(n)',
    ],
    correct: 3,
    explanation:
      'The hash set may store every node. Fast and slow needs only two pointers. Both take O(n) time, and both handle an empty list.',
  },
  {
    question: 'Why does the loop check both `fast` and `fast.next`?',
    difficulty: 'Medium',
    answers: [
      '`fast` could move past `slow` without the check',
      '`fast` can enter the cycle only from the last node',
      '`fast` moves two nodes, so both must exist',
      '`fast` and `slow` each need their own check',
    ],
    correct: 2,
    explanation:
      'The code reads `fast.next.next`. If `fast` or `fast.next` is null, that read fails. In a list without a cycle, `fast` lands on null or on the last node. `slow` only visits nodes that `fast` has already passed.',
    solution: 'Fast and slow',
  },
  {
    question: 'Both pointers are in the cycle. Why can `fast` not jump over `slow` forever?',
    difficulty: 'Medium',
    answers: [
      'The gap between them gets smaller by exactly 1 each step',
      '`slow` stops moving when it has gone around once',
      'The gap between them is cut in half at each step',
      '`fast` checks both nodes that it passes in each step',
    ],
    correct: 0,
    explanation:
      '`fast` moves 2 and `slow` moves 1, so `fast` gets one node closer each step. A gap of 3 becomes 2, then 1, then 0. It cannot skip 0, so they must meet.',
    solution: 'Fast and slow',
  },
  {
    question: 'You move the check `slow` equals `fast` to the top of the loop, before the two moves. What happens?',
    difficulty: 'Medium',
    answers: [
      'A cycle that goes back to the head is missed',
      'Any list with a cycle now runs forever',
      'The results stay the same, one step later',
      'Any list with two or more nodes returns `true`',
    ],
    correct: 3,
    explanation:
      'Both pointers start at `head`, so they are equal before the first move. The check would find a match at once, even in 1 → 2 → null. So the code must move first and then compare.',
    solution: 'Fast and slow',
  },
  {
    question: 'The list is 1 → 2 → 3 → 4, and the last node points back to the head. After how many steps do `slow` and `fast` meet?',
    difficulty: 'Hard',
    answers: ['8', '4', '2', '3'],
    correct: 1,
    explanation: '`slow` goes 2, 3, 4, 1. `fast` goes 3, 1, 3, 1. They are on the same node for the first time after step 4, at node 1.',
    solution: 'Fast and slow',
  },
  {
    question: 'Follow-up: you must return the node where the cycle starts. What do you do after the pointers meet?',
    difficulty: 'Hard',
    answers: [
      'Put both pointers at `head`, and run the same loop again',
      'Put one pointer at `head`, then move both one node at a time',
      'Keep `slow` there, and move `fast` until they meet again',
      'Return the node where they meet, because it is the start',
    ],
    correct: 1,
    explanation:
      'The distance from `head` to the start equals the distance from the meeting node to the start, plus maybe some full rounds. So the two pointers meet at the start. The first meeting node is often a different node inside the cycle.',
    solution: 'Fast and slow',
  },
];
