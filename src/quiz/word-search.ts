import type { QuizQuestion } from '../types/quiz';

export const wordSearch: QuizQuestion[] = [
  {
    question: 'Both solutions remember the cells of the current path. Why?',
    difficulty: 'Easy',
    answers: [
      'The function must return the path it found',
      'A cell may be used only once in the word',
      'The search must visit each cell of the board',
      'Two words may not share the same cell',
    ],
    correct: 1,
    explanation:
      'Take the board `[["A", "B"]]` and the word `ABA`. Without this memory, the search could go from A to B and back to the same A. It would return true, which is wrong.',
  },
  {
    question: 'L is the length of the word. Where does the 4^L in the time bound come from?',
    difficulty: 'Easy',
    answers: [
      'Each search can start from the 4 corners of the board',
      'Each cell is visited at most 4 times in total',
      'Each letter is compared with 4 letters of the word',
      'Each letter has up to 4 neighbor cells to try next',
    ],
    correct: 3,
    explanation:
      'The search tries down, up, right and left after each matched letter. So the number of paths can grow 4 times per letter. In practice most branches end at once, because the letter does not match.',
  },
  {
    question: 'Why must the code put the letter back after it leaves a cell?',
    difficulty: 'Medium',
    answers: [
      'The word must be read from the board later',
      'The stack must be empty at the end',
      'Another path may need the cell',
      'The cell must not be visited again',
    ],
    correct: 2,
    explanation:
      'The mark is only true for the current path. Another path, or a search from another start cell, may pass through the same cell. If `#` stayed there, the code could miss the word.',
    solution: 'Mark in place, then undo',
  },
  {
    question: 'This solution never undoes anything. Why is that not a problem?',
    difficulty: 'Medium',
    answers: [
      'Each stack item has its own path',
      'Each cell is visited only once',
      'The path is cleared at each dead end',
      'The path holds only the last cell',
    ],
    correct: 0,
    explanation:
      'A new list is made for each matched cell, and older lists do not change. So a dead end cannot affect the other branches. The price is the copy, which costs O(L) each time.',
    solution: 'Copy the path',
  },
  {
    question: 'The search finds `CAT` and returns true. What is different on the board after the call?',
    difficulty: 'Medium',
    answers: [
      '`C`, `A` and `T` are all replaced by `#`',
      '`C` and `A` are still replaced by `#`',
      'Every cell that was visited holds `#`',
      'Nothing, because all the letters are put back',
    ],
    correct: 1,
    explanation:
      'The function returns as soon as it matches the last letter. It never pops the leaving items of C and A. The T is matched but never marked. If the caller needs the board, restore the letters before returning.',
    solution: 'Mark in place, then undo',
  },
  {
    question: 'You push the leaving item after the neighbors, not before them. What goes wrong?',
    difficulty: 'Hard',
    answers: [
      'A cell can be used twice in one word',
      'A cell stays marked after its path ends',
      'The neighbors are never explored',
      'The search no longer ends',
    ],
    correct: 0,
    explanation:
      'A stack pops the last item first. So the letter is put back before any neighbor is explored, and the mark has no effect. For the board `[["A", "B"]]` and the word `ABA`, the code would return true.',
    solution: 'Mark in place, then undo',
  },
  {
    question: 'The board is full of `A`, with a single `B`. The word is `AAAAAAAB`. Which change helps the most?',
    difficulty: 'Hard',
    answers: [
      'Start the search only from the cells on the border',
      'Use a queue and not a stack for the search',
      'Search for the word backward, from its last letter',
      'Check the four neighbors in a random order',
    ],
    correct: 2,
    explanation:
      'From the front, every A is a possible start, and each start has a huge number of A paths. Backward, only the one B can start the search. The rule for neighbors works both ways, so the answer is the same.',
  },
];
