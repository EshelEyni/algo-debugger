import type { QuizQuestion } from '../types/quiz';

export const longestConsecutiveSequence: QuizQuestion[] = [
  {
    question: 'In the hash set solution, what does it mean if `num - 1` is not in the set?',
    difficulty: 'Easy',
    answers: ['A sequence starts at `num`', 'A sequence ends at `num`', '`num` appears only once', '`num` belongs to no sequence'],
    correct: 0,
    explanation:
      'If `num - 1` is missing, nothing comes directly before `num`. So `num` is the first number of its sequence. The code counts up only from such numbers.',
    solution: 'Hash set',
  },
  {
    question: 'The sorting solution gives the right answer. Why might an interviewer still reject it?',
    difficulty: 'Easy',
    answers: [
      'It takes O(n²), but the problem asks for O(n)',
      'It needs O(n²) space for the sorted numbers',
      'It takes O(n log n), but the problem asks for O(n)',
      'It fails when the array has negative numbers',
    ],
    correct: 2,
    explanation:
      'The walk after the sort is O(n). But the sort costs O(n log n), and that decides the total. The problem asks for O(n). Negative numbers sort and compare as usual.',
    solution: 'Sorting',
  },
  {
    question: 'You remove the check that skips equal numbers. What does the sorting solution return for `[1, 2, 2, 3]`?',
    difficulty: 'Medium',
    answers: ['3', '4', '1', '2'],
    correct: 3,
    explanation:
      'The second 2 is not one more than the first 2, so the streak goes back to 1. Then 3 makes it 2. The best streak is 2, but the right answer is 3. A duplicate must not break a streak.',
    solution: 'Sorting',
  },
  {
    question: 'The sorting solution returns early for an empty array. What would it return for `[]` without that check?',
    difficulty: 'Medium',
    answers: ['0', '1', '-1', 'Nothing: it would crash'],
    correct: 1,
    explanation:
      '`longest` starts at 1, because an array with any numbers has a sequence of at least 1. For `[]` the loop never runs, so the function would return 1. The right answer is 0.',
    solution: 'Sorting',
  },
  {
    question: 'The hash set solution has a `while` inside a `for`. Why is it still O(n)?',
    difficulty: 'Medium',
    answers: [
      'The `while` counts each number in only one sequence',
      'The `while` never runs more than two or three times',
      'The set removes each number after it is counted',
      'The set returns the whole sequence in one lookup',
    ],
    correct: 0,
    explanation:
      'The `while` starts only at the first number of a sequence. Each number belongs to one sequence, so it is counted once. All the `while` steps together are at most n. Nothing is removed from the set.',
    solution: 'Hash set',
  },
  {
    question: 'You remove the `num - 1` check from the hash set solution. What happens for `[1, 2, 3, …, n]`?',
    difficulty: 'Hard',
    answers: [
      'The result is too large, but the time stays O(n)',
      'The result is right, but the time grows to O(n²)',
      'The result is right, and the time stays O(n)',
      'The `while` loop goes on without an end',
    ],
    correct: 1,
    explanation:
      'Now every number counts up to the end of its sequence. That is n steps for 1, n - 1 for 2, and so on, about n²/2 in total. The longest count still comes from the real start, so the result is right.',
    solution: 'Hash set',
  },
  {
    question: 'Why does the `for` loop go over the set and not over `nums`?',
    difficulty: 'Hard',
    answers: [
      'The array has the numbers in the wrong order',
      'The result would be too large if a number repeats',
      'The code cannot change the set while it reads `nums`',
      'Repeated start numbers would repeat the same count',
    ],
    correct: 3,
    explanation:
      'Say half of the array is the number 1, and the other half is 1, 2, 3, … up to n/2. Over `nums`, each copy of 1 is a start and counts n/2 steps. That is O(n²). The set keeps only one copy. The result would be right either way.',
    solution: 'Hash set',
  },
];
