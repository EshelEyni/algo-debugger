import type { QuizQuestion } from '../types/quiz';

export const twoSumIiInputArrayIsSorted: QuizQuestion[] = [
  {
    question: 'The sum of the two numbers is smaller than `target`. Why does the code move `l` right?',
    difficulty: 'Easy',
    answers: [
      'The next number on the left side is at least as big',
      'The next number on the right side is at least as big',
      'The left number was already used in another pair',
      'The left side has more numbers than the right side',
    ],
    correct: 0,
    explanation:
      'The array is sorted, so moving `l` right can only keep the sum or raise it. Moving `r` left could never raise it. So `l` is the only pointer that can help.',
    solution: 'Two pointers',
  },
  {
    question: 'In the binary search solution, why does the search start at `lo = i + 1`?',
    difficulty: 'Easy',
    answers: [
      'The answer uses indexes that start at 1',
      'The number at index i + 1 is always too small',
      'The search needs at least two numbers',
      'The partner must come after index i',
    ],
    correct: 3,
    explanation:
      'The same element may not be used twice, so index i is out. Pairs with an earlier index were already checked. So only the part to the right of i is left.',
    solution: 'Binary search',
  },
  {
    question: 'What does the two pointers solution return for `[1, 3, 4, 5, 7, 10]` and `target = 9`?',
    difficulty: 'Medium',
    answers: ['`[2, 3]`', '`[4, 5]`', '`[3, 4]`', '`[1, 5]`'],
    correct: 2,
    explanation:
      'The sums are 11, 8, 10, 8 and then 4 + 5 = 9. Those numbers are at indexes 2 and 3. The problem counts from 1, so the result is `[3, 4]`. It holds positions, not the values 4 and 5.',
    solution: 'Two pointers',
  },
  {
    question: 'The sum is too big, so the code moves `r` left. Why can it forget the old right number for good?',
    difficulty: 'Medium',
    answers: [
      'It was already tried with every other number',
      'It is larger than `target`, so it fits no pair',
      'It is too big even with the smallest number left',
      'It can still be found later by moving `l`',
    ],
    correct: 2,
    explanation:
      '`numbers[l]` is the smallest number still in play. If even that pair is too big, every other pair with the old right number is too big as well. The number itself may be smaller than `target`.',
    solution: 'Two pointers',
  },
  {
    question: 'The hash map solution from Two Sum also takes O(n) here. Why does it not fit this problem?',
    difficulty: 'Medium',
    answers: [
      'It returns the pair in the wrong order',
      'It cannot handle an array that is sorted',
      'It misses the pair when numbers repeat',
      'It uses O(n) space, and only O(1) is allowed',
    ],
    correct: 3,
    explanation:
      'The hash map gives the right pair on any array. But it may store almost every number. This problem allows only O(1) extra space. The two pointers use the sorted order instead of a map.',
  },
  {
    question: 'You run the two pointers solution on an array that is not sorted: `[2, 7, 1]` with `target = 9`. What happens?',
    difficulty: 'Hard',
    answers: [
      'It finds the right pair and returns `[1, 2]`',
      'It skips the right pair and returns `[]`',
      'It never ends, because the sum stays too small',
      'It returns `[2, 3]`, which is a wrong pair',
    ],
    correct: 1,
    explanation:
      '2 + 1 = 3 is too small, so `l` moves past the 2. Then 7 + 1 = 8 is too small, and the pointers meet. The pair 2 + 7 is lost. The step rule is safe only when the array is sorted.',
    solution: 'Two pointers',
  },
  {
    question: 'You change `l < r` to `l <= r`, and an input has no valid pair. What can go wrong?',
    difficulty: 'Hard',
    answers: [
      'One element can be used twice',
      'The loop can run without an end',
      'The pointers can leave the array',
      'The indexes can come in reverse order',
    ],
    correct: 0,
    explanation:
      'Take `[1, 4]` with `target = 8`. The sum 5 is too small, so `l` moves to index 1, where `r` is. Then 4 + 4 = 8, and the code returns `[2, 2]`. If a valid pair exists, the code finds it before the pointers meet.',
    solution: 'Two pointers',
  },
];
