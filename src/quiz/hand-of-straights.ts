import type { QuizQuestion } from '../types/quiz';

export const handOfStraights: QuizQuestion[] = [
  {
    question: 'Why must the smallest card left start a new group?',
    difficulty: 'Easy',
    answers: [
      'It is always the card with the most copies',
      'No smaller card is left to come before it',
      'Its group is always the shortest one',
      'The next higher card is always in the hand',
    ],
    correct: 1,
    explanation:
      'Each card belongs to a group of consecutive values. If the smallest card were not the first in its group, the group would need a card that is one lower. No such card is left. So there is no choice to make.',
  },
  {
    question: 'What does `need` stand for?',
    difficulty: 'Easy',
    answers: [
      'How many cards are missing from the group',
      'How many cards one full group must hold',
      'How many groups are still left to build',
      'How many groups must begin with the card `start`',
    ],
    correct: 3,
    explanation:
      '`need` is the number of cards with the value `start` that are left. Each of them must be the first card of its own group. So the code takes `need` copies of each value in the group at once.',
    solution: 'Count map',
  },
  {
    question: 'The sort takes only O(n log n). Why is the whole solution O(n²)?',
    difficulty: 'Medium',
    answers: [
      'Finding and removing a card can cost O(n) each time',
      'The cards are sorted again after each group is built',
      'Each card is compared with all cards in its own group',
      'The copy of the hand is made again for each new group',
    ],
    correct: 0,
    explanation:
      'The array can hold up to `n` cards. To remove one, the code searches for it and then moves the later cards one place left. It does this for each of the `n` cards. The sort and the copy happen only once.',
    solution: 'Sort and remove',
  },
  {
    question: 'For `hand = [1, 1, 2, 2, 3, 4]` and `groupSize = 3`, what happens in the count map solution?',
    difficulty: 'Medium',
    answers: [
      'It returns `false` at `x = 4`',
      'It returns `false` at the first check',
      'It returns `false` at `x = 3`',
      'It returns `true` after two groups',
    ],
    correct: 2,
    explanation:
      'The length 6 fits groups of 3. There are two 1s, so `need` is 2. The code takes two 1s and two 2s. But there is only one 3, so it returns `false`.',
    solution: 'Count map',
  },
  {
    question: 'In the JavaScript code, what goes wrong if you call `sort()` without `(a, b) => a - b`?',
    difficulty: 'Medium',
    answers: [
      '10 comes before 2, since the largest number goes first',
      'The cards stay as they are, since `sort` accepts only text',
      '10 comes before 2, since numbers are compared as text',
      'The cards with equal values are joined into a single card',
    ],
    correct: 2,
    explanation:
      'By default, JavaScript turns each item into a string and compares the strings. `"10"` comes before `"2"`, because `"1"` comes before `"2"`. Then the first card may not be the smallest one, and the greedy idea fails.',
  },
  {
    question: 'You remove the first check, `hand.length % groupSize`. What changes in the results?',
    difficulty: 'Hard',
    answers: [
      'Nothing, since a group with a missing card still fails',
      'Some hands with leftover cards now return `true`',
      'Some hands now make the loop run without an end',
      'Only hands with repeated values now return `false`',
    ],
    correct: 0,
    explanation:
      'The code returns `true` only if each card ends up in a full group. Then the number of cards is a multiple of `groupSize` anyway. For `[1, 2, 3]` with groups of 2, the 3 starts a group and no 4 is found. So the check is only a fast exit.',
  },
  {
    question: 'The count map solution has a loop over `groupSize` inside a loop over the values. Why does this not make it O(n · groupSize)?',
    difficulty: 'Hard',
    answers: [
      'Each inner loop runs only for the smallest card value',
      'The value of `groupSize` is a constant in this problem',
      'The sort puts the cards of a group next to each other',
      'Each full inner loop uses up at least `groupSize` cards',
    ],
    correct: 3,
    explanation:
      'The inner loop runs only when `need` is 1 or more. It then takes `need` cards for each of `groupSize` values. The hand has `n` cards, so all the full loops together take at most `n` steps. One loop may stop early, but then the function ends.',
    solution: 'Count map',
  },
];
