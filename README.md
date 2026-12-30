# Algo Debugger

A step-by-step debugger for NeetCode solutions written in JavaScript and Python, with a live animation in a second window.

Each problem holds one or more solutions, and each solution is real JavaScript code plus test inputs. When a problem opens, the app runs each solution on each test case and records a step before every line runs: the line, every variable in scope, loop checks and the return value. Nothing is written by hand, so what you see is what the code really did. The debugger then moves through the recorded run like Chrome DevTools: step forward and **back**, breakpoints, hover values, Scope, Watch and Call Stack. The animation window draws the same step from the real values, but it already shows what the highlighted line does: on `stack.pop()`, the item is gone.

How it runs the code: [src/engine/tracer.ts](src/engine/tracer.ts) for JavaScript and [src/engine/python/tracer.py](src/engine/python/tracer.py) for Python.

## Run it

```
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173). Click **Open animation** to open the second window. The two windows stay in sync. Each window has its own zoom: use `Ctrl` with `+`, `-`, `0` or the mouse wheel.

## Run it as a desktop app (Electron)

| Script | What it does |
|---|---|
| `npm run electron:dev` | Opens the app in Electron with hot reload. Edits in `src/` show up right away. |
| `npm run electron:start` | Builds, then runs the production version in Electron. |
| `npm run electron:package` | Builds a standalone app in `release/`. On Windows: `release/Algo Debugger-win32-x64/AlgoDebugger.exe`. |
| `npm run electron:install` | Windows: packages, closes the running app, installs it to `%LOCALAPPDATA%\Programs\Algo Debugger`, updates the Start menu shortcut, and opens it. The path never changes, so a taskbar pin keeps working after every update. Add `-- --no-launch` to skip opening it. |

The packaged folder is self-contained. Copy the whole folder anywhere and run `AlgoDebugger.exe`. It needs no Node and no internet.

Inside Electron:
- **Open animation** opens a second native window. Clicking it again focuses that window.
- Closing the debugger window closes the whole app.
- External links (like "Open problem") open in your normal browser.
- There is no menu bar, so F10 steps instead of opening a menu. Use **F12** for DevTools, **Ctrl+R** to reload, and **Ctrl+= / Ctrl+- / Ctrl+0** to zoom.

How it works: [electron/main.ts](electron/main.ts) serves the built `dist/` folder over a private `app://local` address. A real address (not `file://`) keeps the two windows talking to each other.

## Use it

| Action | Keys |
|---|---|
| Step | F10 or → |
| Step back | Shift+F10 or ← |
| Step into a function | F11 or Ctrl+↓ |
| Step out of a function | Shift+F11 or Ctrl+↑ |
| Resume to the next breakpoint | F8 |
| Play / pause | Space |
| Restart | Home or R |
| Jump to the end | End |
| Search problems | Ctrl K, Ctrl P or / |
| Previous / next problem | [ and ] |
| About and shortcuts | ? |
| Close a window | Esc |

- **Problems** (left panel): all 150 NeetCode problems by topic. A filled dot means the problem is added and you can open it. An empty dot means it is not added yet, so it is dimmed and you cannot pick it. A ✓ means you stepped every test case of every solution to the end.
- The **breadcrumb** at the top shows where you are. Click the topic to jump to it in the list. Click the title to search.
- **Solutions**: a problem can have several solutions, e.g. Contains Duplicate has `sorting.js` and `hash_set.js`. Switch between them with the file tabs above the code, or in the Description tab. Breakpoints and Watch expressions are kept per solution.
- **JavaScript / Python**: the switch above the code shows and runs the same solution in the other language. Python is dimmed when a solution has no Python version yet. The app remembers your choice. Python (about 13 MB) loads the first time you pick it.
- **Description** (second tab on the left): the problem statement, the solutions with their complexity, test cases, and the approach of the open solution. Switch test cases in the toolbar too.
- **Your own examples**: click **+** next to the test cases, type an input (e.g. `[7, 12]`) and press Enter. It runs in both solutions and both languages, and it stays after a refresh. The pencil changes or deletes it. Nobody wrote down the right answer for it, so the app shows what the code returned. It is not available in three problems, because their input can't be typed as a list: Linked List Cycle, Copy List With Random Pointer and Clone Graph.
- Click a **line number** to add or remove a breakpoint. Play and Resume stop on breakpoints.
- Click the **code** of a line that starts a branch (an `if`, `else`, loop or function) to highlight the whole branch. Click it again to clear it.
- **Hover** a variable in the code to see its value. Hover `nums` in `nums[i]` to see the element, `length` in `nums.length`, or `has` in `seen.has(num)` to see what the call returns.
- **Watch**: click `+` to add your own expression. It is real code in the open language, e.g. `Math.max(...nums)` in JavaScript or `max(nums)` in Python. It runs on a copy of the values, so it can't change the run.
- **Iterations**: one row per loop iteration. Click a row to jump to it.
- **Console**: the log of every step so far. Click a line to jump to it.
- The animation window has its own buttons and keys. They control the debugger.
- The two windows come to the front together: click one, and the other comes up too.
- **Info** (the ⓘ button at the bottom of the left bar, or `?`): what the app is, how to use it, who made it, and every keyboard shortcut.

### Interview questions

Quiz yourself on the open problem. In the Description tab, click **Interview questions** (next to **Mark as studied**). The button shows how many questions the problem has. It is disabled when there are none yet.

- The quiz shows one multiple-choice question at a time, with four answers. Pick with the mouse, or move with `↑` and `↓` and press `Enter`.
- `←` and `→` go to the previous and next question. You can skip a question, but the score shows only after you answer all of them.
- Drag the header to move the quiz window.
- The approach and the complexity in the Description tab are blurred while the quiz is open, because they give answers away.
- After you pick, the right answer turns green and a wrong pick turns red. An explanation appears. Press `Enter` or **Next** to go on.
- At the end you see your score and which questions you got right. The best score per problem is saved.
- The answers are shuffled each time you open the quiz. `Esc` closes it and throws the attempt away.

The questions live in `src/quiz/`, one file per problem. See [src/quiz/README.md](src/quiz/README.md) to add more.

## Your saved data

The app remembers the last problem, solution and test case you had open, your own examples, breakpoints, Watch expressions, progress, quiz scores, panel sizes and open topics. When you start the app with no `#/...` in the URL, it opens where you left off.

All of it lives in the browser's localStorage, under one key: `algo-debugger:user-data`. Nothing is sent to a server or written to a file. So on the web, each person keeps their own data in their own browser. The Electron app keeps it in its own browser storage too.

To start fresh, clear the site data in the browser (or delete that key in DevTools). If the saved value is missing, broken or blocked, the app starts with defaults instead of failing. Code: [src/debugger/userData.ts](src/debugger/userData.ts).

## Add a problem

See [docs/add-a-problem.md](docs/add-a-problem.md). In short: give an AI the prompt, the types file and the example file. It writes the JavaScript solution, the test cases and a `visualize` function, but no steps. Save its answer in `src/problems/`, register it, and run `npm run check`. The check runs the code and fails if it throws or returns the wrong answer.

The file's `id` must match the problem's id in `src/problems/roadmap.ts` (for example `two-sum`). Then the problem turns clickable in the list. `npm run check` warns when the id, title, topic or difficulty does not match the roadmap.

## Add a Python version

Python runs in the browser with [Pyodide](https://pyodide.org), which is the standard Python interpreter. It is real Python, not a translation. The files come from the app itself, so it works offline.

Add a `python` field to a solution in `src/problems/<id>.ts`. The switch then works for that solution. See [src/problems/two-sum.ts](src/problems/two-sum.ts) for a full example.

```ts
python: {
  functionName: 'two_sum',
  code: `def two_sum(nums: list[int], target: int) -> list[int]:
    index_of = {}
    ...`,
  lines: [1, 2, 3, 4, 5, 6, 8, 10],
  vars: { index_of: 'indexOf' },
  watch: ['num', 'diff in index_of'],
  iterationColumns: ['i', 'num'],
}
```

- The test cases, and the approach and complexity texts, come from the JavaScript solution. Set `approach` or `complexity` to replace them.
- `lines` and `vars` let the JavaScript `visualize()` draw the Python run. `lines` gives, for each Python line, the JavaScript line that does the same work. `vars` lists names that differ. Use 0 in `lines` for a line that is never stepped, like an import or a helper function.
- `convert` changes values that Python stores in another form, e.g. a max-heap that holds negative numbers.
- `npm run compare -- two-sum` compares the Python run with the JavaScript run: the lines it takes and what the animation draws. Every difference it prints should have a reason.
- Python keeps loop variables after a loop, and JavaScript does not. The drawing sees only the variables that JavaScript would have on that line, so the same `visualize()` works for both.
- If the Python code works differently, write its own `visualize` instead. A dict arrives as a Map, a set as a Set, None as null, and a list or tuple as an array.
- `ListNode` and `TreeNode` are already defined. Import anything else in the code, e.g. `from collections import deque`.
- `npm run check` runs every Python version and fails on a wrong answer.

Two differences from JavaScript mode: a loop variable keeps its value after the loop, as in real Python. And a float with a whole value, like `2.0`, shows as `2`.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Start the app |
| `npm run check` | Validate all problem files |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests |
| `npm run build` | Production build in `dist/` |
| `npm run icons` | Render all icons from `build/icon.svg` and `build/icon-small.svg` |
| `npm run c -- <name>` | Build and run the separate C programs in `code-solutions/` (see its README) |
| `npm run deploy` | Publish the web version to the AWS server (see [docs/deploy-aws.md](docs/deploy-aws.md)) |

## Project layout

```
index.html               debugger window
animation.html           animation window
electron/main.ts         Electron main process (windows, app:// protocol)
build/                   icon sources (SVG) and the generated .png, .ico and .icns
public/                  favicons and the window icon (copied into dist/)
docs/add-a-problem.md    AI prompt for new problems
code-solutions/          separate C programs for practicing C (not used by the app)
scripts/check.ts         validator CLI
scripts/make-icons.ts    renders every icon size from the SVG sources
scripts/electron-*.ts    Electron dev, start and package scripts
src/
  types/trace.ts         the data format (Problem, SolutionSource, Step, Visual)
  problems/              one file per problem + index.ts, and roadmap.ts (all 150 names)
  quiz/                  interview questions, one file per problem + index.ts
  engine/                pure logic: tracer (runs the code), runner, evaluator, player, validator, sync, JS tokenizer
  engine/language.ts     what the panels need from each language
  engine/python/         Python: tracer.py (runs the code), Pyodide runtime, value conversion, printing, tokenizer
  debugger/              debugger window (React)
  animation/             animation window (React + Motion)
  shared/                styles and value rendering used by both windows
```
