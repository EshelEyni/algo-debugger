import type { QuizQuestion } from '../types/quiz';

export const lastStoneWeight: QuizQuestion[] = [
  {
    question: 'What does the function return for `stones = [3, 7, 2]`?',
    difficulty: 'Easy',
    answers: ['`2`', '`4`', '`1`', '`0`'],
    correct: 0,
    explanation: 'The two heaviest stones are 7 and 3. They leave a stone of 4. Then 4 and 2 leave a stone of 2. It is the last one.',
  },
  {
    question: 'Why does this solution sort again in every round, and not only once?',
    difficulty: 'Easy',
    answers: [
      'Popping two stones mixes up the order of the others',
      'Sorting removes the stones that have weight 0',
      'Each round needs the two lightest stones in front',
      'The new stone `y - x` may belong earlier in the order',
    ],
    correct: 3,
    explanation:
      'The new stone goes to the end of the list, but it may be light. For `[4, 5, 6]`, the round leaves `[4, 1]`, which is not sorted. Popping from the end does not change the order of the other stones.',
    solution: 'Sort every round',
  },
  {
    question: 'Why can there be at most n - 1 rounds for n stones?',
    difficulty: 'Medium',
    answers: [
      'Each round halves the number of stones',
      'Each round destroys exactly two stones',
      'Each round leaves at least one stone fewer',
      'Each round lowers the heaviest weight by one',
    ],
    correct: 2,
    explanation:
      'A round takes two stones out and puts back at most one. So the pile shrinks by one or by two. This is why the heap solution does O(n) heap operations, in O(n log n) time.',
  },
  {
    question: 'Suppose the code always returned the first item of the pile at the end, with no check. When would that fail?',
    difficulty: 'Medium',
    answers: [
      'When the last two stones are equal',
      'When the input has only one stone',
      'When the last two stones differ',
      'When the input has an odd number of stones',
    ],
    correct: 0,
    explanation:
      'Two equal stones destroy each other, so the pile ends up empty and has no first item. The check returns 0 in that case. With one stone in the input, the loop does not run and that stone is the answer.',
  },
  {
    question: 'Why does the Python code put `-s` in the heap and not `s`?',
    difficulty: 'Medium',
    answers: [
      '`heapq` runs faster on negative numbers',
      '`heapq` always pops the smallest item first',
      '`heapify` accepts only negative numbers',
      'The minus sign marks stones that were smashed',
    ],
    correct: 1,
    explanation:
      'We need the heaviest stone first. With the sign flipped, the heaviest stone becomes the smallest number: 6 becomes -6, which is below -4. The code flips the sign back after each pop.',
    solution: 'Max-heap',
  },
  {
    question: 'You remove the check `y > x`, so the code always pushes `y - x` back, even when it is 0. What happens to the result?',
    difficulty: 'Hard',
    answers: [
      'It becomes 0 for every possible input',
      'It is wrong when two stones are equal',
      'It stays right, but there may be extra rounds',
      'There is no result, because the loop never ends',
    ],
    correct: 2,
    explanation:
      'A stone of weight 0 changes nothing: smashing `y` with 0 gives `y` back. Each round still removes one stone, so the loop ends. If everything is destroyed, a 0 is left, and 0 is the right answer.',
  },
  {
    question: 'Follow-up: there are very many stones, but every weight is at most 100. How can you avoid the O(log n) heap operations?',
    difficulty: 'Hard',
    answers: [
      'Sort the stones once, and smash them from left to right',
      'Keep the stones in a queue, and smash the front two',
      'Track only the heaviest stone, and subtract the others from it',
      'Count the stones of each weight, and walk down from 100',
    ],
    correct: 3,
    explanation:
      'With 101 counters, equal stones cancel in pairs in one step. A new stone `y - x` is lighter than `y`, so it goes into a counter further down. The time is O(n + W), where W is the largest weight.',
  },
];
