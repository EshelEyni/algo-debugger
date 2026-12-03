# Algo Debugger

A step-by-step debugger for NeetCode solutions written in C, with a live animation in a second window.

The app runs no code. Each problem holds a pre-recorded run (hard-coded steps). The debugger replays it like Chrome DevTools: step forward and **back**, breakpoints, hover values, Scope, Watch and Call Stack. The animation window shows the same step visually.

## Run it

```
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173). Click **Open animation** to open the second window. The two windows stay in sync.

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
| `npm run icons` | Render all icons from `build/icon.svg` and `build/icon-small.svg` |

## Project layout

```
index.html               debugger window
animation.html           animation window
electron/main.ts         Electron main process (windows, app:// protocol)
build/                   icon sources (SVG) and the generated .png, .ico and .icns
public/                  favicons and the window icon (copied into dist/)
docs/add-a-problem.md    AI prompt for new problems
scripts/check.ts         validator CLI
scripts/make-icons.ts    renders every icon size from the SVG sources
scripts/electron-*.ts    Electron dev, start and package scripts
src/
  types/trace.ts         the data format (Problem, Step, Visual)
  problems/              one file per problem + index.ts
  engine/                pure logic: evaluator, player, validator, sync, C tokenizer
  debugger/              debugger window (React)
  animation/             animation window (React + Motion)
  shared/                styles and value rendering used by both windows
```
