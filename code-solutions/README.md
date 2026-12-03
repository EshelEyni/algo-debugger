# code-solutions

Full, runnable C programs for the problems in the debugger.

The app shows only the solution function. Each program here adds the rest:
a `main` function, the test arrays, and printed results.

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
