# code-solutions

Full, runnable C programs for some of the problems, for practicing C on its own.

The debugger app uses JavaScript solutions. These C programs are separate:
compile and run them with a real C compiler. Each one has the solution function,
a `main` function with test cases, and printed results.

## Layout

```
code-solutions/
  <category>/
    <problem>/
      <solution>/
        main.c      the solution plus a main() with test cases
        build.bat   compiles main.c with the Microsoft C compiler
```

## Build and run

You need Visual Studio with the "Desktop development with C++" workload.

The quick way is to run from the project root. The command builds and runs in one step:

```
npm run c                          list all solutions
npm run c -- sorting               run every solution whose path contains "sorting"
npm run c -- contains-duplicate    run all solutions of one problem
npm run c -- all                   run every solution
```

Or by hand, inside a solution folder:

```
cd arrays-and-hashing\contains-duplicate\sorting
build.bat
contains-duplicate-sorting.exe
```

Each program prints every test case with PASS or FAIL.
The exit code is 0 when all cases pass.

## Solutions

| Category | Problem | Solution | Folder |
| --- | --- | --- | --- |
| Arrays & Hashing | Contains Duplicate | Sorting | [sorting](arrays-and-hashing/contains-duplicate/sorting) |
| Arrays & Hashing | Contains Duplicate | Hash Set | [hash-set](arrays-and-hashing/contains-duplicate/hash-set) |
| Arrays & Hashing | Valid Anagram | Sorting | [sorting](arrays-and-hashing/valid-anagram/sorting) |
| Arrays & Hashing | Valid Anagram | Count Array | [count-array](arrays-and-hashing/valid-anagram/count-array) |

## JavaScript solutions

Some folders hold a JavaScript solution to debug live in Chrome:

```
<category>/<problem>/<solution>/
  solution.js   the solution plus small helpers
  index.html    loads solution.js and has a Run button
```

Open `index.html` in Chrome, press F12, set a breakpoint in `solution.js` under Sources, and click Run.

| Category | Problem | Solution | Folder |
| --- | --- | --- | --- |
| Linked List | Reverse Linked List | Iterative | [iterative](linked-list/reverse-linked-list/iterative) |
