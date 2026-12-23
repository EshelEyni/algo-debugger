import type { QuizQuestion } from '../types/quiz';

export const binaryTreeRightSideView: QuizQuestion[] = [
  {
    question: 'Why is it not enough to follow the right children down from the root?',
    difficulty: 'Easy',
    answers: [
      'A deeper level may exist only on the left side',
      'The right child may have a smaller value',
      'The root itself is not part of the view',
      'The right children may be on the same level',
    ],
    correct: 0,
    explanation:
      'In the tree `[1, 2, 3, 4]`, node 4 is under node 2 on the left. No node on its level is to the right of it, so you can see it. The right path would stop at 3.',
  },
  {
    question: 'How many values does the result have?',
    difficulty: 'Easy',
    answers: [
      'One for each leaf of the tree',
      'One for each right child',
      'One for each node on the longest right path',
      'One for each level of the tree',
    ],
    correct: 3,
    explanation: 'From the right, you see exactly one node on each level: the rightmost one. So the length of the result is the height of the tree.',
  },
  {
    question: 'You change the queue solution so that it adds the right child before the left one. Which node of a round must it save now?',
    difficulty: 'Medium',
    answers: ['The last one, at `i = size - 1`', 'The first one, at `i = 0`', 'The second one, at `i = 1`', 'Each one with no right child'],
    correct: 1,
    explanation:
      'Every level now comes out from right to left. So the rightmost node is the first one of the round. The last one would give the view from the left.',
    solution: 'Queue, one level at a time',
  },
  {
    question: 'In the stack solution, you push the right child first and the left child after it. What does the code return now?',
    difficulty: 'Medium',
    answers: [
      'The same view from the right side',
      'The same values from bottom to top',
      'The view from the left side',
      'Every value in the tree',
    ],
    correct: 2,
    explanation:
      'The left child is now on top, so it is popped first. The first node reached at each depth is then the leftmost one. The code still saves only one node per depth.',
    solution: 'Stack, right side first',
  },
  {
    question: 'The tree is perfect and has about a million nodes. What is a good reason to choose the stack solution?',
    difficulty: 'Medium',
    answers: [
      'It visits only the right half of the tree',
      'It takes O(log n) time instead of O(n)',
      'It keeps about 20 nodes waiting, not about 500,000',
      'It can stop as soon as it reaches the first leaf',
    ],
    correct: 2,
    explanation:
      'The last level of this tree has about 500,000 nodes, and the queue holds all of them at once. The stack holds about one node per level. Both solutions visit every node once, so the stack does not skip any work.',
  },
  {
    question: 'The tree is `[1, 2, 3, 4, 5, null, null, 6]`, in level order. What is the right side view?',
    difficulty: 'Hard',
    answers: ['`[1, 3, 4, 6]`', '`[1, 3, 5, 6]`', '`[1, 3, 5]`', '`[1, 3]`'],
    correct: 1,
    explanation:
      'The levels are 1, then 2 and 3, then 4 and 5, then 6. Take the last node of each. Node 6 is a child of 4, far to the left, but it is alone on its level.',
  },
  {
    question: 'Why does each pair store the depth? Could the code use the size of the stack instead?',
    difficulty: 'Hard',
    answers: [
      'No, the size of the stack is always one more than the depth',
      'Yes, the stack always holds one node for each level above',
      'Yes, but only if the left child is pushed before the right one',
      'No, the stack holds waiting nodes, not the path to this node',
    ],
    correct: 3,
    explanation:
      'In a chain, each node is popped before its child is pushed. So the stack is empty after every pop, whatever the depth is. The size says how many nodes wait, not how deep we are.',
    solution: 'Stack, right side first',
  },
];
