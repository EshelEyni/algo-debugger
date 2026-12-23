import type { QuizQuestion } from '../types/quiz';

export const removeNthNodeFromEndOfList: QuizQuestion[] = [
  {
    question: 'The list has 5 nodes, and `n = 2`. Which index does the code remove, counted from 0?',
    difficulty: 'Easy',
    answers: ['2', '4', '1', '3'],
    correct: 3,
    explanation:
      'The index is `length - n`, so 5 - 2 = 3. Index 4 is the last node, which is the first from the end. Index 3 is the second from the end.',
    solution: 'Count the length',
  },
  {
    question: 'Why does the code put a dummy node before `head`?',
    difficulty: 'Easy',
    answers: [
      'Removing the head then needs no special case',
      'The removed node then has a place to go',
      'The code can then count nodes from 1',
      '`right` then cannot run past the end',
    ],
    correct: 0,
    explanation:
      'To remove a node, we change the `next` of the node before it. The head has no node before it. The dummy takes that place, and `dummy.next` is the right head in every case.',
    solution: 'Two pointers',
  },
  {
    question: 'How do the two solutions compare in time and space?',
    difficulty: 'Easy',
    answers: [
      'Two pointers needs more space, O(n)',
      'Two pointers needs less time, O(log n)',
      'Both use O(n) time and O(1) space',
      'Counting needs more time, O(n²)',
    ],
    correct: 2,
    explanation:
      'Counting walks the list up to twice. Two pointers does it in one pass of the leading pointer. Both do O(n) steps and keep only a few variables, so the big O is the same.',
  },
  {
    question: 'Where is `left` when `right` becomes null?',
    difficulty: 'Medium',
    answers: [
      'On the node just after the one to remove',
      'On the node just before the one to remove',
      'On the node that must be removed',
      'On the last node of the list',
    ],
    correct: 1,
    explanation:
      '`left` starts one node before `head`, and `right` starts n nodes after it. This gap never changes. A singly linked list can only remove the node after `left`, so this is the place we need.',
    solution: 'Two pointers',
  },
  {
    question: 'You remove the check `removeIndex === 0`. What does the code return for 1 → 2 → 3 with `n = 3`?',
    difficulty: 'Medium',
    answers: ['1 → 2', '1 → 2 → 3', '1 → 3', '2 → 3'],
    correct: 2,
    explanation:
      'The walking loop does not run, so `curr` stays on the head. Then `curr.next = curr.next.next` skips the second node. The right answer is 2 → 3, but this line can never remove the head.',
    solution: 'Count the length',
  },
  {
    question: 'You start `left` at `head` and not at `dummy`. What is the result for 1 → 2 → 3 → 4 with `n = 2`?',
    difficulty: 'Hard',
    answers: ['1 → 3 → 4', '2 → 3 → 4', '1 → 2 → 4', '1 → 2 → 3'],
    correct: 3,
    explanation: '`left` now ends one node too far, on the 3. So the code removes the node after it, the 4. The right result is 1 → 2 → 4.',
    solution: 'Two pointers',
  },
  {
    question: 'Suppose `n` is bigger than the length of the list. What does the code do?',
    difficulty: 'Hard',
    answers: [
      'It returns the list with no change',
      'It fails in the first loop, when `right` is already null',
      'It fails in the second loop, when `left` is already null',
      'It removes the head, because the dummy is before it',
    ],
    correct: 1,
    explanation:
      'The first loop moves `right` n times. After it passes the last node, `right` is null, and the next read of `right.next` fails. If the input is not safe, check `right` inside this loop.',
    solution: 'Two pointers',
  },
];
