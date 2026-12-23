import type { QuizQuestion } from '../types/quiz';

export const threeSum: QuizQuestion[] = [
  {
    question: 'Why does the two pointers solution sort the array first?',
    difficulty: 'Easy',
    answers: [
      'So a pointer move changes the sum in a known direction',
      'So that the output is in the order the problem asks for',
      'So that the original indexes can be returned at the end',
      'So that all the numbers are different from each other',
    ],
    correct: 0,
    explanation:
      'In a sorted array, moving `l` right never lowers the sum, and moving `r` left never raises it. Equal numbers also stand together, so they are easy to skip. The problem accepts any order in the output.',
    solution: 'Two pointers',
  },
  {
    question: 'What is the time complexity of the two pointers solution?',
    difficulty: 'Easy',
    answers: ['O(n³)', 'O(n log n)', 'O(n)', 'O(n²)'],
    correct: 3,
    explanation:
      'For each first number, the two pointers walk over the rest once. That is n walks of O(n). The sort costs O(n log n), which is smaller than O(n²).',
    solution: 'Two pointers',
  },
  {
    question: 'In the brute force solution, what would go wrong with the `seen` keys if the array were not sorted?',
    difficulty: 'Medium',
    answers: [
      'Different numbers could give the same key',
      'The same three numbers could give different keys',
      'The set would grow to O(n³) different keys',
      'The loops would use the same index twice',
    ],
    correct: 1,
    explanation:
      'The key lists the numbers in the order of their indexes. In `[-1, 0, 1, -1]`, one triplet gives `-1, 0, 1` and another gives `0, 1, -1`. They are the same triplet with two keys. After the sort, both give `-1, 0, 1`.',
    solution: 'Brute force',
  },
  {
    question: 'Why can the loop stop as soon as `nums[i] > 0`?',
    difficulty: 'Medium',
    answers: [
      'The two numbers after it sum to less than 0',
      'The number was already used as a first number',
      'The two numbers after it are positive too',
      'Fewer than three numbers are left in the array',
    ],
    correct: 2,
    explanation:
      'The array is sorted, so everything after `nums[i]` is at least as big. Three positive numbers cannot sum to 0. The check uses `> 0` and not `>= 0`, because `[0, 0, 0]` is a valid triplet.',
    solution: 'Two pointers',
  },
  {
    question:
      'You remove the inner `while` that skips equal values of `l`. What does the two pointers solution return for `[-2, 0, 0, 2, 2]`?',
    difficulty: 'Medium',
    answers: ['`[-2, 0, 2]` once', '`[-2, 0, 2]` four times', '`[-2, 0, 2]` twice', 'An empty list'],
    correct: 2,
    explanation:
      'The first match uses the outer 0 and the outer 2. Then both pointers move inward, to the other 0 and the other 2. That gives the same triplet again. After this the pointers cross, so there is no third match.',
    solution: 'Two pointers',
  },
  {
    question: 'The code skips `nums[i]` if it equals `nums[i - 1]`. What breaks if it skips when `nums[i]` equals `nums[i + 1]` instead?',
    difficulty: 'Hard',
    answers: [
      'It returns some triplets twice',
      'It misses triplets like `[-1, -1, 2]`',
      'It misses triplets like `[-1, 0, 1]`',
      'It fails when all numbers are different',
    ],
    correct: 1,
    explanation:
      'For `[-1, -1, 2]` the first -1 is skipped, because the next number is equal. Then the second -1 has only one number after it. The triplet is lost. With `i - 1`, the first copy is used in full, and only later copies are skipped.',
    solution: 'Two pointers',
  },
  {
    question: 'After a match, the code skips equal values of `l` but not of `r`. Why does this not give duplicates?',
    difficulty: 'Hard',
    answers: [
      'With a bigger `nums[l]`, the old right value makes the sum too big',
      'With a smaller `nums[r]`, the old left value makes the sum too big',
      'The check on `nums[i]` already removes equal values on the right',
      'The sort leaves equal values only in the left part of the array',
    ],
    correct: 0,
    explanation:
      'After the skip, `nums[l]` is a new, larger value. If `nums[r]` is still the old value, the sum is above 0, so the code moves `r` left. A repeat of the triplet would need the old left value, and that is gone.',
    solution: 'Two pointers',
  },
];
