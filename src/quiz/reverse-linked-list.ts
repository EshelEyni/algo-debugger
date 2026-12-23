import type { QuizQuestion } from '../types/quiz';

export const reverseLinkedList: QuizQuestion[] = [
  {
    question: 'Why does the code return `prev` and not `curr`?',
    difficulty: 'Easy',
    answers: [
      '`curr` still points to the old list, and `prev` to a copy',
      '`curr` is the old first node, and `prev` is the old last node',
      '`curr` and `prev` are the same node, so both would work',
      '`curr` is past the end, and `prev` is the old last node',
    ],
    correct: 3,
    explanation:
      'The loop stops when `curr` is null. At that moment, `prev` is the last node that was turned around. It is the first node of the reversed list.',
    solution: 'Iterative',
  },
  {
    question: 'What does the iterative solution improve over the array of nodes?',
    difficulty: 'Easy',
    answers: [
      'The time, from O(n) to O(log n)',
      'Both the time and the space',
      'The space, from O(n) to O(1)',
      'The time, from O(n²) to O(n)',
    ],
    correct: 2,
    explanation:
      'Both solutions visit each node a fixed number of times, so both take O(n) time. The array holds all n nodes. The iterative solution needs only three pointers.',
  },
  {
    question: 'Why does the code save `curr.next` before it changes it?',
    difficulty: 'Medium',
    answers: [
      'It stops `prev` from moving too far',
      'It is the only way to reach the rest of the list',
      'It keeps the original list for the caller',
      'It is needed to find the new head at the end',
    ],
    correct: 1,
    explanation:
      'The line `curr.next = prev` overwrites the link. In 0 → 1 → 2, once 0 points to null, nothing leads to 1 anymore. The saved pointer lets the loop go on.',
    solution: 'Iterative',
  },
  {
    question: 'The list is 0 → 1 → 2 → 3. What do `prev` and `curr` lead to after two rounds of the loop?',
    difficulty: 'Medium',
    answers: [
      '`prev`: 1 → 0, `curr`: 2 → 3',
      '`prev`: 1 → 0 → 2 → 3, `curr`: 2 → 3',
      '`prev`: 2 → 1 → 0, `curr`: 3',
      '`prev`: 0 → 1, `curr`: 2 → 3',
    ],
    correct: 0,
    explanation:
      'Each round moves one node from the front of `curr` to the front of `prev`. After round one, `prev` is 0. After round two, it is 1 → 0. The two parts are not linked to each other.',
    solution: 'Iterative',
  },
  {
    question: 'You remove the line that sets `nodes[0].next` to null. What happens to a list with two or more nodes?',
    difficulty: 'Medium',
    answers: [
      'The old first node is missing from the result',
      'The first two old nodes point to each other',
      'Nothing, because that link is already null',
      'The old last node points to itself',
    ],
    correct: 1,
    explanation:
      'The loop stops before index 0, so the old first node still points to the second one. The second one now points back to the first. Anyone who walks the list never reaches its end.',
    solution: 'Array of nodes',
  },
  {
    question: 'You start with `prev = head` and not with null. What is the result for 0 → 1 → 2?',
    difficulty: 'Hard',
    answers: [
      '2 → 1 → 0 → null, as before',
      '2 → 1, and the 0 is missing',
      '0 → 1 → 2 → null, with no change',
      '2 → 1 → 0, and then 0 points to itself',
    ],
    correct: 3,
    explanation:
      'In the first round, `curr` and `prev` are both node 0. So `curr.next = prev` makes 0 point to itself. The other nodes are reversed as usual, but the list never ends. `prev` must start as null, because null is the new end.',
    solution: 'Iterative',
  },
  {
    question: 'Follow-up: you write a recursive version with one call for each node. How much extra space does it use?',
    difficulty: 'Hard',
    answers: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'],
    correct: 0,
    explanation:
      'Each call waits on the call stack until the calls after it return. For n nodes, that is n open calls. The code creates no array, but the space is still O(n), and a very long list can overflow the call stack.',
  },
];
