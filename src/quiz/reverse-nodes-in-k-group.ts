import type { QuizQuestion } from '../types/quiz';

export const reverseNodesInKGroup: QuizQuestion[] = [
  {
    question: 'The list is `1 → 2 → 3 → 4 → 5 → 6 → 7` and `k = 3`. What is the result?',
    difficulty: 'Easy',
    answers: ['`7 → 6 → 5 → 4 → 3 → 2 → 1`', '`3 → 2 → 1 → 4 → 5 → 6 → 7`', '`3 → 2 → 1 → 6 → 5 → 4 → 7`', '`1 → 4 → 3 → 2 → 7 → 6 → 5`'],
    correct: 2,
    explanation:
      'The groups are 1–3 and 4–6. Each is reversed on its own. Node 7 is a group shorter than k, so it stays as it is. Groups are counted from the head, not from the end.',
  },
  {
    question: 'What do you gain with the in-place solution over the array solution?',
    difficulty: 'Easy',
    answers: [
      'O(n) time instead of O(n²)',
      'O(n) time instead of O(n log n)',
      'O(k) extra space instead of O(n)',
      'O(1) extra space instead of O(n)',
    ],
    correct: 3,
    explanation: 'Both solutions take O(n) time. The array holds every node. The in-place solution keeps only a few pointers, whatever k is.',
  },
  {
    question: "The list is `1 → 2 → 3 → 4` and `k = 2`. What happens if you remove the line that sets the last node's `next` to null?",
    difficulty: 'Medium',
    answers: [
      'The list ends in a cycle between 2 and 1',
      'The list ends in a cycle between 4 and 3',
      'Nothing, the last node already ends the list',
      'The list loses node 3 at the end',
    ],
    correct: 1,
    explanation: 'The new order is 2, 1, 4, 3, so 4 now points to 3. But 3 still has its old link to 4. A walk over the list would never end.',
    solution: 'Array of nodes',
  },
  {
    question: 'When the in-place solution reverses a group, `prev` starts at the node after the group, not at null. Why?',
    difficulty: 'Medium',
    answers: [
      'The reversal loop needs it to know when to stop',
      "The group's new last node must link to the rest",
      "The group's new first node must link to the rest",
      'The node after the group must be reversed too',
    ],
    correct: 1,
    explanation:
      "The first node to be turned around becomes the last node of the group. It gets `prev` as its `next`. If `prev` were null, the list would be cut after the group. The loop stops by comparing `curr` with the next group's first node, whatever `prev` is.",
    solution: 'In place',
  },
  {
    question: 'What is the dummy node for in the in-place solution?',
    difficulty: 'Medium',
    answers: [
      'It marks the end of the reversed part',
      'It fills up a last group shorter than k',
      'It holds a node while two links are swapped',
      'It gives the first group a node before it',
    ],
    correct: 3,
    explanation:
      "After each reversal, the node before the group must point to the group's new first node. The first group has no such node, so the dummy takes that role. At the end, `dummy.next` is the new head.",
    solution: 'In place',
  },
  {
    question: "After a group, `groupPrev` (`group_prev` in Python) moves to the group's old first node. What if it moved to `kth` instead?",
    difficulty: 'Hard',
    answers: [
      'The next group would include nodes that are already done',
      'Nothing would change, as both are the last node of the group',
      'The next group would be skipped and stay in its old order',
      'The loop would stop after the first group',
    ],
    correct: 0,
    explanation:
      'After the reversal, `kth` is the first node of the group. For `1 → 2 → 3 → 4 → 5 → 6` and `k = 3`, the next group would be 2, 1, 4, not 4, 5, 6. The old first node is now the last one, so the next group starts right after it.',
    solution: 'In place',
  },
  {
    question: 'The in-place solution has loops inside a loop. Why is its time still O(n)?',
    difficulty: 'Hard',
    answers: [
      '`k` is a fixed number, so each inner loop counts as O(1)',
      'The outer loop runs only log n times, as the groups get bigger',
      'Each node is walked about twice: to find `kth` and to reverse',
      'The inner loops do real work only for the first group',
    ],
    correct: 2,
    explanation:
      'There are about n/k groups, and each one costs about 2k steps. That gives about 2n steps. `k` is an input and can be as big as n, so you cannot call it a constant.',
    solution: 'In place',
  },
];
