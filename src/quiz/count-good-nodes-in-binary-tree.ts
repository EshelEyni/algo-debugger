import type { QuizQuestion } from '../types/quiz';

export const countGoodNodesInBinaryTree: QuizQuestion[] = [
  {
    question: 'Why does the root start with −∞ as the biggest value above it?',
    difficulty: 'Easy',
    answers: [
      'So the root is good, even if its value is negative',
      'So nodes with a negative value are never good',
      'So both children of the root are always good',
      'So the root is not included in the count',
    ],
    correct: 0,
    explanation:
      'No node is above the root, so it is always good. Every value is bigger than −∞. If you started with 0, a root of -5 would not be counted.',
  },
  {
    question: 'What does the second part of each pair hold?',
    difficulty: 'Easy',
    answers: [
      'The biggest value in the subtree under the node',
      'The biggest value of all the nodes visited so far',
      'The biggest value from the root down to the parent',
      'The value of the parent of the node',
    ],
    correct: 2,
    explanation: 'A node is good if nothing on its path from the root is bigger. So the biggest value above it is all the code needs to know.',
  },
  {
    question: 'Suppose you change `>=` to `>` in the check. What does the code return for a root 5 with two children 5?',
    difficulty: 'Medium',
    answers: ['3', '2', '0', '1'],
    correct: 3,
    explanation:
      'The root still passes, because 5 is bigger than −∞. For the children, `5 > 5` is false. The right answer is 3: a node is good when no value above it is bigger, and equal values are allowed.',
  },
  {
    question: 'Why does the queue solution count the same nodes as the stack solution?',
    difficulty: 'Medium',
    answers: [
      'Each pair has all it needs, so the visiting order is free',
      'The queue and the stack visit the nodes in the same order',
      'The queue visits parents first, and the stack visits leaves first',
      'The count is corrected when a bigger value is found later',
    ],
    correct: 0,
    explanation:
      'The check for a node uses only its own value and the maximum stored with it. Other branches do not matter. Both solutions visit a parent before its children, but the order between branches differs.',
  },
  {
    question: 'You replace the stored values with one shared variable: the biggest value seen so far. What goes wrong?',
    difficulty: 'Medium',
    answers: [
      'The count gets too high, because the maximum only grows',
      'A big value on one branch hides good nodes on another',
      'The root is no longer counted as a good node',
      'Nodes with equal values are counted twice',
    ],
    correct: 1,
    explanation:
      'Take a root 1 with the children 9 and 3. Both are good. If 9 is visited first, the shared maximum is 9, and the 3 is not counted. But 9 is not on the path to 3.',
  },
  {
    question: 'Someone compares each node only with its parent. For which chain, from the root down, is the count wrong?',
    difficulty: 'Hard',
    answers: ['`3 → 2 → 1`', '`1 → 2 → 3`', '`4 → 2 → 3`', '`2 → 2 → 2`'],
    correct: 2,
    explanation:
      'Node 3 is bigger than its parent 2, so it would be counted. But the 4 above them is bigger than 3, so 3 is not good. In the other chains, a node that passes the check with its parent is never below a bigger value.',
  },
  {
    question: 'Follow-up: a node is now good if no node under it has a bigger value. What must change?',
    difficulty: 'Hard',
    answers: [
      'Children must be handled first, as the maximum comes from below',
      'The walk must start with +∞ and pass the minimum down',
      'The check must use `<=` in place of `>=`, and nothing else',
      'The walk must use a queue, so each level is known in full',
    ],
    correct: 0,
    explanation:
      'A parent cannot know the biggest value under it until its whole subtree is done. So you need post-order: each child gives its maximum to the parent. Values passed down from the root say nothing about the nodes below.',
  },
];
