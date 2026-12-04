# Adding a new problem with AI

Each problem is one TypeScript file in `src/problems/`. It holds real JavaScript solutions and test inputs.
It holds **no steps**. The app runs each solution on each test case and records every step itself
(see `src/engine/tracer.ts`). So the AI can't invent a wrong step: what you see is what the code did.

## Steps

1. Open a chat with an AI.
2. Copy the prompt below into the chat.
3. Attach (or paste) these two files from this project:
   - `src/types/trace.ts`: the data format
   - `src/problems/contains-duplicate.ts`: a complete example with two solutions (sorting and a Set)
4. Paste the problem statement and examples where the prompt says so. Fill in the roadmap line too. Copy the
   title, topic and difficulty from `src/problems/roadmap.ts`. The id is the title in lowercase with dashes:
   "Two Sum" → `two-sum`, "Pow(x, n)" → `pow-x-n`. The explorer lists all 150 problems by this id,
   and a problem turns clickable once a file with the same id exists.
5. Save the AI's answer as `src/problems/<problem-id>.ts`.
6. Register it in `src/problems/index.ts`:
   ```ts
   import { twoSum } from './two-sum';
   export const problems: Problem[] = [containsDuplicate, validAnagram, twoSum];
   ```
7. Run the checks:
   ```
   npm run check
   npm run typecheck
   ```
   `npm run check` runs every solution. It fails if the code throws, never ends, or returns something
   other than `expected`.
8. Fix any errors (or paste them back to the AI), then run `npm run dev` and step through it.

The debugger also shows validation issues in red in the left panel.

---

## The prompt

Copy everything between the lines.

---

You are writing a problem file for an algorithm debugger app. The app runs a JavaScript solution on test inputs,
records every line, and lets the user step through it like a debugger, with an animation next to it.

I attached two files:
- `trace.ts`: the TypeScript types. Your file must match them exactly.
- `contains-duplicate.ts`: a complete, correct example with two solutions. Follow its style.

**The problem:**

```
<PASTE THE PROBLEM TITLE, STATEMENT, EXAMPLES AND CONSTRAINTS HERE>
```

Use exactly these values. They come from the app's roadmap:
`id: "<ID>"`, `title: "<TITLE>"`, `category: "<TOPIC>"`, `difficulty: "<Easy | Medium | Hard>"`

**Write `src/problems/<problem-id>.ts`.** Follow these rules.

The solution code (`code`):
1. Write the optimal solution in plain modern JavaScript, as `function <name>(...) { ... }`. No TypeScript in `code`.
2. Keep it short and readable. Put each statement on its own line, so each step points to one line.
3. Always use braces for `if`, `for` and `while` bodies, and put `return` on its own line.
4. Prefer clear loops (`for (let i = 0; ...)` or `for (const x of xs)`) over chains like `reduce`. A whole
   `map`/`filter`/`sort` call is one step, so the user can't see inside it.
5. Use only the main function and, if needed, small helper functions in the same `code` string. Only the main
   function is stepped. Helpers run inside the line that calls them.

The test cases (`cases`):
6. Include every official example. Add one more case if the examples miss an interesting path
   (an early return, an empty input, a tie).
7. `args` lists the arguments in order. `expected` is the correct return value.
8. Keep inputs small (4 to 8 elements), so a run has a few dozen steps.

The animation (`visualize`):
9. `visualize(ctx)` returns a `Visual` from the real values in `ctx.vars`. It must not compute the answer
   itself. It only draws what the variables hold at this step.
10. Draw every array the algorithm works on. Use the variable name as `id` and `label`. Draw a string as its
    letters (`s.split('')`). Draw a Set as an array of its values, and a Map as its values with
    `indexLabels` set to its keys.
11. Add `pointers` for index variables (like `i`, `left`, `right`). Name them like the code. Keep each pointer's
    color the same in every step. A `for...of` loop has no index: use `ctx.loop.index` when `ctx.loop.line`
    is that loop's line.
12. Use `cells` to color cells: `compare` for cells being compared now, `match` for a found answer, `mismatch`
    for a failed check, `done` for cells already handled, `dim` for cells that do not matter, `active` for
    "the whole array is being worked on". Use `ctx.kind === 'test'` and `ctx.cond` to color an if check.
13. Use `lifted` for the cells being compared or read right now.
14. If cells move (sorting), give every cell an id in `ids`. `occurrenceIds(values)` from `../engine/runner`
    does this. A value keeps its id when it moves.
15. Use `message` for big moments only: "Sorting…", "Duplicate found: 3", and "Returned true" when `ctx.done`.

The problem object:
16. Export `defineProblem({ id, title, difficulty, category, url, description, solutions })`.
    Each solution is a `SolutionSource`: `name`, `approach`, `complexity`, `code`, `functionName`, `watch`,
    `iterationColumns`, `cases`, `visualize`. Write one solution unless I ask for more. Name it after its idea,
    e.g. `"Hash set"` or `"Two pointers"`. The code tab shows it as a file name (`hash_set.js`).
17. `watch`: 2 to 4 JavaScript expressions that help most while stepping (e.g. `nums[i]`, `seen.has(num)`).
18. `iterationColumns`: the loop variable first, then the values that change each pass.
19. Notes are automatic ("Check i < nums.length: true, so keep looping", "After it: seen: added 3").
    Add `note(ctx)` only if a step needs a better explanation. Return undefined to keep the automatic note.

Output only the TypeScript file, in one code block. No extra explanation.

---

## Adding another solution to a problem

A problem can have several solutions, for example sorting and a Set. The debugger shows one code tab per solution,
and the Description tab lists them with their complexity. Solutions can share the same `cases` list. Then
switching tabs keeps you on the same test case.

1. Use the same prompt, but replace the line "Write `src/problems/<problem-id>.ts`" with:
   "Here is my current `src/problems/<problem-id>.ts`. Add a second solution: **<the idea, e.g. a hash set>**. Keep the existing solution unchanged. Add the new `SolutionSource` object and append it to `solutions`."
2. Attach the current problem file as well.
3. Run `npm run check`. With several solutions, every message starts with the solution name, e.g.
   `solution "Hash set", case 2 "Example 2"`.

Breakpoints, Watch expressions and progress are kept per solution. A problem gets its ✓ in the list once you
stepped every test case of every solution to the end.

---

## Tips

- **Read the error.** `npm run check` prints the real error the code threw, e.g. `TypeError: ... is not a function`,
  or the wrong return value. Paste it back to the AI.
- **Changing the code changes the steps.** There is nothing else to update: the next run records new steps.
- **Long arrays and letter indexes.** Arrays with 13 or more cells use small cells. Set `indexLabels` to show
  text under the cells instead of 0, 1, 2, like the letters under the Map in Valid Anagram. Set `compact: true`
  to use small cells for a short array too, like the 9 rows of the board in Valid Sudoku.
- **New visual types.** The animation currently draws arrays and pointers. Problems that need a stack, linked list,
  tree or graph will need a new visual block in `src/types/trace.ts` and `src/animation/`. Add that once, and every
  later problem of that kind can use it.
- **Extra animations.** A problem can add an optional extra animation view, like the rain in
  Trapping Rain Water. Pass a `scene` as the 4th argument of `visual(ctx, arrays, message, scene)`. The animation
  window then shows tabs in its header to switch between the steps and this view. To add a new kind, add it to `Scene` in `src/types/trace.ts` and a view
  in `src/animation/scenes/`. Like the arrays, a scene only draws what the code has done so far.
- **Practicing C.** The app is for algorithm logic in JavaScript. To practice C, write the solution as a separate
  program in `code-solutions/` and run it with a real compiler (see `code-solutions/README.md`).
