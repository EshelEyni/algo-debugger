/*
 * Valid Anagram - Solution 2: Count array
 * NeetCode 150 · Arrays & Hashing
 *
 * Question: do s and t hold exactly the same letters, maybe in a different order?
 *
 * Idea: the strings hold lowercase letters only, so 26 counters work as a hash map
 * from letter to count. count[c - 'a'] counts the letter c.
 * Add 1 for every letter of s, then subtract 1 for every letter of t.
 * The lengths are equal, so if no counter goes below 0, every counter ends at 0.
 *
 * Time:  O(n)
 * Space: O(1) (always 26 counters)
 *
 * Build: build.bat
 * Run:   valid-anagram-count-array.exe
 */

#include <stdbool.h> /* bool, true, false */
#include <stdio.h>   /* printf */
#include <string.h>  /* strlen */

/* ───────────────────────── The solution (same code as in the app) ───────────────────────── */

/*
 * A char is a small number. 'a' is 97, 'b' is 98, and so on.
 * So s[i] - 'a' turns 'a' into 0, 'b' into 1, ... 'z' into 25: an index into count.
 */
bool isAnagram(char *s, char *t) {
    int n = (int)strlen(s);
    if (n != (int)strlen(t)) {
        return false;
    }
    int count[26] = {0};
    for (int i = 0; i < n; i++) {
        count[s[i] - 'a']++;
    }
    for (int i = 0; i < n; i++) {
        count[t[i] - 'a']--;
        if (count[t[i] - 'a'] < 0) {
            return false;
        }
    }
    return true;
}

/* ───────────────────────── Test program ───────────────────────── */

/*
 * Run one test case and print the result.
 * Returns 1 if the answer matches the expected value, 0 if not.
 */
static int runCase(const char *name, char *s, char *t, bool expected) {
    printf("%s\n", name);
    printf("  input:    s = \"%s\", t = \"%s\"\n", s, t);

    bool result = isAnagram(s, t);

    printf("  result:   %s\n", result ? "true" : "false");
    printf("  expected: %s\n", expected ? "true" : "false");
    printf("  %s\n\n", result == expected ? "PASS" : "FAIL");
    return result == expected;
}

int main(void) {
    /* This solution does not change s or t. We still use char arrays, so both solutions
       get the same kind of input. */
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
