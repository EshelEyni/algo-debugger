import type { QuizQuestion } from '../types/quiz';

export const balancedBinaryTree: QuizQuestion[] = [
  {
    question: 'Why must the code check every node, and not only the root?',
    difficulty: 'Easy',
    answers: [
      'A lower node can still be out of balance',
      "The root's two heights are always equal",
      "The root's height is not known until the end",
      'Only the leaves decide if a tree is balanced',
    ],
    correct: 0,
    explanation:
      'Take a root with two long chains of the same length. The two heights at the root are equal. But inside each chain, one side is long and the other side is empty.',
  },
  {
    question: 'What are the time and the space of the one-pass solution?',
    difficulty: 'Easy',
    answers: ['O(n) time, O(1) space', 'O(n) time, O(n) space', 'O(n²) time, O(n) space', 'O(n log n) time, O(h) space'],
    correct: 1,
    explanation: 'Each node is popped twice, and each visit is O(1) on average. The map can end up with one height per node, so it needs O(n) space.',
    solution: 'One post-order pass',
  },
  {
    question: 'Suppose you change `> 1` to `>= 1` in the balance check. Which balanced tree would be rejected?',
    difficulty: 'Medium',
    answers: ['A root with two leaf children', 'A tree with only one node', 'A root with exactly one child', 'A tree with no nodes'],
    correct: 2,
    explanation:
      'One child gives the heights 1 and 0. The difference is 1, which the problem allows. In the other three trees, no node has two different heights.',
  },
  {
    question: 'When the code reads the height of `node.left` from the map, it uses 0 if nothing is stored. When does this happen?',
    difficulty: 'Medium',
    answers: [
      'When the left child is a leaf',
      'When the left child is not visited yet',
      'When the node has no left child',
      'When the left child is not balanced',
    ],
    correct: 2,
    explanation:
      'A done node always comes after its children, so a real child already has a height. A leaf has height 1, not 0. If a child is out of balance, the function has already returned false.',
    solution: 'One post-order pass',
  },
  {
    question: 'The tree is a chain of left children: `1 → 2 → 3 → 4`. At which node does each solution find the problem?',
    difficulty: 'Medium',
    answers: [
      'Check every node: at `1`. One pass: at `2`',
      'Check every node: at `2`. One pass: at `1`',
      'Check every node: at `1`. One pass: at `1`',
      'Check every node: at `2`. One pass: at `2`',
    ],
    correct: 0,
    explanation:
      'The first solution starts at the root and sees the heights 3 and 0. The one-pass solution works from the bottom up. Nodes 4 and 3 are fine, but node 2 has the heights 2 and 0.',
  },
  {
    question: 'The tree is perfect: every level is full. What is the tightest time bound for the first solution on this tree?',
    difficulty: 'Hard',
    answers: ['O(n)', 'O(n²)', 'O(log n)', 'O(n log n)'],
    correct: 3,
    explanation:
      'For each node, `height` walks the nodes under it. So a node is walked once for each node above it. In a perfect tree, a node has at most about log n nodes above it. That gives about n log n steps in total.',
    solution: 'Check every node',
  },
  {
    question: 'Follow-up: a recursive helper returns the height of a subtree, or -1 if the subtree is not balanced. Why is -1 a safe signal?',
    difficulty: 'Hard',
    answers: [
      'It always makes the difference at the parent bigger than 1',
      'No real height is negative, so the two cannot be mixed up',
      'It is also the height that an empty subtree returns',
      "It lowers the parent's height, so the parent fails too",
    ],
    correct: 1,
    explanation:
      'The smallest real height is 0, for an empty subtree. The parent must test for -1 and pass it up. The difference alone is not enough: -1 and 0 differ by only 1.',
  },
];
