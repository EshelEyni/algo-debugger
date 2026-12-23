import type { QuizQuestion } from '../types/quiz';

export const lowestCommonAncestorOfABinarySearchTree: QuizQuestion[] = [
  {
    question: '`p` and `q` are both smaller than the current node. Why does the code go left?',
    difficulty: 'Easy',
    answers: [
      'The left subtree always has fewer nodes, so the search is faster',
      'The current node cannot be an ancestor of both of them',
      'Both are in the left subtree, so a lower common ancestor is there',
      'The lowest common ancestor is always the smallest value',
    ],
    correct: 2,
    explanation:
      'In a BST, all smaller values are on the left. The current node is a common ancestor, but not the lowest one. The left child is also above both values, or is one of them.',
    solution: 'Walk down once',
  },
  {
    question: 'What does walking down once save, compared with the root paths?',
    difficulty: 'Easy',
    answers: [
      'The O(h) memory for the two paths',
      'The need for the tree to be a BST',
      'The O(n) time to visit every node',
      'The need to compare values at all',
    ],
    correct: 0,
    explanation:
      'Both solutions take O(h) time and both use the BST order. The first one stores up to h values per path. The second one keeps only the current node.',
  },
  {
    question: 'The walk is at node 3, with `p = 3` and `q = 4`. What does the code do?',
    difficulty: 'Medium',
    answers: [
      'It returns 3, because neither test is true',
      'It goes right, because 4 is bigger than 3',
      'It goes left, because 3 is not bigger than 3',
      'It returns 4, because 4 is the deeper node',
    ],
    correct: 0,
    explanation:
      'To move right, both values must be bigger than the node. Here `p` is equal to it. So 3 is the answer: a node counts as under itself, and 4 is under 3.',
    solution: 'Walk down once',
  },
  {
    question: 'The two paths are `[5, 3, 1, 2]` and `[5, 3, 4]`. What is `i` when the loop ends?',
    difficulty: 'Medium',
    answers: ['2', '0', '1', '3'],
    correct: 2,
    explanation:
      'The loop looks one step ahead. It moves to index 1, because both paths hold 3 there. At index 2 the paths hold 1 and 4, so it stops at 1. The answer is the value at index 1, which is 3.',
    solution: 'Compare root paths',
  },
  {
    question: 'A BST has n nodes. What is the worst-case time of both solutions, in terms of n?',
    difficulty: 'Medium',
    answers: [
      'O(log n), because each step halves the tree',
      'O(n log n), because there are two values to find',
      'O(1), because only two values are compared',
      'O(n), when the tree is one long chain',
    ],
    correct: 3,
    explanation:
      'The time is O(h). A BST does not have to be balanced. If you insert sorted values, the height is n. It is O(log n) only for a balanced tree.',
  },
  {
    question: 'Suppose the first test uses `<=` for both values in place of `<`. The tree has 5 at the root, 3 on its left, and 1 and 4 under 3. What goes wrong?',
    difficulty: 'Hard',
    answers: [
      'For `p = 3` and `q = 4`, it returns 4',
      'For `p = 3` and `q = 1`, it returns 1',
      'For `p = 1` and `q = 4`, it returns 5',
      'For `p = 5` and `q = 3`, it never ends',
    ],
    correct: 1,
    explanation:
      'At node 3, both `3 <= 3` and `1 <= 3` are true, so the walk goes left, past the right answer. It then stops at 1. For 3 and 4, the test is still false at node 3, so that answer stays right.',
    solution: 'Walk down once',
  },
  {
    question: 'Follow-up: the tree is an ordinary binary tree, not a BST. What changes?',
    difficulty: 'Hard',
    answers: [
      'Nothing, because the same comparisons still find the node',
      'Values do not show the side, so you may visit all n nodes',
      'The two nodes may have two lowest common ancestors',
      'The root may no longer be a common ancestor of both nodes',
    ],
    correct: 1,
    explanation:
      'The BST order is what tells the walk to go left or right. Without it, `p` could be anywhere. You then search both subtrees, which takes O(n) time. The lowest common ancestor still exists and is unique.',
  },
];
