import type { QuizQuestion } from '../types/quiz';

export const topKFrequentElements: QuizQuestion[] = [
  {
    question: 'What does the `count` Map hold after the first loop?',
    difficulty: 'Easy',
    answers: [
      'Each number → its first index in `nums`',
      'Each count → the numbers that have it',
      'Each index → the number stored there',
      'Each number → how many times it appears',
    ],
    correct: 3,
    explanation:
      'The loop adds 1 to the entry of each number. For `[1, 2, 2]` the Map holds `1 → 1` and `2 → 2`. The buckets later turn this around: from a count to its numbers.',
  },
  {
    question: 'What does `freq[3]` hold in the bucket sort solution?',
    difficulty: 'Easy',
    answers: [
      'The number of times that 3 appears',
      'The numbers that appear exactly 3 times',
      'The third most frequent number',
      'The numbers that appear 3 times or more',
    ],
    correct: 1,
    explanation:
      'The index of a bucket is a count. So `freq[3]` is a list of all the numbers with a count of 3. The list can be empty, or hold several numbers.',
    solution: 'Bucket sort',
  },
  {
    question: 'Why does `freq` have n + 1 buckets and not n?',
    difficulty: 'Medium',
    answers: [
      'There can be n + 1 different numbers in the array',
      'The last bucket marks where the walk has to stop',
      'One number can fill the whole array, so its count is n',
      'The extra bucket collects the numbers that tie',
    ],
    correct: 2,
    explanation:
      'Take `nums = [7, 7]`. The count of 7 is 2, so `freq[2]` must exist, and that needs 3 buckets. Bucket 0 stays empty, because every counted number appears at least once.',
    solution: 'Bucket sort',
  },
  {
    question: 'The last part has a loop inside a loop. Why is it still O(n)?',
    difficulty: 'Medium',
    answers: [
      'Each bucket holds at most one number',
      'The outer loop runs only k times',
      'The buckets are already sorted by value',
      'All buckets together hold at most n numbers',
    ],
    correct: 3,
    explanation:
      'Each different number sits in exactly one bucket. So the inner loop runs at most n times in total, not n times per bucket. The outer loop visits at most n buckets. Together that is O(n).',
    solution: 'Bucket sort',
  },
  {
    question: 'The code sorts by count from smallest to largest by mistake. Nothing else changes. What does it return?',
    difficulty: 'Medium',
    answers: [
      'The k least frequent numbers',
      'The k smallest numbers in the array',
      'The same k numbers, in reverse order',
      'The k largest numbers in the array',
    ],
    correct: 0,
    explanation:
      'The code takes the first k pairs. With the wrong order, those pairs have the lowest counts. For `[1, 1, 1, 2, 2, 3]` and `k = 2` it returns 3 and 2, not 1 and 2.',
    solution: 'Sorting',
  },
  {
    question: 'In the Python code, you build the buckets with `[[]] * (len(nums) + 1)`. What goes wrong?',
    difficulty: 'Hard',
    answers: [
      'The buckets cannot grow, so `append` raises an error',
      'Only the first bucket exists, so the index is out of range',
      'All buckets are the same list, so the counts are lost',
      'Each bucket is a copy, so `append` changes nothing',
    ],
    correct: 2,
    explanation:
      '`*` repeats a reference to one list. It does not make new lists. An append to `freq[1]` then shows up in every bucket. Each bucket holds all the numbers, so the walk can no longer tell their counts.',
    solution: 'Bucket sort',
  },
  {
    question: 'Follow-up: you keep only the best k numbers in a heap while you read the counts. Which heap fits, and why?',
    difficulty: 'Hard',
    answers: [
      'A max-heap: its top is the strongest one, the first to keep',
      'A min-heap: its top is the most frequent number so far',
      'A max-heap: its top is the weakest one, the next to drop',
      'A min-heap: its top is the weakest one, the next to drop',
    ],
    correct: 3,
    explanation:
      'When the heap grows past k, you must remove the lowest count. A min-heap has the lowest count on top, so this costs O(log k). The total is O(n log k). A max-heap of size k hides the lowest count deep inside.',
  },
];
