# Algo Debugger

A step-by-step debugger for NeetCode solutions written in C, with a live animation in a second window.

The app runs no code. Each problem holds a pre-recorded run (hard-coded steps). The debugger replays it like Chrome DevTools: step forward and **back**, breakpoints, hover values, Scope, Watch and Call Stack. The animation window shows the same step visually.

## Run it

```
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173). Click **Open animation** to open the second window. The two windows stay in sync.

## Use it

| Action | Keys |
|---|---|
| Step | F10 or → |
| Step back | Shift+F10 or ← |
| Resume to the next breakpoint | F8 |
| Play / pause | Space |
| Restart | Home or R |
| Jump to the end | End |

- Click a **line number** to add or remove a breakpoint. Play and Resume stop on breakpoints.
- **Hover** a variable in the code to see its value. Hover `nums` in `nums[i]` to see the element.
- **Watch**: click `+` to add your own expression, e.g. `nums[i] + 1`.
- **Iterations**: one row per loop iteration. Click a row to jump to it.
- **Console**: the log of every step so far. Click a line to jump to it.
- The animation window has its own buttons and keys. They control the debugger.

## Add a problem

See [docs/add-a-problem.md](docs/add-a-problem.md). In short: give an AI the prompt, the types file and the example file. Save its answer in `src/problems/`, register it, and run `npm run check`.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Start the app |
| `npm run check` | Validate all problem files |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests |
| `npm run build` | Production build in `dist/` |

## Project layout

```
index.html               debugger window
animation.html           animation window
docs/add-a-problem.md    AI prompt for new problems
scripts/check.ts         validator CLI
src/
  types/trace.ts         the data format (Problem, Step, Visual)
  problems/              one file per problem + index.ts
  engine/                pure logic: evaluator, player, validator, sync, C tokenizer
  debugger/              debugger window (React)
  animation/             animation window (React + Motion)
  shared/                styles and value rendering used by both windows
```
