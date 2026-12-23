import type { QuizQuestion } from '../types/quiz';

export const kthSmallestElementInABst: QuizQuestion[] = [
  {
    question: 'The values are sorted. Why does the code return the value at index `k - 1` and not at index `k`?',
    difficulty: 'Easy',
    answers: [
      'The root is not one of the sorted values',
      '`k` counts from 1, but indexes start at 0',
      'The last value is removed after sorting',
      'Sorting moves each value one place back',
    ],
    correct: 1,
    explanation: 'The smallest value has `k = 1`, and it is at index 0. In general, the k-th smallest value is at index `k - 1`.',
    solution: 'Collect and sort',
  },
  {
    question: 'Why does an in-order walk of a BST visit the values from smallest to biggest?',
    difficulty: 'Easy',
    answers: [
      'It compares the two children of each node and visits the smaller one first',
      'The stack puts the nodes in sorted order as they are pushed on it',
      'At each node, it visits the smaller left side first and the bigger right side last',
      'It visits the levels from the bottom up, and small values are at the bottom',
    ],
    correct: 2,
    explanation:
      'In a BST, everything on the left is smaller than the node, and everything on the right is bigger. In-order means left side, node, right side. The code never compares two values.',
    solution: 'In-order walk',
  },
  {
    question: 'The JavaScript code calls `values.sort((a, b) => a - b)`. What could go wrong with `values.sort()`?',
    difficulty: 'Medium',
    answers: [
      '10 would come before 9, because items are compared as text',
      'The array would be sorted from biggest to smallest',
      'The array would stay as it is, and a sorted copy is returned',
      'Equal values would be removed from the array',
    ],
    correct: 0,
    explanation:
      'Without a compare function, JavaScript turns the numbers into text. The text "10" starts with "1", which comes before "9". So the k-th value could be wrong.',
    solution: 'Collect and sort',
  },
  {
    question: 'The tree is an ordinary binary tree, not a BST. Which solutions still work?',
    difficulty: 'Medium',
    answers: ['Only "In-order walk"', 'Both solutions', 'Neither solution', 'Only "Collect and sort"'],
    correct: 3,
    explanation:
      'Collect and sort reads every value and puts them in order itself. The in-order walk trusts the BST order. In another tree, the k-th node it visits can hold any value.',
  },
  {
    question: 'The in-order walk takes O(h + k) time. What is the `h` for?',
    difficulty: 'Medium',
    answers: [
      'Walking back up to the root after the k-th value',
      'Sorting the nodes that are waiting on the stack',
      'Walking down the left side to the smallest value',
      'Checking that both sides have the same height',
    ],
    correct: 2,
    explanation:
      'Even for `k = 1`, the walk must first go down to the leftmost node. That can take h steps. After that, it visits about k nodes and stops. It never has to go back to the root.',
    solution: 'In-order walk',
  },
  {
    question: 'What does the in-order code return if you remove the last line of the outer loop, `node = node.right`?',
    difficulty: 'Hard',
    answers: [
      'A value that is too big, for `k > 1`',
      'The smallest value, for any `k`',
      '`-1`, for any `k` bigger than 1',
      'The right value, but only after more steps',
    ],
    correct: 1,
    explanation:
      'After a pop, `node` is still the popped node. The inner loop pushes it again, and it is popped again. So the code counts the leftmost node k times and then returns its value.',
    solution: 'In-order walk',
  },
  {
    question: 'Follow-up: values are often added and removed, and you must often find the k-th smallest. How do you make every query and every update O(h)?',
    difficulty: 'Hard',
    answers: [
      'Store in each node how many nodes its left subtree has',
      'Keep a sorted array of all values next to the tree',
      'Store in each node its place in the sorted order',
      'Save the last answer for each `k` and use it again',
    ],
    correct: 0,
    explanation:
      'Compare `k` with the size of the left subtree. Then you know whether to go left, stop, or go right, so you walk only one path. An insert or delete changes the counts on one path only. A sorted array or stored places could need O(n) changes per update.',
  },
];
