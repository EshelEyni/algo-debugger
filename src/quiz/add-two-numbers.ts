import type { QuizQuestion } from '../types/quiz';

export const addTwoNumbers: QuizQuestion[] = [
  {
    question: 'How does the reverse order of the digits help?',
    difficulty: 'Easy',
    answers: [
      'The addition can start at the head of each list',
      'The two lists always get the same length',
      'The digits can be added without a carry',
      'The sum can never have an extra digit',
    ],
    correct: 0,
    explanation:
      'Adding by hand starts with the ones digit, because the carry moves to the bigger digits. Here the ones digit comes first. So we can walk forward and pass the carry along.',
  },
  {
    question: 'What does the one pass solution save compared with digit arrays?',
    difficulty: 'Easy',
    answers: ['A factor of n in the time', 'The O(m + n) arrays', 'The new nodes for the answer', 'The carry between the digits'],
    correct: 1,
    explanation:
      'It reads the digits straight from the lists and adds each result node at once. Both solutions need the carry and the new nodes, and both take linear time.',
  },
  {
    question: 'One list is shorter than the other. What does the code do when it ends?',
    difficulty: 'Medium',
    answers: [
      'It stops and adds only the last carry',
      'It counts each missing digit as 0',
      'It links the rest of the longer list to the answer',
      'It adds zero nodes to the end of that list',
    ],
    correct: 1,
    explanation:
      '`v1` or `v2` is 0 when its list is null. Linking the rest directly would be wrong if a carry is left: in 9 → 9 plus 1, the second 9 must still change.',
    solution: 'One pass',
  },
  {
    question: 'Why is the carry never more than 1?',
    difficulty: 'Medium',
    answers: [
      'The two digits can never both be 9',
      'The carry is added only once in the whole loop',
      'The carry is set back to 1 when it gets bigger',
      'The biggest possible sum is 9 + 9 + 1 = 19',
    ],
    correct: 3,
    explanation:
      'Two digits give at most 18. With a carry of 1, that is 19, so the next carry is again 1. The first carry is 0, so it can never reach 2.',
  },
  {
    question: 'You remove the carry check from the loop condition. What does the code return for 9 + 9?',
    difficulty: 'Medium',
    answers: ['8', '8 → 1', '1 → 8', '0 → 1'],
    correct: 0,
    explanation:
      '9 + 9 = 18, so the code writes 8 and carries 1. Both lists are now empty, and the loop ends. The carry is lost. The right answer is 8 → 1, which means 18.',
    solution: 'One pass',
  },
  {
    question: 'In JavaScript, someone turns both lists into normal numbers, adds them, and splits the sum into digits. Why can this fail?',
    difficulty: 'Hard',
    answers: [
      'Numbers cannot be split into digits again',
      'The sum of two numbers can lose its last carry',
      'Long lists give numbers too big to be exact',
      'Digits in reverse order cannot form a number',
    ],
    correct: 2,
    explanation:
      'A JavaScript number is exact only up to about 9 · 10¹⁵. A list with 20 digits is bigger, so some digits come out wrong. Adding digit by digit works for any length. `BigInt` would also be exact.',
  },
  {
    question: 'Follow-up: the digits now come in normal order, with the ones digit last. You may not change the lists. What works?',
    difficulty: 'Hard',
    answers: [
      'Add from the heads, and pass each carry to the next node',
      'Push the digits on two stacks, then add from the tops',
      'Run the same code, then reverse the list with the answer',
      'Add zeros to the end of the shorter list, then add',
    ],
    correct: 1,
    explanation:
      'A stack gives the last digit first, so the ones digits meet and the carry moves the right way. Adding from the heads pairs the wrong digits if the lengths differ. For 1 → 2 plus 5, it would add 1 and 5.',
  },
];
