import type { QuizQuestion } from '../types/quiz';

export const missingNumber: QuizQuestion[] = [
  {
    question: 'Every index matches its number after sorting. What does the code return?',
    difficulty: 'Easy',
    answers: ['n, the length of the array', '0, the smallest number', 'n - 1, the last index', 'n + 1, the next number'],
    correct: 0,
    explanation: 'The n numbers are then 0 to n - 1. The range is 0 to n, so only n is missing. For `[1, 0]` the answer is 2.',
    solution: 'Sort',
  },
  {
    question: 'What are the time and space of the two solutions?',
    difficulty: 'Easy',
    answers: [
      'Sort: O(n log n), O(1). XOR: O(n), O(n)',
      'Sort: O(n), O(n). XOR: O(n), O(1)',
      'Sort: O(n²), O(n). XOR: O(n log n), O(1)',
      'Sort: O(n log n), O(n). XOR: O(n), O(1)',
    ],
    correct: 3,
    explanation:
      'Sorting takes the most time in the first solution, and the sorted copy takes O(n) space. XOR reads the array once and keeps one number.',
  },
  {
    question: 'Why does `res` start at the length of the array and not at 0?',
    difficulty: 'Medium',
    answers: [
      'The length is always the missing number',
      'n is in the range, but it is not an index',
      'XOR with 0 would clear all the bits',
      'The first number would cancel itself',
    ],
    correct: 1,
    explanation:
      'The loop XORs the indexes 0 to n - 1. The range also contains n, so we must add it separately. If `res` starts at 0, `[1, 0]` gives 0, not 2.',
    solution: 'XOR',
  },
  {
    question: 'The index i and the number at i are often different. Why do the numbers still cancel?',
    difficulty: 'Medium',
    answers: [
      'Each present number is in the XOR twice, in any order',
      'The code first moves each number to its own index',
      'The difference between i and `nums[i]` is always 1',
      'XOR gives 0 for any two numbers in the range',
    ],
    correct: 0,
    explanation:
      'A present number appears once as a value. It also appears once as an index, or as the start value n. XOR does not depend on the order, so the two copies cancel anywhere.',
    solution: 'XOR',
  },
  {
    question: 'In JavaScript, you write `.sort()` without a compare function. The input holds 0 to 10, so 11 is missing. What does the code return?',
    difficulty: 'Medium',
    answers: ['11', '10', '2', '1'],
    correct: 2,
    explanation:
      'Without a compare function, JavaScript sorts numbers as text. The order becomes 0, 1, 10, 2, 3 and so on. At index 2 the code finds 10, so it returns 2.',
    solution: 'Sort',
  },
  {
    question: 'Another O(n) solution subtracts the sum of `nums` from n(n + 1) / 2. What can XOR do better in a language with 32-bit integers?',
    difficulty: 'Hard',
    answers: [
      'It works even when the array is not sorted',
      'It cannot overflow, even for a large n',
      'It needs only half as many steps',
      'It also works when two numbers are missing',
    ],
    correct: 1,
    explanation:
      'The sum of 0 to 100,000 is about 5 billion, which does not fit in 32 bits. XOR never needs more bits than n itself. The sum also works on an unsorted array.',
  },
  {
    question: 'Follow-up: the array is already sorted. What is the fastest way to find the missing number?',
    difficulty: 'Hard',
    answers: [
      'XOR all indexes and numbers, O(n)',
      'Check only the first and last number, O(1)',
      'Compare each number with its index, O(n)',
      'Binary search for the first mismatch, O(log n)',
    ],
    correct: 3,
    explanation:
      'Before the missing number, `nums[i]` equals i. After it, `nums[i]` is i + 1. So we look at the middle: if it matches, go right, and if not, go left. The XOR and the scan are correct but slower.',
  },
];
