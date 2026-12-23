import type { QuizQuestion } from '../types/quiz';

export const mergeTripletsToFormTargetTriplet: QuizQuestion[] = [
  {
    question: 'What does each value of `mask` stand for?',
    difficulty: 'Easy',
    answers: [
      'One position inside a triplet',
      'One choice of which triplets to merge',
      'One order in which to merge',
      'One pair of triplets to merge',
    ],
    correct: 1,
    explanation:
      'Bit `i` of `mask` says if triplet `i` is in the subset. With 3 triplets, the mask 5 is `101` in binary. It picks triplets 0 and 2. The order does not matter, because the max is the same in any order.',
    solution: 'Brute force (every subset)',
  },
  {
    question: 'Why does the code skip a triplet that has a value above the target?',
    difficulty: 'Easy',
    answers: [
      'A merge takes the max, so the value could never go down again',
      'A merge adds the values, so the sum would be too high',
      'Another triplet can always give the same values without it',
      'The other two values of the triplet must be too high as well',
    ],
    correct: 0,
    explanation:
      'Merging keeps the larger value at each position. Once a value is above the target, every later merge keeps it there or makes it higher. So this triplet can never be part of the answer, even if its other values fit.',
    solution: 'Greedy',
  },
  {
    question: 'The target is `[3, 4, 5]`. The triplets are `[3, 1, 2]`, `[1, 4, 6]`, `[2, 4, 1]` and `[1, 2, 5]`. Which ones set a position in `good` to true?',
    difficulty: 'Medium',
    answers: ['The 1st, 2nd and 4th', 'The 1st and 2nd only', 'The 1st, 3rd and 4th', 'All four of them'],
    correct: 2,
    explanation:
      'The 2nd triplet has a 6, which is above 5, so it is skipped. Its 4 does not count. The 1st gives the 3, the 3rd gives the 4, and the 4th gives the 5. So the result is `true`.',
    solution: 'Greedy',
  },
  {
    question: 'The code never builds the merged triplet. Why are three flags enough?',
    difficulty: 'Medium',
    answers: [
      'The triplets are sorted, so the last safe one is the result',
      'No safe triplet passes the target, so only exact hits matter',
      'Each safe triplet matches the target in at least one position',
      'Merging the same triplet twice would give a different result',
    ],
    correct: 1,
    explanation:
      'After the skip, no value is above the target. So the max at a position equals the target exactly when some safe triplet has that value there. A safe triplet may match nothing, like `[1, 1, 1]`. That does no harm.',
    solution: 'Greedy',
  },
  {
    question: 'The target can be formed. What is the most triplets you can need, if you choose them well?',
    difficulty: 'Medium',
    answers: ['1', '2', 'All of them', '3'],
    correct: 3,
    explanation:
      'For each position, pick one safe triplet that has the target value there. That is 3 triplets at most. Sometimes all 3 are needed: `[5, 1, 1]`, `[1, 5, 1]` and `[1, 1, 5]` for the target `[5, 5, 5]`.',
  },
  {
    question: 'You remove the check that skips triplets. With `target = [7, 2, 3]`, which triplets now give a wrong result?',
    difficulty: 'Hard',
    answers: ['`[[1, 2, 3], [7, 1, 1]]`', '`[[8, 2, 3], [1, 1, 1]]`', '`[[7, 9, 9], [1, 1, 1]]`', '`[[7, 9, 1], [1, 2, 3]]`'],
    correct: 3,
    explanation:
      'The first triplet has the 7, and the second has the 2 and the 3. So all three flags become true. But the real merge is `[7, 9, 3]`, so the answer must be `false`. In the other three inputs, the result stays right without the check.',
    solution: 'Greedy',
  },
  {
    question: 'Follow-up: a merge now takes the min at each position, not the max. What must change in the greedy code?',
    difficulty: 'Hard',
    answers: [
      'Skip triplets with no value equal to the target',
      'Skip triplets with a value below the target',
      'Start all flags as true and turn them off',
      'Nothing, since the check works both ways',
    ],
    correct: 1,
    explanation:
      'With min, a value can only go down. So a value below the target can never come back up, and that triplet is unsafe. A value above the target is now fine. The three flags stay the same.',
    solution: 'Greedy',
  },
];
