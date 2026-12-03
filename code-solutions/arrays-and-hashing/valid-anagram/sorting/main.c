/*
 * Valid Anagram - Solution 1: Sorting
 * NeetCode 150 · Arrays & Hashing
 *
 * Question: do s and t hold exactly the same letters, maybe in a different order?
 *
 * Idea: sort the letters of both strings. Two anagrams then become the same string.
 * One pass compares them letter by letter.
 *
 * Time:  O(n log n)
 * Space: O(1) extra (qsort sorts in place)
 *
 * Build: build.bat
 * Run:   valid-anagram-sorting.exe
 */

#include <stdbool.h> /* bool, true, false */
#include <stdio.h>   /* printf */
#include <stdlib.h>  /* qsort */
#include <string.h>  /* strlen */

/* ───────────────────────── The solution (same code as in the app) ───────────────────────── */

/*
 * qsort calls this to compare two chars.
 * It passes plain addresses (const void *). We cast each one to (const char *) and read the char.
 * Subtracting two chars gives a negative, zero or positive int, which is what qsort wants.
 */
static int cmp(const void *a, const void *b) {
    return *(const char *)a - *(const char *)b;
}

bool isAnagram(char *s, char *t) {
    int n = (int)strlen(s);
    if (n != (int)strlen(t)) {
        return false;
    }
    qsort(s, n, sizeof(char), cmp);
    qsort(t, n, sizeof(char), cmp);
    for (int i = 0; i < n; i++) {
        if (s[i] != t[i]) {
            return false;
        }
    }
    return true;
}

/* ───────────────────────── Test program ───────────────────────── */

/*
 * Run one test case and print the result.
 * Returns 1 if the answer matches the expected value, 0 if not.
 * isAnagram sorts s and t in place, so they must be writable char arrays, not string literals.
 */
static int runCase(const char *name, char *s, char *t, bool expected) {
    printf("%s\n", name);
    printf("  input:    s = \"%s\", t = \"%s\"\n", s, t); /* print first: isAnagram sorts (changes) both */

    bool result = isAnagram(s, t);

    printf("  sorted:   s = \"%s\", t = \"%s\"\n", s, t);
    printf("  result:   %s\n", result ? "true" : "false");
    printf("  expected: %s\n", expected ? "true" : "false");
    printf("  %s\n\n", result == expected ? "PASS" : "FAIL");
    return result == expected;
}

int main(void) {
    /* char s1[] = "racecar" makes a writable copy of the text on the stack of main.
       char *s1 = "racecar" would point to read-only memory, and qsort would crash on it. */
    char s1[] = "racecar", t1[] = "carrace";
    char s2[] = "jar", t2[] = "jam";
    char s3[] = "abc", t3[] = "ab";

    int passed = 0;
    int total = 3;
    passed += runCase("Example 1", s1, t1, true);
    passed += runCase("Example 2", s2, t2, false);
    passed += runCase("Different lengths", s3, t3, false);

    printf("%d/%d passed\n", passed, total);
    return passed == total ? 0 : 1; /* exit code 0 means success */
}
