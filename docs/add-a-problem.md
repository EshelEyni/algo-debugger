# Adding a new problem with AI

Each problem is one TypeScript file in `src/problems/`. You generate it with an AI, paste it in, and check it.

## Steps

1. Open a chat with an AI.
2. Copy the prompt below into the chat.
3. Attach (or paste) these two files from this project:
   - `src/types/trace.ts` — the data format
   - `src/problems/contains-duplicate.ts` — a complete example with two solutions (sorting and a hash set)
4. Paste the problem statement and examples where the prompt says so. Fill in the roadmap line too. Copy the
   title, topic and difficulty from `src/problems/roadmap.ts`. The id is the title in lowercase with dashes:
   "Two Sum" → `two-sum`, "Pow(x, n)" → `pow-x-n`. The explorer lists all 150 problems by this id,
   and a problem turns clickable once a file with the same id exists.
5. Save the AI's answer as `src/problems/<problem-id>.ts`.
6. Register it in `src/problems/index.ts`:
   ```ts
   import { twoSum } from './two-sum';
   export const problems: Problem[] = [containsDuplicate, twoSum];
   ```
7. Run the checks:
   ```
   npm run check
   npm run typecheck
   ```
8. Fix any errors (or paste them back to the AI), then run `npm run dev` and watch it.
9. Add a runnable C program for each solution in `code-solutions/`. The app shows only the solution
   function. This program adds a `main` with the test arrays, so you can compile it and run it on its own.
   - Folder: `code-solutions/<topic>/<problem-id>/<solution>/`. Write the topic in lowercase with dashes,
     with `&` spelled as "and": "Arrays & Hashing" → `arrays-and-hashing`. Name the solution folder after
     its idea: `sorting`, `hash-set`, `two-pointers`.
   - Copy `main.c` and `build.bat` from `code-solutions/arrays-and-hashing/contains-duplicate/sorting/`.
   - In `main.c`, replace the solution with the exact code from the problem file. Replace the test arrays
     in `main` with the problem's test cases and expected results.
   - In `build.bat`, change the `/Fe:` name to `<problem-id>-<solution>.exe`.
   - Run `npm run c -- <problem-id>`. It builds and runs every solution of the problem. Every case must
     print PASS, and the compiler must print no warnings.
   - Add a row to the table in `code-solutions/README.md`.

The debugger also shows validation issues in red in the left panel.

---

## The prompt

Copy everything between the lines.

---

You are writing a data file for an algorithm debugger app. The app runs no code. It replays a pre-recorded run of a C solution, step by step, like a debugger, and shows an animation next to it.

I attached two files:
- `trace.ts` — the TypeScript types. Your file must match them exactly.
- `contains-duplicate.ts` — a complete, correct example with two solutions. Follow its style.

**The problem:**

```
<PASTE THE PROBLEM TITLE, STATEMENT, EXAMPLES AND CONSTRAINTS HERE>
```

Use exactly these values. They come from the app's roadmap:
`id: "<ID>"`, `title: "<TITLE>"`, `category: "<TOPIC>"`, `difficulty: "<Easy | Medium | Hard>"`

**Write `src/problems/<problem-id>.ts`.** Follow these rules.

The solution:
1. Write the optimal solution in **C** (C99). Use the standard library only (`stdlib.h`, `stdbool.h`, `string.h`).
2. Keep it short and readable. Put each statement on its own line, so each step can point to one line.
3. Put `return` statements on their own line inside braces, so the return gets its own step.
4. Before the object, add a comment that lists the line numbers of the main function, like the example does.

The steps:
5. `line` is the line the debugger is paused on. The line has **not run yet**. Values in `vars` are the values **before** that line runs.
6. Make one step for each line that runs, in order. Treat library calls (like `qsort`) as one step.
7. A `for` loop line gets its own step each time its condition is checked. The first check says "loop starts with i = …". Later checks say "i++ makes i = …".
8. `vars` lists **every** variable in scope at that moment. A loop variable appears only after its loop starts, and disappears after the loop ends.
9. C arrays are JSON arrays in `vars`. Use the same name as in the code. A C string is an array of one-letter
   strings: `s = "jar"` is `['j', 'a', 'r']`. Watch expressions treat a one-letter string as a C char, so
   `s[i] - 'a'` works.
10. Set `iteration` (1, 2, 3, …) on every step inside a loop iteration, including the condition check that starts it. Leave it out for the final failed condition check and for steps outside the loop.
11. The last step is the function's closing brace `}` and sets `returned`. It must equal the test case's `expected`. Variables that went out of scope are gone.
12. `note` is one or two short, plain sentences. Say what happens and the concrete values, e.g. "Compare nums[2] = 3 with nums[1] = 2. They are not equal."

The animation (`visual`):
13. Show every array the algorithm works on. Use the variable name as `id` and `label`.
14. Add `pointers` for index variables (like `i`, `left`, `right`). Name them like the code (`i`, `i - 1`). Keep each pointer's color the same in every step.
15. Use `cells` to color cells: `compare` for cells being compared now, `match` for a found answer, `mismatch` for a failed check, `done` for cells already handled, `dim` for cells that do not matter, `active` for "the whole array is being worked on".
16. Use `lifted` for the cells being compared or read right now.
17. If cells move (sorting, swapping), give every cell an id in `ids`. A value keeps its id when it moves. Otherwise you may leave `ids` out.
18. Use `message` for big moments only: "Sorting…", "Duplicate found: 3", "Returned true".
19. If an array changes in `vars`, the visual `values` must change the same way.

The problem object:
20. The problem object holds `id`, `title`, `difficulty`, `category`, `url`, `description` and `solutions`. Each item in `solutions` is a `Solution`: `name`, `approach`, `complexity`, `code`, `functionName`, `watch`, `iterationColumns` and `cases`. Write one solution unless I ask for more. Name it after its idea, e.g. `"Hash set"` or `"Two pointers"`. The code tab shows it as a file name (`hash_set.c`).
21. `watch`: 2 to 4 expressions that help most while stepping (e.g. `nums[i]`, `target - nums[i]`). Allowed syntax: variables, numbers, char literals like `'a'`, `a[b]`, `+ - * / %`, comparisons, `== !=`, `&& || !`, parentheses.
22. `iterationColumns`: the loop variable first, then the values that change each iteration.
23. Test cases: include every official example. Add one more case if the examples miss an interesting path (for example, unsorted input, an empty array, or an early return).

Output only the TypeScript file, in one code block. No extra explanation.

---

## Adding another solution to a problem

A problem can have several solutions, for example sorting and a hash set. The debugger shows one code tab per solution, and the Description tab lists them with their complexity. Each solution has its own steps, so give it its own test cases. Use the same test-case names as the first solution where you can. Then switching tabs keeps you on the same case.

1. Use the same prompt, but replace the line "Write `src/problems/<problem-id>.ts`" with:
   "Here is my current `src/problems/<problem-id>.ts`. Add a second solution: **<the idea, e.g. a hash set>**. Keep the existing solution unchanged. Add the new `Solution` object and append it to `solutions`."
2. Attach the current problem file as well.
3. Run `npm run check`. With several solutions, every message starts with the solution name, e.g. `solution "Hash set", case 2 "Example 2", step 7`.
4. Add a runnable C program for the new solution, in its own folder next to the first one (step 9 above).
   For example: `code-solutions/arrays-and-hashing/contains-duplicate/hash-set/`.

Breakpoints, Watch expressions and progress are kept per solution. A problem gets its ✓ in the list once you stepped every test case of every solution to the end.

**Tip: generate long runs with a script.** A hash table or a long loop makes many steps. Hand-written steps then get error-prone. You can instead write a short script that runs the algorithm in JavaScript and prints the steps. The hash-set steps in `contains-duplicate.ts` were made this way. Unit tests in `src/engine/engine.test.ts` then check them against the real algorithm.

---

## Tips

- **Big inputs make long files.** Keep test inputs small (4 to 8 elements). That is enough to see the algorithm.
- **Ask for a self-check.** After the AI answers, send: "Re-check every step: are `line`, `vars`, and `visual` consistent with the code? Fix any mistake."
- **Validator errors are precise.** Paste the output of `npm run check` back to the AI and ask it to fix exactly those steps.
- **Hash tables as arrays.** A hash table in C is just arrays. Draw them with the array visual, like the hash-set solution of Contains Duplicate: a `keys` array and a `used` array with the same size, and an `h` pointer for the slot being probed. Dim the empty slots.
- **Long arrays and letter indexes.** Arrays with 13 or more cells use small cells, so a 26-letter count array
  fits. Set `indexLabels` to show text under the cells instead of 0, 1, 2, like `a` to `z` in Valid Anagram.
- **New visual types.** The animation currently draws arrays and pointers. Problems that need a stack, linked list, tree or graph will need a new visual block in `src/types/trace.ts` and `src/animation/`. Add that once, and every later problem of that kind can use it.
