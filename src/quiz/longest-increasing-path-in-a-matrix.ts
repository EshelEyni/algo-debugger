import type { QuizQuestion } from '../types/quiz';

export const longestIncreasingPathInAMatrix: QuizQuestion[] = [
  {
    question: 'Why does the search not need to mark the cells of the current path as visited?',
    difficulty: 'Easy',
    answers: [
      'The four directions never lead back to the same cell',
      'The matrix has no two cells with the same value',
      'The values always rise, so a path cannot return to a cell',
      'The path is always shorter than the number of rows',
    ],
    correct: 2,
    explanation:
      'To come back to a cell, the path would have to go down in value at some point. That is not allowed. Equal values may appear in the matrix, but a path cannot step between them.',
  },
  {
    question: 'What does `memo[r][c]` store?',
    difficulty: 'Easy',
    answers: [
      'The number of times that the cell was visited',
      'The longest increasing path that starts at that cell',
      'The longest increasing path that ends at that cell',
      'The number of bigger neighbors of that cell',
    ],
    correct: 1,
    explanation:
      'The code looks at the bigger neighbors and adds 1 to the best of them. So the path goes upward from the cell. A value of 0 means that the cell is not solved yet.',
    solution: 'DFS with memo',
  },
  {
    question: 'What does it mean when a cell comes off the stack with `ready` set to true?',
    difficulty: 'Medium',
    answers: [
      'All of its bigger neighbors are solved by now',
      'All of its smaller neighbors are solved by now',
      'Its own value is already stored in `memo`',
      'It is the last cell of an increasing path',
    ],
    correct: 0,
    explanation:
      'The cell is pushed back first, and its unsolved bigger neighbors go on top. A stack handles the top first. So when the cell returns, its neighbors are done, and it can take 1 + the best of them.',
    solution: 'DFS with memo',
  },
  {
    question: 'In the topological solution, which cells are in the first queue?',
    difficulty: 'Medium',
    answers: [
      'Cells with no bigger neighbor',
      'Cells with no smaller neighbor',
      'Cells on the edge of the matrix',
      'Only the cell with the smallest value',
    ],
    correct: 1,
    explanation:
      '`smaller[r][c]` counts the neighbors with a smaller value. If it is 0, no path can enter the cell, so a path can only start there. There can be many such cells, not just the smallest one.',
    solution: 'Topological layers',
  },
  {
    question: 'Each cell has four neighbors. Why is the time with the memo O(rows · cols)?',
    difficulty: 'Medium',
    answers: [
      'Each cell is reached from only one of its neighbors',
      'Each path visits every cell of the matrix only once',
      'Each cell is solved once, with a fixed amount of work',
      'Each start cell stops after at most four steps',
    ],
    correct: 2,
    explanation:
      'A solved cell is never expanded again. Its value is just read from `memo`. Checking four neighbors is constant work. Without the memo, the same paths would be walked again from many cells, which can be exponential.',
    solution: 'DFS with memo',
  },
  {
    question: 'For `[[1, 2], [4, 3]]`, both the 1 and the 3 push the cell with the 4 onto the stack. Why is it not solved twice?',
    difficulty: 'Hard',
    answers: [
      'The code removes the first copy before it adds another',
      'For the older copy, `ready` is true, so the code skips it',
      'The second push replaces the first one on the stack',
      'For the older copy, `memo` is above 0, so the code skips it',
    ],
    correct: 3,
    explanation:
      'Both the 1 and the 3 push the 4, because it is not solved at that moment. The copy on top is solved first. When the older copy comes off the stack, `memo[r][c] > 0` is true, and `continue` skips it.',
    solution: 'DFS with memo',
  },
  {
    question: 'Follow-up: a path may now also step between equal values, but may not visit a cell twice. Why do both solutions break?',
    difficulty: 'Hard',
    answers: [
      'Equal neighbors are too many to fit in the queue',
      'Equal neighbors point at each other, so there are cycles',
      'Equal neighbors make every path the same length',
      'Equal neighbors always belong to the same layer',
    ],
    correct: 1,
    explanation:
      'Both solutions need an order in which each cell comes after the cells it depends on. With two equal neighbors, each depends on the other. In the topological version, their counts never reach 0. The DFS would push the two cells again and again, and never end.',
  },
];
