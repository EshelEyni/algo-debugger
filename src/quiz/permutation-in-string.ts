import type { QuizQuestion } from '../types/quiz';

export const permutationInString: QuizQuestion[] = [
  {
    question: 'Why do both solutions look only at windows with the length of `s1`?',
    difficulty: 'Easy',
    answers: [
      'Shorter windows would take more time to check',
      'Longer windows do not fit into the 26 counts',
      'A permutation has the same length as the original',
      'The problem gives a fixed window length k',
    ],
    correct: 2,
    explanation:
      'A permutation only changes the order of the letters. It does not add or remove any. So the match in `s2` must be exactly as long as `s1`.',
  },
  {
    question: 'For `s1 = "banana"`, what is `need[0]`?',
    difficulty: 'Easy',
    answers: ['3', '1', '0', '2'],
    correct: 0,
    explanation:
      'Index 0 stands for the letter `a`, and `need` counts letters. `"banana"` has three `a`s. The letter `b` is at index 1, and its count is 1.',
    solution: 'Sliding counts',
  },
  {
    question: 'What work does the first solution repeat that the second one avoids?',
    difficulty: 'Medium',
    answers: [
      'It sorts `s1` again for each window, though it never changes',
      'It sorts each window again, though only two letters changed',
      'It checks windows again that it has already compared before',
      'It reads all of `s2` again each time the window moves',
    ],
    correct: 1,
    explanation:
      'Neighbor windows share all letters but two: one leaves and one enters. The first solution still sorts the whole window, which costs O(m log m). The second only changes two counts. `s1` is sorted just once.',
    solution: 'Sort each window',
  },
  {
    question: '`s1` has length 3, and the loop is at `r = 5`. Which index of `s2` leaves the window?',
    difficulty: 'Medium',
    answers: ['3', '1', '5', '2'],
    correct: 3,
    explanation:
      'The code removes index `r - s1.length`, so 5 - 3 = 2. The new window covers indexes 3, 4 and 5, which is 3 letters. If you removed index 3, the counts would no longer match the window.',
    solution: 'Sliding counts',
  },
  {
    question: 'In the JavaScript code, why does it compare `need.join()` with `have.join()` and not `need === have`?',
    difficulty: 'Medium',
    answers: [
      '`===` checks if both are the same array, not the same content',
      '`===` compares only the first item of each of the arrays',
      '`===` first sorts the arrays, which would lose the letters',
      '`===` throws an error when both of its sides are arrays',
    ],
    correct: 0,
    explanation:
      '`need` and `have` are two separate arrays, so `need === have` is always `false`. Joined, they are strings, and `===` compares strings by content. In Python, `==` on lists already compares item by item.',
    solution: 'Sliding counts',
  },
  {
    question: 'You delete the comparison that stands before the second loop. For `s1 = "ab"`, which `s2` now gives a wrong result?',
    difficulty: 'Hard',
    answers: ['`"cbad"`', '`"cdba"`', '`"bacd"`', '`"cdef"`'],
    correct: 2,
    explanation:
      'The second loop compares only after it slides the window. So the first window, `ba`, is never compared, and the function returns `false`. In `"cbad"` and `"cdba"` the match comes later, so the loop still finds it.',
    solution: 'Sliding counts',
  },
  {
    question: 'Each step compares all 26 counts. How can you avoid that?',
    difficulty: 'Hard',
    answers: [
      'Compare the two arrays only when the new letter is in `s1`',
      'Track how many of the 26 counts match, and update that number',
      'Keep the sum of the counts in the window, and compare the sums',
      'Sort the 26 counts once, and then compare them by binary search',
    ],
    correct: 1,
    explanation:
      'One step changes only two letters, so at most two counts can start or stop matching. Update the number of matches for those two. If it is 26, the window is a permutation. The sums are always equal, because both windows have the same length.',
    solution: 'Sliding counts',
  },
];
