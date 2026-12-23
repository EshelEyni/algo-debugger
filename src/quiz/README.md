# Interview questions

Each file in this folder holds the interview questions for one problem.
The app shows them in a quiz. Open a problem, go to the Description tab, and click **Interview questions**.

## Add questions for a problem

1. Create `src/quiz/<problem-id>.ts`. Use the problem's id from `src/problems/roadmap.ts`, e.g. `two-sum.ts`.
2. Export a `QuizQuestion[]` (the type is in `src/types/quiz.ts`):

   ```ts
   import type { QuizQuestion } from '../types/quiz';

   export const twoSum: QuizQuestion[] = [
     {
       question: 'What does the hash map store in the one-pass solution?',
       difficulty: 'Easy', // 'Easy', 'Medium' or 'Hard'
       answers: ['Each number → its index', 'Each index → its number', 'Only the target', 'Every pair sum'],
       correct: 0,
       explanation: 'For each `num`, we look up `target - num`. So we need to find a number fast and get its index back.',
       solution: 'Hash map', // optional: must match a solution name in the problem file
     },
   ];
   ```

3. Register it in `src/quiz/index.ts`: import it and add one line to `quizzes`.
   We register files by hand, not with `import.meta.glob`, because `npm run check` runs in Node (tsx), where `import.meta.glob` does not exist.
4. Run `npm run check`.

To add a question to a problem that already has a file, just edit that file. Nothing else changes.

## Rules

- Exactly four answers. None empty. All different.
- `correct` is the index (0–3) of the right answer. Write the answers in any order: the app shuffles them each time.
- `question` and `explanation` are not empty. Text in backticks shows as code.
- `difficulty` is `'Easy'`, `'Medium'` or `'Hard'`. It is about the question, not the problem. The quiz shows it as a badge.
- Questions show in the order they are written, so go from easy to hard. `npm run check` warns if they are out of order.
- `solution` is optional. If set, it must match a solution's `name` in the problem file, e.g. `"Sorting"`.

`npm run check` checks all of this. It also warns if the problem has no problem file yet. That is allowed, but the questions only show in the app once the problem exists.
